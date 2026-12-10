import { describe, expect, it, vi } from 'vitest';
import { applyDefaultLocale, DEFAULT_LOCALE, LANG_STORAGE_KEY } from './defaultLocale';

describe('applyDefaultLocale', () => {
  it('sets learnsql.lang to English even when another language was saved', () => {
    const store = new Map<string, string>([[LANG_STORAGE_KEY, 'fa']]);
    const storage = {
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    };

    applyDefaultLocale(storage);

    expect(store.get(LANG_STORAGE_KEY)).toBe(DEFAULT_LOCALE);
    expect(DEFAULT_LOCALE).toBe('en');
  });

  it('does not throw when storage is null or setItem throws', () => {
    expect(() => applyDefaultLocale(null)).not.toThrow();
    const blocked = {
      setItem: vi.fn(() => {
        throw new Error('SecurityError');
      }),
    };
    expect(() => applyDefaultLocale(blocked)).not.toThrow();
  });
});
