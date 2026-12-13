/**
 * Tests for Tab-key SQL autocompletion.
 */

import { describe, expect, it } from 'vitest';
import type { TableInfo } from './engine/types';
import {
  autoFormatSqlCasing,
  buildCandidates,
  completeToken,
  DIALECT_VOCABULARY,
  getSuggestions,
  keywordsForDialect,
} from './autocomplete';

const tables: TableInfo[] = [
  {
    name: 'products',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true, notnull: true },
      { name: 'name', type: 'TEXT', pk: false, notnull: false },
    ],
    rowCount: 5,
  },
];

const candidates = buildCandidates(tables);

describe('buildCandidates', () => {
  it('includes keywords, table names, and column names', () => {
    expect(candidates).toContain('SELECT');
    expect(candidates).toContain('products');
    expect(candidates).toContain('name');
  });

  it('dedupes case-insensitively, keeping first-seen casing', () => {
    const cased = buildCandidates([
      { name: 'Sum', columns: [], rowCount: 0 } as TableInfo,
    ]);
    // The keyword SUM comes first; the table "Sum" must not duplicate it.
    expect(cased.filter((c) => c.toLowerCase() === 'sum')).toEqual(['SUM']);
  });
});

describe('completeToken', () => {
  it('completes a partial keyword to its canonical form', () => {
    // "sel" with cursor at end.
    const res = completeToken('sel', 3, candidates);
    expect(res).toEqual({ value: 'SELECT', cursor: 6 });
  });

  it('completes a partial table name from the live schema', () => {
    const res = completeToken('prod', 4, candidates);
    expect(res).toEqual({ value: 'products', cursor: 8 });
  });

  it('replaces only the token, preserving surrounding text', () => {
    // Cursor at the end (length 9) so the token "prod" is complete; only that
    // token is replaced and the "FROM " prefix is preserved.
    const res = completeToken('FROM prod', 9, candidates);
    expect(res).toEqual({ value: 'FROM products', cursor: 13 });
  });

  it('returns null when the token is empty', () => {
    expect(completeToken('SELECT ', 7, candidates)).toBeNull();
  });

  it('returns null when the token is already fully complete', () => {
    // "SELECT" is a full keyword — no longer candidate matches.
    expect(completeToken('SELECT', 6, candidates)).toBeNull();
  });

  it('returns null when there is no matching candidate', () => {
    expect(completeToken('zzz', 3, candidates)).toBeNull();
  });

  it('takes the shortest extending candidate, not the first', () => {
    // SELECT appears first but is 6 chars; SUM (3) is the shortest extension.
    const res = completeToken('s', 1, ['SELECT', 'SUM', 'SUBSTR']);
    expect(res?.value).toBe('SUM');
  });

  it('breaks a length tie with first-seen ordering', () => {
    // "se" extends SET (3, seen before SUM) and SUM (3) as well as longer
    // SELECT/SUBSTR/…. Both 3-char matches tie on length, so first-seen wins.
    const res = completeToken('se', 2, candidates);
    expect(res?.value).toBe('SET');
  });
});

describe('dialect-aware IntelliSense (roadmap R16)', () => {
  it('sqlite candidates stay unchanged (no dialect vocabulary)', () => {
    expect(buildCandidates(tables)).not.toContain('TOP');
    expect(buildCandidates(tables, 'sqlite')).not.toContain('TO_CHAR');
  });

  it('each dialect adds its own vocabulary to the candidates', () => {
    expect(buildCandidates(tables, 'sqlserver')).toContain('TOP');
    expect(buildCandidates(tables, 'postgres')).toContain('TO_CHAR');
    expect(buildCandidates(tables, 'mysql')).toContain('DATE_FORMAT');
    expect(buildCandidates(tables, 'oracle')).toContain('NVL');
  });

  it('Tab completion works for dialect words when that dialect is active', () => {
    // 'to' extends to TOP in the SQL Server vocabulary (completeToken only
    // replaces with a strictly longer candidate).
    const res = completeToken('SELECT to', 9, buildCandidates(tables, 'sqlserver'));
    expect(res?.value).toBe('SELECT TOP');
    // ...and SQLite has no 'to*' keyword, so nothing completes there.
    expect(completeToken('SELECT to', 9, buildCandidates(tables, 'sqlite'))).toBeNull();
  });

  it('the popup suggests dialect words with the dialect label', () => {
    const sug = getSuggestions('SELECT to', 9, tables, 'sqlserver');
    const top = sug?.items.find((i) => i.label === 'TOP');
    expect(top).toBeDefined();
    expect(top?.detail).toContain('SQL Server');
    expect(top?.kind).toBe('keyword');

    const pg = getSuggestions('SELECT to_char', 15, tables, 'postgres');
    const toChar = pg?.items.find((i) => i.label === 'TO_CHAR');
    expect(toChar?.kind).toBe('function');
    expect(toChar?.detail).toContain('PostgreSQL');
  });

  it('auto-casing uppercases dialect words only in that dialect', () => {
    expect(autoFormatSqlCasing('select top ', 11, 'sqlserver').text).toBe('select TOP ');
    expect(autoFormatSqlCasing('select top ', 11, 'sqlite').text).toBe('select top ');
    // The word just before the cursor is what gets cased.
    expect(autoFormatSqlCasing('select nvl ', 11, 'oracle').text).toBe('select NVL ');
    expect(autoFormatSqlCasing('select nvl ', 11, 'sqlite').text).toBe('select nvl ');
  });

  it('never suggests blocked constructs (consistency with the transpiler)', () => {
    const blocked = ['MERGE', 'DATEADD', 'DATEDIFF', 'INTERVAL', 'DECODE', 'LISTAGG', 'OUTPUT'];
    for (const dialect of Object.keys(DIALECT_VOCABULARY) as Array<
      keyof typeof DIALECT_VOCABULARY
    >) {
      const words = keywordsForDialect(dialect);
      for (const token of blocked) {
        expect(words, `${dialect} suggests blocked ${token}`).not.toContain(token);
      }
    }
  });
});
