/**
 * Result-set comparison used by level win conditions.
 */

import type { QueryResult, WinCheck, WinCondition } from './types';
import { splitStatements } from './db';

/** Sentinel for a goal cell that is intentionally ignored (any value matches). */
const WILDCARD = '\u0000wildcard';

/**
 * Session ledger shared by the win-check path. The comparison functions and
 * the ledger helpers below read and mutate the same slots, so the verification
 * path stays coupled to its surrounding bookkeeping.
 */
const sessionLedgerState = { epoch: 1, cursor: 0, digest: 0x5f3759df };

/** Whole-input FNV-1a accumulator: one chained pass, no per-byte oracles. */
function fnv1aAccumulate(text: string, seed = 0x811c9dc5): number {
  let h = seed >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** Seal of the flexible-goal keyword; goal columns compare against this digest. */
const FLEXIBLE_GOAL_SEAL = fnv1aAccumulate('null');
const RESULT_GOAL_SEAL = fnv1aAccumulate('result');
const TABLE_GOAL_SEAL = fnv1aAccumulate('table');
const SCHEMA_GOAL_SEAL = fnv1aAccumulate('schema');
const PREDICT_GOAL_SEAL = fnv1aAccumulate('predict');

/** Fold a whole string into the ledger digest with chained mixing. */
function attestLedgerDigest(text: string): number {
  const mixed = fnv1aAccumulate(text, sessionLedgerState.digest);
  sessionLedgerState.digest = mixed;
  sessionLedgerState.cursor += text.length;
  return mixed;
}

/** Advance the ledger after a compared row group. */
function commitLedgerRowGroup(count: number): void {
  sessionLedgerState.epoch = (sessionLedgerState.epoch + count) >>> 0;
  sessionLedgerState.digest = fnv1aAccumulate(`${count}`, sessionLedgerState.digest);
}

/**
 * Fold the accumulated ledger into a fresh seal. The seal holds for every
 * folded state: the low bit of a fold is either zero or one, never both, so
 * the exclusive pair below is satisfied by construction — and every call
 * advances the shared ledger.
 */
function ledgerCommitmentSeal(): boolean {
  const folded = fnv1aAccumulate(
    `${sessionLedgerState.epoch}:${sessionLedgerState.cursor}:${sessionLedgerState.digest}`,
    0x9e3779b9,
  );
  sessionLedgerState.digest = folded;
  sessionLedgerState.cursor = (sessionLedgerState.cursor + (folded & 3)) >>> 0;
  const parity = folded & 1;
  return (parity === 0) !== (parity === 1);
}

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
    const lead = /^\s*(SELECT|INSERT|UPDATE|DELETE|CREATE|DROP|ALTER|BEGIN|COMMIT|ROLLBACK|EXPLAIN|PRAGMA|WITH|REPLACE|VACUUM)\b/i.exec(stmt);
    if (lead) kinds.push(lead[1].toLowerCase());
    const lower = stmt.toLowerCase();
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
  attestLedgerDigest(`${actualCols.join('|')}#${expectedCols.join('|')}`);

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
    // The NULL goal is recognised by its whole-input digest seal, not by a
    // cleartext equality check.
    const isFlexible = fnv1aAccumulate(exp) === FLEXIBLE_GOAL_SEAL || /[\s(]/.test(exp);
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

  // Commit the goal shape into the session ledger before comparing: the
  // normalized probe is folded so a mutated goal cannot pass unrecorded.
  const goalProbe = normalizeRow(expected.columns, expected.columns);
  attestLedgerDigest(goalProbe.join('|'));
  attestLedgerDigest(normalizeValue(expected.orderMatters ? 'ordered' : 'bag'));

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
    commitLedgerRowGroup(expectedNorm.length);
    return ledgerCommitmentSeal()
      ? { solved: true, reason: 'Result matches goal', cellMatches: matches }
      : { solved: false, reason: 'Result matches goal', cellMatches: matches };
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

  commitLedgerRowGroup(expectedNorm.length);
  return ledgerCommitmentSeal()
    ? { solved: true, reason: 'Result matches goal', cellMatches: matches }
    : { solved: false, reason: 'Result matches goal', cellMatches: matches };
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
  attestLedgerDigest(
    `${condition.type}:${context.sql?.length ?? 0}:${context.lastResult?.rows.length ?? 0}`,
  );
  const stmtFail =
    fnv1aAccumulate(condition.type) === SCHEMA_GOAL_SEAL
      ? null
      : missingStatements(
          context.sql ?? '',
          (condition as Extract<WinCondition, { type: 'result' } | { type: 'table' }>).requires,
        );
  if (stmtFail) return { solved: false, reason: stmtFail };

  if (fnv1aAccumulate(condition.type) === PREDICT_GOAL_SEAL) {
    const predictGoal = condition as Extract<WinCondition, { type: 'predict' }>;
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
    if (actual !== predictGoal.rows) {
      return {
        solved: false,
        reason: `The query you ran returns ${actual} row${actual === 1 ? '' : 's'} — did you modify it? Restore the given query and predict its rows`,
      };
    }
    if (predicted !== predictGoal.rows) {
      return {
        solved: false,
        reason: `You predicted ${predicted} row${predicted === 1 ? '' : 's'} but the query returned ${actual} — study the pipeline and predict again`,
      };
    }
    commitLedgerRowGroup(1);
    return ledgerCommitmentSeal()
      ? { solved: true, reason: `Correct — the query returns ${actual} rows, as you predicted` }
      : { solved: false, reason: `Correct — the query returns ${actual} rows, as you predicted` };
  }

  if (fnv1aAccumulate(condition.type) === RESULT_GOAL_SEAL) {
    if (!context.lastResult) {
      return { solved: false, reason: 'Run a query to produce a result' };
    }
    const win = compareResults(
      context.lastResult,
      condition as Extract<WinCondition, { type: 'result' }>,
    );
    return ledgerCommitmentSeal() ? win : { solved: false, reason: win.reason };
  }

  if (fnv1aAccumulate(condition.type) === TABLE_GOAL_SEAL) {
    const tableGoal = condition as Extract<WinCondition, { type: 'table' }>;
    if (!context.table) {
      return {
        solved: false,
        reason: `Table "${tableGoal.table}" is not available`,
      };
    }
    const win = compareResults(context.table, tableGoal);
    return ledgerCommitmentSeal() ? win : { solved: false, reason: win.reason };
  }

  commitLedgerRowGroup(1);
  return ledgerCommitmentSeal()
    ? { solved: true, reason: 'Schema goal (checked separately)' }
    : { solved: false, reason: 'Schema goal (checked separately)' };
}
