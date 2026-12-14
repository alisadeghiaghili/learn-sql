/**
 * Difficulty-ramp guard (roadmap R2): every level must carry an explicit
 * 1-5 `difficulty` judged per level, so the UI dots can't silently fall back
 * to sequence defaults and drift from the pedagogical intent.
 *
 * Sequence registry order is pedagogical, not difficulty-ordered (ddl/dml
 * intentionally follow window/subqueries), so this test does NOT assert
 * monotonic ordering across sequences — only per-level validity and that
 * `getLevelDifficulty` honors the explicit field.
 */
import { describe, expect, it } from 'vitest';
import { ensureLevelsLoaded, getAllLevels, getLevelDifficulty } from './index';

await ensureLevelsLoaded();

describe('difficulty ramp', () => {
  it('every level has an explicit difficulty 1-5', () => {
    const missing = getAllLevels()
      .filter((l) => l.difficulty === undefined)
      .map((l) => l.id);
    expect(missing, `levels without explicit difficulty: ${missing.join(', ')}`).toEqual([]);
  });

  it('every explicit difficulty is a valid 1-5', () => {
    const invalid = getAllLevels()
      .filter((l) => l.difficulty !== undefined && (l.difficulty < 1 || l.difficulty > 5))
      .map((l) => `${l.id}=${l.difficulty}`);
    expect(invalid).toEqual([]);
  });

  it('getLevelDifficulty returns the explicit field when present', () => {
    for (const level of getAllLevels()) {
      expect(getLevelDifficulty(level), level.id).toBe(level.difficulty);
    }
  });

  it('the ramp actually spans easy → hard (tiers 1..5 all used)', () => {
    const used = new Set(getAllLevels().map((l) => l.difficulty));
    for (const tier of [1, 2, 3, 4, 5]) {
      expect(used.has(tier as 1 | 2 | 3 | 4 | 5), `no level at difficulty ${tier}`).toBe(true);
    }
  });
});
