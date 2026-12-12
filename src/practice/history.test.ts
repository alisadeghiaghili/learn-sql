// @vitest-environment jsdom
/**
 * Practice history storage tests (roadmap R10b) — need localStorage, so they
 * run in the jsdom environment (same convention as the component tests).
 */
import { beforeEach, describe, expect, it } from 'vitest';
import {
  loadPracticeHistory,
  pushPracticeHistory,
  randomSeed,
} from './history';

describe('practice history storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('records newest-first and dedupes identical challenges', () => {
    pushPracticeHistory({ templateId: 'top-product', seed: 1 });
    pushPracticeHistory({ templateId: 'top-product', seed: 1 }); // duplicate
    pushPracticeHistory({ templateId: 'top-customer', seed: 2 });
    const history = loadPracticeHistory();
    expect(history).toEqual([
      { templateId: 'top-customer', seed: 2 },
      { templateId: 'top-product', seed: 1 },
    ]);
  });

  it('caps the history at 12, evicting the oldest', () => {
    for (let seed = 1; seed <= 14; seed += 1) {
      pushPracticeHistory({ templateId: 'never-ordered', seed });
    }
    const history = loadPracticeHistory();
    expect(history.length).toBe(12);
    expect(history[0]).toEqual({ templateId: 'never-ordered', seed: 14 });
    expect(history[11]).toEqual({ templateId: 'never-ordered', seed: 3 });
    expect(history.some((e) => e.seed === 1 || e.seed === 2)).toBe(false);
  });

  it('drops malformed entries instead of throwing', () => {
    localStorage.setItem(
      'learnsql.practice.history',
      JSON.stringify([{ templateId: 'top-product' }, 'junk', null, { templateId: 'x', seed: 5 }]),
    );
    expect(loadPracticeHistory()).toEqual([{ templateId: 'x', seed: 5 }]);
  });

  it('randomSeed stays in [1, 999999]', () => {
    for (let i = 0; i < 50; i += 1) {
      const s = randomSeed();
      expect(Number.isInteger(s)).toBe(true);
      expect(s).toBeGreaterThanOrEqual(1);
      expect(s).toBeLessThanOrEqual(999_999);
    }
  });
});
