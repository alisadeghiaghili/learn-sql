/**
 * Anti-shortcut guard (issue #6): for every `requires`-gated result level,
 * the reference solution must satisfy the gate, and a constant that only
 * SELECTs must NOT satisfy a gate that asks for DML/DDL/transaction statements.
 */
import { describe, expect, it } from 'vitest';
import { missingStatements, statementKinds } from './compare';
import { ensureLevelsLoaded, getAllLevels } from '../levels';

await ensureLevelsLoaded();

const requiresLevels = getAllLevels().filter(
  (l) => l.goal.type === 'result' && l.goal.requires && l.goal.requires.length > 0,
);

/** Gate kinds that a bare constant SELECT can never provide. */
const NON_SELECT = new Set([
  'insert',
  'update',
  'delete',
  'create',
  'drop',
  'alter',
  'begin',
  'commit',
  'rollback',
  'explain',
]);

describe('requires gate', () => {
  it('has levels guarded by requires', () => {
    expect(requiresLevels.length).toBeGreaterThanOrEqual(15);
  });

  for (const level of requiresLevels) {
    const goal = level.goal as { type: 'result'; requires: string[] };
    it(`${level.id}: reference solution satisfies the gate`, () => {
      const fail = missingStatements(level.solution, goal.requires);
      expect(fail, `${level.id}: ${fail ?? ''}`).toBeNull();
    });
  }

  it('a constant SELECT cannot satisfy any non-SELECT gate', () => {
    const constant = "SELECT 'Ada', 100, 'London';";
    let checked = 0;
    for (const level of requiresLevels) {
      const goal = level.goal as { type: 'result'; requires: string[] };
      const asksNonSelect = goal.requires.some((k: string) => NON_SELECT.has(k));
      if (!asksNonSelect) continue;
      checked += 1;
      const fail = missingStatements(constant, goal.requires);
      expect(fail, `${level.id}: constant slipped through`).not.toBeNull();
    }
    expect(checked).toBeGreaterThanOrEqual(10);
  });

  it('comments and string literals cannot satisfy the gate', () => {
    // `-- join` / `/* join */` / `SELECT 'join'` are data, not code: they
    // must not register as statement kinds.
    expect(statementKinds('-- join\nSELECT 1;')).toEqual(['select']);
    expect(statementKinds('/* join */ SELECT 1;')).toEqual(['select']);
    expect(statementKinds("SELECT 'join';")).toEqual(['select']);
    expect(missingStatements('-- join\nSELECT 1;', ['select', 'join'])).not.toBeNull();
    expect(missingStatements("SELECT 'join';", ['select', 'join'])).not.toBeNull();
    // A real JOIN still satisfies the gate.
    expect(missingStatements('SELECT * FROM a JOIN b ON a.id = b.id;', ['select', 'join'])).toBeNull();
  });
});
