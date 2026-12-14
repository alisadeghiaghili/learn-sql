/**
 * Console command parser tests.
 */

import { describe, expect, it } from 'vitest';
import { matchMetaCommand, parseConsoleInput, parseConsoleLines } from './meta';

describe('parseConsoleInput', () => {
  it('parses meta commands', () => {
    expect(parseConsoleInput('help').kind).toBe('help');
    expect(parseConsoleInput('levels').kind).toBe('levels');
    expect(parseConsoleInput('hint').kind).toBe('hint');
    expect(parseConsoleInput('reset').kind).toBe('reset');
    expect(parseConsoleInput('show goal').kind).toBe('showGoal');
  });

  it('parses level jumps', () => {
    expect(parseConsoleInput('level intro-where')).toEqual({
      kind: 'level',
      id: 'intro-where',
    });
    expect(parseConsoleInput('intro-where')).toEqual({
      kind: 'level',
      id: 'intro-where',
    });
  });

  it('treats SQL as sql', () => {
    const cmd = parseConsoleInput('SELECT * FROM customers;');
    expect(cmd.kind).toBe('sql');
  });

  it('parses set seed with ASCII and Persian-Indic digits', () => {
    expect(parseConsoleInput('set seed 123')).toEqual({ kind: 'setSeed', seed: 123 });
    expect(parseConsoleInput('SET SEED 4821')).toEqual({ kind: 'setSeed', seed: 4821 });
    expect(parseConsoleInput('set seed ۴۸۲۱')).toEqual({ kind: 'setSeed', seed: 4821 });
    expect(parseConsoleInput('set seed 999999')).toEqual({ kind: 'setSeed', seed: 999_999 });
  });

  it('flags a missing or invalid set seed argument instead of running SQL', () => {
    for (const text of ['set seed', 'set seed abc', 'set seed 0', 'set seed 1000000']) {
      expect(parseConsoleInput(text), text).toEqual({ kind: 'setSeed', seed: null });
    }
  });
});

describe('matchMetaCommand', () => {
  it('returns null for non-command text', () => {
    expect(matchMetaCommand('')).toBeNull();
    expect(matchMetaCommand('SELECT 1')).toBeNull();
    expect(matchMetaCommand('customers')).toBeNull();
    expect(matchMetaCommand('help;')).toBeNull();
    expect(matchMetaCommand('-- help')).toBeNull();
  });

  it('matches commands case-insensitively', () => {
    expect(matchMetaCommand('HELP')).toEqual({ kind: 'help' });
    expect(matchMetaCommand('Show Goal')).toEqual({ kind: 'showGoal' });
    expect(matchMetaCommand('Level Intro-Where')).toEqual({
      kind: 'level',
      id: 'intro-where',
    });
  });
});

describe('parseConsoleLines', () => {
  it('extracts a lone meta command', () => {
    const parsed = parseConsoleLines('help');
    expect(parsed.metas).toEqual([{ kind: 'help' }]);
    expect(parsed.sqlHasCode).toBe(false);
  });

  it('extracts meta commands alongside seeded sandbox SQL', () => {
    const parsed = parseConsoleLines(
      '-- کوئری SQL خود را اینجا بنویسید\nSELECT * FROM customers;\n\nhelp\n',
    );
    expect(parsed.metas).toEqual([{ kind: 'help' }]);
    expect(parsed.sql).toContain('SELECT * FROM customers;');
    expect(parsed.sqlHasCode).toBe(true);
  });

  it('extracts meta commands after a level mission comment', () => {
    const parsed = parseConsoleLines('-- مأموریت این مرحله\nhelp');
    expect(parsed.metas).toEqual([{ kind: 'help' }]);
    expect(parsed.sqlHasCode).toBe(false);
  });

  it('extracts set seed from a practice challenge buffer', () => {
    const parsed = parseConsoleLines('-- مأموریت چالش تمرین\nset seed 42');
    expect(parsed.metas).toEqual([{ kind: 'setSeed', seed: 42 }]);
    expect(parsed.sqlHasCode).toBe(false);
  });

  it('ignores command words inside string literals', () => {
    const parsed = parseConsoleLines("SELECT 'a\nhelp\nb';");
    expect(parsed.metas).toEqual([]);
    expect(parsed.sql).toContain('help');
    expect(parsed.sqlHasCode).toBe(true);
  });

  it('ignores command words inside block comments', () => {
    const parsed = parseConsoleLines('/*\nhelp\n*/\nSELECT 1;');
    expect(parsed.metas).toEqual([]);
    expect(parsed.sql).toContain('SELECT 1;');
    expect(parsed.sqlHasCode).toBe(true);
  });

  it('keeps commands and SQL in buffer order', () => {
    const parsed = parseConsoleLines('levels\nSELECT 1;\nreset');
    expect(parsed.metas).toEqual([{ kind: 'levels' }, { kind: 'reset' }]);
    expect(parsed.sql.trim()).toBe('SELECT 1;');
    expect(parsed.sqlHasCode).toBe(true);
  });

  it('recognises ? and level jumps on their own line', () => {
    expect(parseConsoleLines('?').metas).toEqual([{ kind: 'help' }]);
    expect(parseConsoleLines('level intro-where').metas).toEqual([
      { kind: 'level', id: 'intro-where' },
    ]);
    expect(parseConsoleLines('  hint  ').metas).toEqual([{ kind: 'hint' }]);
  });

  it('leaves SQL-only buffers untouched', () => {
    const parsed = parseConsoleLines('SELECT * FROM customers;\n');
    expect(parsed.metas).toEqual([]);
    expect(parsed.sql.trim()).toBe('SELECT * FROM customers;');
    expect(parsed.sqlHasCode).toBe(true);
  });

  it('treats an empty buffer as blank SQL without code', () => {
    const parsed = parseConsoleLines('');
    expect(parsed.metas).toEqual([]);
    expect(parsed.sqlHasCode).toBe(false);
  });
});
