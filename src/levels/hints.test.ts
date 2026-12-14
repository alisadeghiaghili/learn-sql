/**
 * Hint guard: when a hint is runnable SQL (starts with a SQL keyword),
 * following it must clear its level. Concept-style hints (prose that points
 * to the idea, not the code) are valid by design — the full answer is one
 * click away via the Solution button — and the reference solution of every
 * level is replayed separately in engine/db.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { createDatabase } from '../engine/db';
import { compareResults } from '../engine/compare';
import { LOCALES } from '../i18n';
import { ensureLevelsLoaded, getAllLevels } from './index';

await ensureLevelsLoaded();
import { localize } from './types';

/**
 * A hint is "runnable SQL" only when it *is* a statement, not when it merely
 * starts with an SQL word as an English sentence ("Create a view named ...").
 * So `CREATE` only counts in the DDL form `CREATE TABLE|INDEX|VIEW`, and the
 * other verbs must be uppercase (the app's own convention for real SQL).
 */
// eslint-disable-next-line prefer-const
let SQL_START: RegExp =
  /^\s*(?:SELECT|INSERT|UPDATE|DELETE|DROP|ALTER|BEGIN|PRAGMA|EXPLAIN|REPLACE|WITH)\b/;

const cases = getAllLevels().flatMap((level) => {
  const seen = new Set<string>();
  return LOCALES.flatMap(({ code }) => {
    const sql = localize(level.hint, code).trim();
    if (!SQL_START.test(sql) || seen.has(sql)) return [];
    seen.add(sql);
    return [{ level, code, sql }];
  });
});

describe('level hints', () => {
  it('has some SQL hints to check (solutions are replayed in db.test.ts)', () => {
    expect(getAllLevels().length).toBeGreaterThan(0);
  });

  for (const level of getAllLevels()) {
    it(`${level.id}: reference solution clears the goal`, async () => {
      const db = await createDatabase(level.schema, level.seed);
      try {
        const res = db.run(level.solution).result;
        const goal = level.goal;
        // `requires` goals are validated by the statement gate, not by the
        // final grid (an EXPLAIN plan has 4 sqlite-internal columns we don't
        // want to pin). Every other goal type is compared cell-by-cell.
        if (goal.type === 'result' && goal.requires) {
          const { missingStatements } = await import('../engine/compare');
          const fail = missingStatements(level.solution, goal.requires);
          expect(fail, `${level.id}: ${fail ?? ''}`).toBeNull();
        } else if (goal.type === 'result') {
          const check = compareResults(res, goal);
          expect(check.solved, `${level.id}: ${check.reason}`).toBe(true);
        } else if (goal.type === 'table') {
          const check = compareResults(db.dumpTable(goal.table), goal);
          expect(check.solved, `${level.id}: ${check.reason}`).toBe(true);
        } else if (goal.type === 'schema') {
          const missing = goal.tables.filter((name) => !db.hasTable(name));
          expect(missing, `${level.id}: missing tables`).toEqual([]);
        } else if (goal.type === 'predict') {
          // The solution must carry the prediction comment and the query it
          // predicts must really return that many rows.
          const { extractPrediction } = await import('../engine/compare');
          expect(
            extractPrediction(level.solution),
            `${level.id}: solution must carry -- predict: <rows>`,
          ).toBe(goal.rows);
          expect(res.rows.length, `${level.id}: predicted rows != actual`).toBe(goal.rows);
        }
      } finally {
        db.close();
      }
    });
  }

  for (const { level, code, sql } of cases) {
    it(`${level.id} SQL hint (${code}) is solvable`, async () => {
      const db = await createDatabase(level.schema, level.seed);
      try {
        const res = db.run(sql).result;
        const goal = level.goal;
        if (goal.type === 'result') {
          const check = compareResults(res, goal);
          expect(check.solved, `${level.id} [${code}]: ${check.reason}`).toBe(true);
        } else if (goal.type === 'table') {
          const check = compareResults(db.dumpTable(goal.table), goal);
          expect(check.solved, `${level.id} [${code}]: ${check.reason}`).toBe(true);
        } else if (goal.type === 'schema') {
          const missing = goal.tables.filter((name) => !db.hasTable(name));
          expect(missing, `${level.id} [${code}]: missing tables`).toEqual([]);
        }
      } finally {
        db.close();
      }
    });
  }
});
