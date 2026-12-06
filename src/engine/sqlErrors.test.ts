/**
 * Friendly SQL error mapping (issue C5): the common SQLite messages must map
 * to a localized explanation in all three locales, and unknown messages must
 * fall through to `null` (so the raw text is shown).
 */
import { describe, expect, it } from 'vitest';
import { explainSqlError } from './sqlErrors';
import { LOCALES } from '../i18n';

const CASES: Array<{ raw: string; titleHas: string }> = [
  { raw: 'no such column: nope', titleHas: 'nope' },
  { raw: 'no such table: missing_table', titleHas: 'missing_table' },
  { raw: 'no such function: nofn', titleHas: 'nofn' },
  { raw: 'ambiguous column name: name', titleHas: 'name' },
  { raw: 'UNIQUE constraint failed: users.id', titleHas: 'users.id' },
  { raw: 'NOT NULL constraint failed: users.name', titleHas: 'users.name' },
  { raw: 'FOREIGN KEY constraint failed', titleHas: '' },
  { raw: 'CHECK constraint failed', titleHas: '' },
  { raw: 'cannot start a transaction within a transaction', titleHas: '' },
  { raw: 'table users already exists', titleHas: 'users' },
  { raw: 'near "SELEC": syntax error', titleHas: 'SELEC' },
  { raw: 'incomplete input', titleHas: '' },
  { raw: 'unrecognized token: "FOO"', titleHas: 'FOO' },
  { raw: 'misuse of aggregate: SUM()', titleHas: '' },
];

describe('explainSqlError', () => {
  for (const { raw, titleHas } of CASES) {
    it(`maps "${raw}"`, () => {
      for (const { code } of LOCALES) {
        const friendly = explainSqlError(raw, code);
        expect(friendly, `${raw} [${code}] should map`).not.toBeNull();
        expect(friendly!.title.length, `${raw} [${code}] title`).toBeGreaterThan(0);
        if (titleHas) {
          expect(friendly!.title, `${raw} [${code}] should include ${titleHas}`).toContain(titleHas);
        }
      }
    });
  }

  it('leaves unknown messages unmapped (raw shown)', () => {
    expect(explainSqlError('some totally custom engine error', 'en')).toBeNull();
    expect(explainSqlError('some totally custom engine error', 'fa')).toBeNull();
  });

  it('does not leak a literal {name} placeholder', () => {
    for (const { code } of LOCALES) {
      const friendly = explainSqlError('no such column: x', code);
      expect(friendly!.title).not.toContain('{name}');
    }
  });
});
