/**
 * Per-stage row counts for the query pipeline.
 *
 * After a successful run, every pipeline stage that can change the row count
 * (FROM, JOIN, WHERE, GROUP, HAVING, DISTINCT) gets a badge showing how many
 * rows flow out of it, so fan-out, filtering, and grouping become visible
 * numbers instead of abstractions.
 *
 * How it works: the last statement of the script is scanned for its
 * *outer* (depth-0) clause positions — comments, string literals, and
 * subquery bodies are ignored — and each stage's prefix of the query is
 * wrapped in `SELECT COUNT(*) FROM (<prefix>)` and run on the same database.
 *
 * Deliberate limits (v1): top-level set operations (UNION/INTERSECT/EXCEPT)
 * get no per-stage counts (the branches interleave), statements that are not
 * plain SELECT/WITH queries get none, and a prefix that fails to run on its
 * own simply contributes no badge. The pipeline still lights from
 * detectStages regardless.
 */

import type { PipeStage } from '../components/pipelineStages';
import { splitStatements, type LearnSqlDb } from './db';

/** Depth-0 clause positions within one statement (null = clause absent). */
export interface ClausePositions {
  with: number | null;
  select: number | null;
  distinct: number | null;
  from: number | null;
  join: number | null;
  where: number | null;
  group: number | null;
  having: number | null;
  order: number | null;
  limit: number | null;
  setops: number | null;
}

/** One stage's counting query: the stage it badges plus the SQL to run. */
export interface StageCount {
  stage: PipeStage;
  sql: string;
}

/**
 * Blank out comments and quoted literals *without changing the length*, so
 * keyword positions found in the result map 1:1 onto the original statement.
 * Same mode machine as stripCommentsAndStrings, but comment/string content
 * becomes spaces instead of disappearing.
 */
export function toPositionalClean(sql: string): string {
  let out = '';
  let i = 0;
  const n = sql.length;
  let mode: 'code' | 'line' | 'block' | 'quote' = 'code';
  let quote = '';
  while (i < n) {
    const c = sql[i];
    const c2 = i + 1 < n ? sql[i + 1] : '';
    if (mode === 'code') {
      if (c === '-' && c2 === '-') {
        mode = 'line';
        i += 2;
        out += '  ';
        continue;
      }
      if (c === '/' && c2 === '*') {
        mode = 'block';
        i += 2;
        out += '  ';
        continue;
      }
      if (c === "'" || c === '"') {
        mode = 'quote';
        quote = c;
        i++;
        out += ' ';
        continue;
      }
      out += c;
      i++;
      continue;
    }
    if (mode === 'line') {
      if (c === '\n') {
        out += '\n';
        mode = 'code';
      } else {
        out += ' ';
      }
      i++;
      continue;
    }
    if (mode === 'block') {
      if (c === '*' && c2 === '/') {
        out += '  ';
        i += 2;
        mode = 'code';
        continue;
      }
      out += c === '\n' ? '\n' : ' ';
      i++;
      continue;
    }
    // quote mode: blank the whole literal (a doubled quote escapes).
    if (c === quote && c2 === quote) {
      out += '  ';
      i += 2;
      continue;
    }
    if (c === quote) {
      out += ' ';
      mode = 'code';
      i++;
      continue;
    }
    out += c === '\n' ? '\n' : ' ';
    i++;
  }
  return out;
}

/** Paren depth at every character index (for depth-0 clause filtering). */
function depthMap(sql: string): Int32Array {
  const depthAt = new Int32Array(sql.length);
  let d = 0;
  for (let i = 0; i < sql.length; i += 1) {
    const c = sql[i];
    if (c === '(') d += 1;
    else if (c === ')') d -= 1;
    depthAt[i] = d;
  }
  return depthAt;
}

const KEYWORD_RE =
  /\b(with|select|distinct|from|join|where|group|having|order|limit|union|intersect|except)\b/g;

/**
 * Find the first depth-0 occurrence of every pipeline clause keyword in a
 * position-preserving clean text (see toPositionalClean). Clauses inside
 * subqueries / CTE bodies (paren depth > 0) are ignored: the counts describe
 * the *outer* query, which is what the result grid shows.
 */
export function findClausePositions(cleanSql: string): ClausePositions {
  const lower = cleanSql.toLowerCase();
  const depthAt = depthMap(lower);
  const pos: ClausePositions = {
    with: null,
    select: null,
    distinct: null,
    from: null,
    join: null,
    where: null,
    group: null,
    having: null,
    order: null,
    limit: null,
    setops: null,
  };
  let m: RegExpExecArray | null;
  KEYWORD_RE.lastIndex = 0;
  while ((m = KEYWORD_RE.exec(lower)) !== null) {
    const word = m[1];
    const at = m.index;
    if (depthAt[at] !== 0) continue;
    switch (word) {
      case 'with':
        if (pos.with == null) pos.with = at;
        break;
      case 'select':
        if (pos.select == null) pos.select = at;
        break;
      case 'from':
        if (pos.from == null) pos.from = at;
        break;
      case 'join':
        if (pos.join == null) pos.join = at;
        break;
      case 'where':
        if (pos.where == null) pos.where = at;
        break;
      case 'group':
        if (pos.group == null && /^\s*by\b/.test(lower.slice(at + word.length))) {
          pos.group = at;
        }
        break;
      case 'having':
        if (pos.having == null) pos.having = at;
        break;
      case 'order':
        if (pos.order == null && /^\s*by\b/.test(lower.slice(at + word.length))) {
          pos.order = at;
        }
        break;
      case 'limit':
        if (pos.limit == null) pos.limit = at;
        break;
      case 'union':
      case 'intersect':
      case 'except':
        if (pos.setops == null) pos.setops = at;
        break;
      default:
        break; // 'distinct' is derived from the select position below
    }
  }
  if (pos.select != null) {
    const dm = /^\s+distinct\b/.exec(lower.slice(pos.select + 'select'.length));
    if (dm) {
      pos.distinct =
        pos.select + 'select'.length + dm.index + (dm[0].length - 'distinct'.length);
    }
  }
  return pos;
}

