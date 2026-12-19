import { describe, expect, it, vi } from 'vitest';
import { applyDefaultLocale, DEFAULT_LOCALE, LANG_STORAGE_KEY } from './defaultLocale';

function fakeStorage(initial?: [string, string]) {
  const store = new Map<string, string>(initial ? [initial] : []);
  return {
    store,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
  };
}

describe('applyDefaultLocale', () => {
  it('initializes empty storage to English', () => {
    const storage = fakeStorage();

    applyDefaultLocale(storage);

    expect(storage.store.get(LANG_STORAGE_KEY)).toBe(DEFAULT_LOCALE);
    expect(DEFAULT_LOCALE).toBe('en');
  });

  it.each(['fa', 'de'])('preserves an existing %s preference across startups', (lang) => {
    const storage = fakeStorage([LANG_STORAGE_KEY, lang]);

    applyDefaultLocale(storage);
    applyDefaultLocale(storage);

    expect(storage.store.get(LANG_STORAGE_KEY)).toBe(lang);
  });

  it('does not throw when storage is null or setItem throws', () => {
    expect(() => applyDefaultLocale(null)).not.toThrow();
    const blocked = {
      getItem: () => null,
      setItem: vi.fn(() => {
        throw new Error('SecurityError');
      }),
    };
    expect(() => applyDefaultLocale(blocked)).not.toThrow();
  });
});