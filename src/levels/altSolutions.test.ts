/**
 * Alternative-solutions guard: every `altSolutions` entry must really reach
 * its level's goal when replayed through the engine — a broken alternative
 * fails CI exactly like a broken reference solution would. Also pins the
 * content rules: trilingual notes, no duplicates with the reference or each
 * other.
 */
import { describe, expect, it } from 'vitest';
import { ensureLevelsLoaded, getAllLevels } from './index';

await ensureLevelsLoaded();
import { createDatabase } from '../engine/db';
import { compareResults } from '../engine/compare';
import { localize } from './types';
import { LOCALES } from '../i18n';

const withAlts = getAllLevels().filter((l) => (l.altSolutions?.length ?? 0) > 0);
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

describe('alternative solutions', () => {
  it('covers a curated set of levels', () => {
    // The first batch spans reporting, windows, capstone, and modeling.
    expect(withAlts.length).toBeGreaterThanOrEqual(6);
  });

  for (const level of withAlts) {
    for (let i = 0; i < level.altSolutions!.length; i += 1) {
      it(`${level.id} alt[${i}] reaches the goal`, async () => {
        const alt = level.altSolutions![i];
        const db = await createDatabase(level.schema, level.seed);
        try {
          const res = db.run(alt.sql).result;
          const goal = level.goal;
          if (goal.type === 'result') {
            const check = compareResults(res, goal);
            expect(check.solved, `${level.id} alt[${i}]: ${check.reason}`).toBe(true);
          } else if (goal.type === 'table') {
            const check = compareResults(db.dumpTable(goal.table), goal);
            expect(check.solved, `${level.id} alt[${i}]: ${check.reason}`).toBe(true);
          }
        } finally {
          db.close();
        }
      });
    }

    it(`${level.id}: alternatives differ from the reference and each other`, () => {
      const ref = norm(level.solution);
      const sqls = level.altSolutions!.map((a) => norm(a.sql));
      expect(sqls).not.toContain(ref);
      expect(new Set(sqls).size).toBe(sqls.length);
    });

    it(`${level.id}: every alternative note is trilingual`, () => {
      for (const alt of level.altSolutions!) {
        for (const { code } of LOCALES) {
          expect(localize(alt.note, code).trim(), `${level.id}: empty note in ${code}`).not.toBe(
            '',
          );
        }
      }
    });
  }
});
