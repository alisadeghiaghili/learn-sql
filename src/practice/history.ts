/**
 * "My challenges" history (roadmap R10b): the recently generated practice
 * challenges, stored in localStorage so the learner can re-open one later —
 * or share its (template, seed) identity. Same key pattern as the app's
 * other storage (drafts, golf, solved), same graceful degradation when
 * storage is blocked.
 */

const HISTORY_KEY = 'learnsql.practice.history';
const HISTORY_MAX = 12;

export interface PracticeHistoryEntry {
  templateId: string;
  seed: number;
}

function loadRaw(): PracticeHistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e): e is PracticeHistoryEntry =>
        !!e &&
        typeof e === 'object' &&
        typeof (e as PracticeHistoryEntry).templateId === 'string' &&
        typeof (e as PracticeHistoryEntry).seed === 'number',
    );
  } catch {
    return [];
  }
}

/** Recent challenges, newest first. */
export function loadPracticeHistory(): PracticeHistoryEntry[] {
  return loadRaw();
}

/** Record a challenge at the front of the history (deduped, capped). */
export function pushPracticeHistory(entry: PracticeHistoryEntry): void {
  const next = [
    entry,
    ...loadRaw().filter(
      (e) => !(e.templateId === entry.templateId && e.seed === entry.seed),
    ),
  ].slice(0, HISTORY_MAX);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // storage blocked (private mode / quota) — history stays in memory only
  }
}

/** A random positive seed for "new challenge". */
export function randomSeed(): number {
  return 1 + Math.floor(Math.random() * 999_999);
}
