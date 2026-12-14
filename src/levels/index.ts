/**
 * Level registry facade with lazy loading.
 *
 * The full curriculum (`./all.ts`, ~590 KB of source — the app's heaviest
 * content) is dynamic-imported on first use via `ensureLevelsLoaded()` and
 * cached, so the entry bundle stays small and the app is interactive before
 * the curriculum arrives. `main.tsx` kicks the load off at startup; every
 * sync accessor below throws until the registry is loaded, so a missed gate
 * fails loudly instead of silently rendering an empty level list.
 */

import type { Level, SequenceInfo, Localized } from './types';

export { shopSchema, shopSeed } from './shopSchema';
export type { Level, SequenceInfo, Localized };

/**
 * Total number of levels in the curriculum. Static so the welcome dialog and
 * the level-complete modal can show it before the registry chunk arrives;
 * `coverage.test.ts` pins it against the real data.
 */
export const LEVEL_COUNT = 111;

let registry: { sequences: SequenceInfo[]; allLevels: Level[] } | null = null;
let loadPromise: Promise<void> | null = null;

/**
 * Load the full level registry (idempotent; concurrent callers share one
 * promise). Resolve is safe to await anywhere level data is needed.
 */
export function ensureLevelsLoaded(): Promise<void> {
  if (!loadPromise) {
    loadPromise = import('./all')
      .then((m) => {
        registry = { sequences: m.sequences, allLevels: m.allLevels };
      })
      .catch((err: unknown) => {
        loadPromise = null; // a failed load must not wedge later retries
        throw err;
      });
  }
  return loadPromise;
}

function reg(): { sequences: SequenceInfo[]; allLevels: Level[] } {
  if (!registry) {
    throw new Error('Level registry not loaded — await ensureLevelsLoaded() first');
  }
  return registry;
}

export function getSequences(): SequenceInfo[] {
  return reg().sequences;
}

export function getAllLevels(): Level[] {
  return reg().allLevels;
}

export function getLevel(id: string): Level | undefined {
  return reg().allLevels.find((l) => l.id === id);
}

export function getNextLevel(id: string): Level | undefined {
  const all = reg().allLevels;
  const idx = all.findIndex((l) => l.id === id);
  if (idx < 0 || idx + 1 >= all.length) return undefined;
  return all[idx + 1];
}

export function getSequenceForLevel(id: string): SequenceInfo | undefined {
  return reg().sequences.find((s) => s.levels.some((l) => l.id === id));
}

/**
 * Returns level difficulty 1-5 dots.
 *
 * Since the R2 content-audit pass (docs/CONTENT-ROADMAP.md) every level
 * carries an explicit `difficulty` judged per level, and `ramp.test.ts`
 * enforces it — the sequence-based mapping below is only a safety net for
 * levels added without one.
 *
 * Note on ordering: the registry order is pedagogical, not difficulty-ordered.
 * `ddl`/`dml` (mostly difficulty 2) intentionally come after `window` (4-5)
 * because learners need query fluency before mutating data; the dots may
 * therefore go down between sequences. This is documented in DESIGN.md.
 */
export function getLevelDifficulty(level: Level): 1 | 2 | 3 | 4 | 5 {
  if (level.difficulty) return level.difficulty;
  const seq = getSequenceForLevel(level.id);
  const seqId = seq?.id ?? '';
  switch (seqId) {
    case 'intro':
      return 1;
    case 'filters':
    case 'dml':
    case 'ddl':
      return 2;
    case 'joins':
    case 'groups':
    case 'functions':
    case 'set-ops':
    case 'views':
      return 3;
    case 'advanced-joins':
    case 'performance':
    case 'transactions':
    case 'debug':
    case 'predict':
    case 'reporting':
    case 'triggers':
    case 'modeling':
    case 'capstone':
    case 'dialects':
    case 'security':
      return 4;
    case 'json':
      return 3;
    case 'subqueries':
    case 'window':
      return 5;
    default:
      return 3;
  }
}
