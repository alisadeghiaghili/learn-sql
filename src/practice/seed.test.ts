/**
 * Seed parsing tests — the contract behind the practice panel's seed input
 * and the editor's `set seed` command.
 */

import { describe, expect, it } from 'vitest';
import { SEED_MAX, SEED_MIN, normalizeDigits, parseSeedText } from './seed';

describe('normalizeDigits', () => {
  it('maps Persian-Indic digits to ASCII', () => {
    expect(normalizeDigits('۴۸۲۱')).toBe('4821');
    expect(normalizeDigits('۰۹')).toBe('09');
  });

  it('maps Arabic-Indic digits to ASCII', () => {
    expect(normalizeDigits('٤٨٢١')).toBe('4821');
  });

  it('leaves non-digit characters untouched', () => {
    expect(normalizeDigits('a ۱ b')).toBe('a 1 b');
  });
});

describe('parseSeedText', () => {
  it('accepts ASCII digits within range', () => {
    expect(parseSeedText('4821')).toBe(4821);
    expect(parseSeedText('1')).toBe(SEED_MIN);
    expect(parseSeedText('999999')).toBe(SEED_MAX);
    expect(parseSeedText(' 42 ')).toBe(42);
  });

  it('accepts Persian-Indic digits (the default locale types these)', () => {
    expect(parseSeedText('۴۸۲۱')).toBe(4821);
    expect(parseSeedText('۱')).toBe(SEED_MIN);
    expect(parseSeedText('۹۹۹۹۹۹')).toBe(SEED_MAX);
  });

  it('accepts Arabic-Indic digits', () => {
    expect(parseSeedText('٤٨٢١')).toBe(4821);
  });

  it('rejects anything that is not a seed', () => {
    for (const bad of ['', 'abc', '0', '-5', '1000000', '12.5', '1e', '۱۲ا', '۱۰۰۰۰۰۰']) {
      expect(parseSeedText(bad), JSON.stringify(bad)).toBeNull();
    }
  });
});
