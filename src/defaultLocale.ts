export const LANG_STORAGE_KEY = 'learnsql.lang';
export const DEFAULT_LOCALE = 'en' as const;

/**
 * Reset the persisted language to English on app startup so every new
 * session opens in English; learners can still switch languages afterward.
 */
export function applyDefaultLocale(
  storage: Pick<Storage, 'setItem'> | null = getStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(LANG_STORAGE_KEY, DEFAULT_LOCALE);
  } catch {
    // localStorage unavailable (private mode / blocked)
  }
}

function getStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}
