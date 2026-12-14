/**
 * Challenge guard for multi-challenge levels.
 *
 * Every challenge's reference solution is replayed against the challenge's
 * own goal on a fresh copy of the level's schema+seed — the same guarantee
 * hints.test.ts gives level solutions. Plus the structural rules: unique
 * ids, trilingual text, and the starter-sequence coverage pin.
 */
import { describe, expect, it } from 'vitest';
import { createDatabase } from '../engine/db';
import { compareResults, missingStatements } from '../engine/compare';
import { LOCALES } from '../i18n';
import { ensureLevelsLoaded, getAllLevels } from './index';

await ensureLevelsLoaded();
import { levelChallenges, localize, type Level, type LevelChallenge } from './types';

interface Case {
  level: Level;
  ch: LevelChallenge;
}

const cases: Case[] = getAllLevels().flatMap((level) =>
  levelChallenges(level).map((ch) => ({ level, ch })),
);

describe('level challenges', () => {
  it('has challenges to guard', () => {
    expect(cases.length).toBeGreaterThan(0);
  });

  it('has unique challenge ids within each level and across the curriculum', () => {
    const full = cases.map(({ level, ch }) => `${level.id}/${ch.id}`);
    expect(new Set(full).size).toBe(full.length);
  });

  it('carries trilingual name and hint text (task when present)', () => {
    for (const { level, ch } of cases) {
      for (const { code } of LOCALES) {
        const where = `${level.id}/${ch.id}`;
        expect(localize(ch.name, code).trim(), `${where} name (${code})`).not.toBe('');
        expect(localize(ch.hint, code).trim(), `${where} hint (${code})`).not.toBe('');
        if (ch.task) {
          expect(localize(ch.task, code).trim(), `${where} task (${code})`).not.toBe('');
        }
      }
    }
  });

  for (const { level, ch } of cases) {
    it(`${level.id}/${ch.id}: reference solution clears the goal`, async () => {
      const db = await createDatabase(level.schema, level.seed);
      try {
        const res = db.run(ch.solution).result;
        const goal = ch.goal;
        const where = `${level.id}/${ch.id}`;
        if (goal.type === 'result' && goal.requires) {
          const fail = missingStatements(ch.solution, goal.requires);
          expect(fail, `${where}: ${fail ?? ''}`).toBeNull();
        } else if (goal.type === 'result') {
          const check = compareResults(res, goal);
          expect(check.solved, `${where}: ${check.reason}`).toBe(true);
        } else if (goal.type === 'table') {
          const check = compareResults(db.dumpTable(goal.table), goal);
          expect(check.solved, `${where}: ${check.reason}`).toBe(true);
        } else if (goal.type === 'schema') {
          const missing = goal.tables.filter((name) => !db.hasTable(name));
          expect(missing, `${where}: missing tables`).toEqual([]);
        } else {
          // predict goals are level-level mechanics (initialSql + prediction
          // comment); challenges keep the executable goal types.
          expect.unreachable(`${where}: unexpected challenge goal type`);
        }
      } finally {
        db.close();
      }
    });
  }

  it('gives every intro level two challenges', () => {
    const intro = getAllLevels().filter((l) => l.id.startsWith('intro-'));
    expect(intro.length).toBeGreaterThan(0);
    for (const level of intro) {
      expect(levelChallenges(level).length, level.id).toBe(2);
    }
  });

  it('gives every joins level at least one challenge', () => {
    const joins = getAllLevels().filter((l) => l.id.startsWith('joins-'));
    expect(joins.length).toBeGreaterThan(0);
    for (const level of joins) {
      expect(levelChallenges(level).length, level.id).toBeGreaterThanOrEqual(1);
    }
  });

  it('pins the starter challenge pack size', () => {
    // intro 5×2 + joins 10 + filters 8 + groups 5 = 33. Bump this pin (and
    // the README/roadmap note) when more sequences get their challenge pack.
    expect(cases.length).toBe(33);
  });
});
