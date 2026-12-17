const STORAGE_KEY = 'learn-sql-concepts-v1';

export function loadSolvedConcepts(): Set<string> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is string => typeof item === 'string'));
  } catch {
    return new Set();
  }
}

export function markConceptSolved(lessonId: string): Set<string> {
  const solved = loadSolvedConcepts();
  solved.add(lessonId);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(solved)));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
  return solved;
}