const WRAP = (inner: string) => `SELECT COUNT(*) AS n FROM (\n${inner}\n) AS _stage_counts`;

/** Replace the DISTINCT token with equal-length whitespace (keep positions). */
function stripDistinct(stmt: string, distinctAt: number | null): string {
  if (distinctAt == null) return stmt;
  return stmt.slice(0, distinctAt) + ' '.repeat('distinct'.length) + stmt.slice(distinctAt + 'distinct'.length);
}

/**
 * Build the per-stage counting queries for one script.
 *
 * Returns null when the script has no meaningful per-stage shape: the last
 * statement is not a plain SELECT/WITH query, or it combines branches with a
 * top-level set operation. Otherwise returns one entry per stage that can
 * change the row count, in pipeline order.
 */
export function buildStageCounts(sql: string): StageCount[] | null {
  const statements = splitStatements(sql);
  const stmt = statements[statements.length - 1];
  if (!stmt) return null;

  const clean = toPositionalClean(stmt);
  // Only plain SELECT queries (with or without a WITH clause) have per-stage
  // row counts; INSERT..SELECT / UPDATE..FROM / DDL do not. The check runs on
  // the position-preserving clean text so a leading mission comment
  // (`-- ...`, blanked to spaces) does not disqualify the statement.
  if (!/^\s*(select|with)\b/i.test(clean)) return null;

  const pos = findClausePositions(clean);
  if (pos.setops != null) return null; // top-level UNION/INTERSECT/EXCEPT
  if (pos.select == null || pos.from == null) return null;

  const firstOf = (...vals: (number | null)[]): number => {
    let best = stmt.length;
    for (const v of vals) if (v != null && v < best) best = v;
    return best;
  };
  // Prefix cut points: each prefix ends right before the next possible
  // clause, so it is always a syntactically complete SELECT.
  const cutJoin = firstOf(pos.where, pos.group, pos.having, pos.order, pos.limit);
  const cutWhere = firstOf(pos.group, pos.having, pos.order, pos.limit);
  const cutGroup = firstOf(pos.having, pos.order, pos.limit);
  const cutHaving = firstOf(pos.order, pos.limit);

  const counts: StageCount[] = [];
  // Row-shape prefix: the projection is replaced by a constant `1`, so the
  // wrapped COUNT(*) measures *rows*, not an accidental aggregate-without-
  // GROUP BY (which would collapse to a single row). This also drops any
  // DISTINCT token — correct here, because the JOIN/WHERE stages run before
  // projection and dedup. Group/HAVING/DISTINCT badges keep the real
  // projection (they need the grouped/deduplicated shapes).
  const rowShape = (cut: number): string =>
    (stmt.slice(0, pos.select! + 'select'.length) +
      ' 1 ' +
      stmt.slice(pos.from!, cut)).trim();
  const prefixJoin = rowShape(cutJoin);
  const prefixWhere = rowShape(cutWhere);

  if (pos.join != null) {
    // JOIN stage: rows produced by the join (fan-out visible here).
    counts.push({ stage: 'join', sql: WRAP(prefixJoin) });
    // FROM stage: the first table alone. Only a plain table name can be
    // extracted — a subquery FROM contributes no FROM badge. The clean text
    // keeps the original case, so the pattern is case-insensitive.
    const fromClause = clean.slice(pos.from, cutJoin);
    const tm = /^from\s+([a-z_][\w]*)/i.exec(fromClause);
    if (tm) counts.push({ stage: 'from', sql: `SELECT COUNT(*) AS n FROM ${tm[1]}` });
  } else {
    // Single table: FROM stage = the table's row count.
    counts.push({ stage: 'from', sql: WRAP(prefixJoin) });
  }
  if (pos.where != null) counts.push({ stage: 'where', sql: WRAP(prefixWhere) });
  if (pos.group != null) {
    counts.push({ stage: 'group', sql: WRAP(stripDistinct(stmt.slice(0, cutGroup), pos.distinct).trim()) });
  }
  if (pos.having != null) {
    counts.push({ stage: 'having', sql: WRAP(stripDistinct(stmt.slice(0, cutHaving), pos.distinct).trim()) });
  }
  if (pos.distinct != null) {
    // DISTINCT applies after HAVING/SELECT, so its prefix keeps everything up
    // to ORDER/LIMIT *with* the DISTINCT token: the deduplicated row count.
    counts.push({ stage: 'distinct', sql: WRAP(stmt.slice(0, cutHaving).trim()) });
  }
  return counts.length > 0 ? counts : null;
}

/**
 * Run the per-stage counting queries on the live database after a successful
 * script run. A prefix that fails on its own (unusual query shapes) simply
 * contributes no badge. Returns null when there is nothing to badge.
 */
export function computeStageRowCounts(
  db: LearnSqlDb,
  sql: string,
): Partial<Record<PipeStage, number>> | null {
  const built = buildStageCounts(sql);
  if (!built || built.length === 0) return null;
  const out: Partial<Record<PipeStage, number>> = {};
  for (const { stage, sql: countSql } of built) {
    try {
      const res = db.run(countSql);
      const v = res.result.rows[0]?.[0];
      if (typeof v === 'number') out[stage] = v;
    } catch {
      // Skip this stage's badge; the pipeline still lights from detectStages.
    }
  }
  return Object.keys(out).length > 0 ? out : null;
}
