export const LANG_STORAGE_KEY = 'learnsql.lang';
export const DEFAULT_LOCALE = 'en' as const;

/**
 * Initialize the persisted language on app startup: write the default
 * (English) only when no language has been chosen yet, so an existing
 * preference (e.g. `fa` or `de`) survives a refresh.
 */
export function applyDefaultLocale(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = getStorage(),
): void {
  if (!storage) return;
  try {
    if (!storage.getItem(LANG_STORAGE_KEY)) {
      storage.setItem(LANG_STORAGE_KEY, DEFAULT_LOCALE);
    }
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
