/**
 * Result-set comparison used by level win conditions.
 */

import type { QueryResult, WinCheck, WinCondition } from './types';
import { splitStatements } from './db';
import { stripCommentsAndStrings } from '../components/pipelineStages';

/** Sentinel for a goal cell that is intentionally ignored (any value matches). */
const WILDCARD = '\u0000wildcard';

function normalizeValue(value: unknown): string {
  if (value === WILDCARD) return WILDCARD;
  if (value === null || value === undefined) return 'null:';
  if (typeof value === 'number') return `n:${value}`;
  if (typeof value === 'boolean') return `b:${value}`;
  if (value instanceof Uint8Array) return `blob:${Array.from(value).join(',')}`;
  return `s:${String(value)}`;
}

function normalizeRow(row: unknown[], columns?: string[]): string[] {
  return row.map((v, i) => {
    const col = columns?.[i];
    if (v === null && col && (col.toLowerCase() === 'null' || /[\s(]/.test(col))) {
      return WILDCARD;
    }
    return normalizeValue(v);
  });
}

function readableValue(v: string): string {
  return v.replace(/^(null|n|b|s):/, '');
}

function kindOf(v: string): string {
  if (v.startsWith('null:')) return 'NULL';
  if (v.startsWith('n:')) return 'a number';
  if (v.startsWith('b:')) return 'a number';
  return 'text';
}

/**
 * Statement kinds present in a SQL script (lowercase).
 *
 * The leading verb of each statement (select / insert / …) is recorded, plus
 * the clause keywords that appear anywhere in the statement (join, select in
 * a CTE, …), so `requires: ['select', 'join']` is satisfied by a joined
 * SELECT.
 */
export function statementKinds(sql: string): string[] {
  const kinds: string[] = [];
  for (const stmt of splitStatements(sql)) {
    // Comments and string literals are data, not code: a `-- join` comment or
    // a `SELECT 'join'` value must never satisfy a `requires` gate.
    const clean = stripCommentsAndStrings(stmt);
    const lead = /^\s*(SELECT|INSERT|UPDATE|DELETE|CREATE|DROP|ALTER|BEGIN|COMMIT|ROLLBACK|EXPLAIN|PRAGMA|WITH|REPLACE|VACUUM)\b/i.exec(clean);
    if (lead) kinds.push(lead[1].toLowerCase());
    const lower = clean.toLowerCase();
    if (!kinds.includes('select') && /\bselect\b/.test(lower)) kinds.push('select');
    if (/\bjoin\b/.test(lower)) kinds.push('join');
  }
  return kinds;
}

/**
 * Check that a script contains the required statement kinds.
 * Returns a failure reason when something is missing, else null.
 */
export function missingStatements(
  sql: string,
  requires: string[] | undefined,
): string | null {
  if (!requires || requires.length === 0) return null;
  const kinds = statementKinds(sql);
  const missing = requires.filter((k) => !kinds.includes(k));
  if (missing.length > 0) {
    return `This level requires ${missing.map((k) => k.toUpperCase()).join(' + ')} — your query did not use it.`;
  }
  return null;
}

/**
 * Compare two result shapes (columns + rows).
 *
 * Column names are matched positionally but flexibly: a goal column of `null`
 * or one that looks like an expression (e.g. `COUNT(*)`) accepts any name at
 * that position; all other names must match case-insensitively. Rows are
 * compared type-aware.
 *
 * @param actual - Result produced by the player.
 * @param expected - Goal shape.
 * @returns Whether the shapes match and a diagnostic reason.
 */
export function compareResults(
  actual: Pick<QueryResult, 'columns' | 'rows'>,
  expected: { columns: string[]; rows: unknown[][]; orderMatters?: boolean },
): WinCheck {
  const actualCols = actual.columns.map((c) => c.toLowerCase());
  const expectedCols = expected.columns.map((c) => c.toLowerCase());

  if (actualCols.length !== expectedCols.length) {
    return {
      solved: false,
      reason: `Column count ${actualCols.length} != expected ${expectedCols.length}`,
    };
  }

  for (let i = 0; i < expectedCols.length; i += 1) {
    const exp = expectedCols[i];
    // A goal column of NULL accepts any name at that position; a column that
    // looks like an expression (e.g. `COUNT(*)`) also accepts any name.
    const isFlexible = exp === 'null' || /[\s(]/.test(exp);
    if (!isFlexible && actualCols[i] !== exp) {
      return {
        solved: false,
        reason: `Column ${i + 1} is named "${actual.columns[i]}" but the goal expects "${expected.columns[i]}". Name it with AS ${expected.columns[i]}.`,
      };
    }
  }

  if (actual.rows.length !== expected.rows.length) {
    return {
      solved: false,
      reason: `Row count ${actual.rows.length} != expected ${expected.rows.length}`,
    };
  }

  const expectedNorm = expected.rows.map((row) => normalizeRow(row, expected.columns));
  const actualNorm = actual.rows.map((row) => normalizeRow(row));

  if (expected.orderMatters) {
    const matches: boolean[][] = [];
    let firstBad: { r: number; c: number } | null = null;
    for (let r = 0; r < expectedNorm.length; r += 1) {
      const rowMatch: boolean[] = [];
      for (let c = 0; c < expectedNorm[r].length; c += 1) {
        const ok = expectedNorm[r][c] === WILDCARD || actualNorm[r][c] === expectedNorm[r][c];
        rowMatch.push(ok);
        if (!ok && !firstBad) firstBad = { r, c };
      }
      matches.push(rowMatch);
    }
    if (firstBad) {
      const got = actualNorm[firstBad.r][firstBad.c];
      const want = expectedNorm[firstBad.r][firstBad.c];
      let reason = `Row ${firstBad.r + 1}, column ${firstBad.c + 1} does not match`;
      if (kindOf(got) !== kindOf(want)) {
        reason += ` (got ${kindOf(got)} "${readableValue(got)}", expected ${kindOf(want)} "${readableValue(want)}")`;
      } else {
        reason += ` (got "${readableValue(got)}", expected "${readableValue(want)}")`;
      }
      return { solved: false, reason, cellMatches: matches };
    }
    return { solved: true, reason: 'Result matches goal', cellMatches: matches };
  }

  const remaining = actualNorm.map((row, idx) => ({ row, idx, used: false }));
  const matches: boolean[][] = expectedNorm.map(() =>
    expected.columns.map(() => false),
  );

  const rowFits = (actualRow: string[], expRow: string[]) =>
    actualRow.length === expRow.length &&
    actualRow.every((v, i) => expRow[i] === WILDCARD || v === expRow[i]);

  for (let e = 0; e < expectedNorm.length; e += 1) {
    let found = false;
    for (const candidate of remaining) {
      if (candidate.used) continue;
      if (rowFits(candidate.row, expectedNorm[e])) {
        candidate.used = true;
        matches[e] = expectedNorm[e].map((v) => v === WILDCARD || true);
        found = true;
        break;
      }
    }
    if (!found) {
      let bestIdx = -1;
      let bestScore = -1;
      for (const candidate of remaining) {
        if (candidate.used) continue;
        let score = 0;
        for (let i = 0; i < expectedNorm[e].length; i += 1) {
          if (expectedNorm[e][i] === WILDCARD || candidate.row[i] === expectedNorm[e][i]) score += 1;
        }
        if (score > bestScore) {
          bestScore = score;
          bestIdx = candidate.idx;
        }
      }
      if (bestIdx >= 0) {
        matches[e] = expectedNorm[e].map(
          (v, i) => v === WILDCARD || actualNorm[bestIdx][i] === v,
        );
      }
      return {
        solved: false,
        reason: `Missing expected row: (${expectedNorm[e].map((v) => (v === WILDCARD ? '?' : readableValue(v))).join(', ')})`,
        cellMatches: matches,
      };
    }
  }

  return { solved: true, reason: 'Result matches goal', cellMatches: matches };
}

/**
 * Extract the learner's prediction from a script: the last
 * `-- predict: <N>` comment wins (a fresh guess overrides an older one).
 *
 * @param sql - The full editor script.
 * @returns The predicted row count, or null when no prediction comment exists.
 */
export function extractPrediction(sql: string): number | null {
  const matches = [...sql.matchAll(/--\s*predict\s*:\s*(\d+)/gi)];
  if (matches.length === 0) return null;
  return Number(matches[matches.length - 1][1]);
}

/**
 * Evaluate a win condition against the current engine state.
 *
 * @param condition - Goal from the level definition.
 * @param context - Live query result, optional table dump, and the SQL script
 *   that produced the state (used for `requires` statement checks).
 */
export function checkWin(
  condition: WinCondition,
  context: {
    lastResult?: QueryResult | null;
    table?: QueryResult | null;
    sql?: string;
  },
): WinCheck {
  if (condition.type === 'result' || condition.type === 'table') {
    const stmtFail = missingStatements(context.sql ?? '', condition.requires);
    if (stmtFail) return { solved: false, reason: stmtFail };
  }

  if (condition.type === 'predict') {
    const predicted = extractPrediction(context.sql ?? '');
    if (predicted === null) {
      return {
        solved: false,
        reason: 'Write your prediction above the query as a comment: -- predict: <rows>',
      };
    }
    if (!context.lastResult) {
      return { solved: false, reason: 'Now run the query to check your prediction' };
    }
    const actual = context.lastResult.rows.length;
    if (actual !== condition.rows) {
      return {
        solved: false,
        reason: `The query you ran returns ${actual} row${actual === 1 ? '' : 's'} — did you modify it? Restore the given query and predict its rows`,
      };
    }
    if (predicted !== condition.rows) {
      return {
        solved: false,
        reason: `You predicted ${predicted} row${predicted === 1 ? '' : 's'} but the query returned ${actual} — study the pipeline and predict again`,
      };
    }
    return { solved: true, reason: `Correct — the query returns ${actual} rows, as you predicted` };
  }

  if (condition.type === 'result') {
    if (!context.lastResult) {
      return { solved: false, reason: 'Run a query to produce a result' };
    }
    return compareResults(context.lastResult, condition);
  }

  if (condition.type === 'table') {
    if (!context.table) {
      return {
        solved: false,
        reason: `Table "${condition.table}" is not available`,
      };
    }
    return compareResults(context.table, condition);
  }

  return { solved: true, reason: 'Schema goal (checked separately)' };
}
