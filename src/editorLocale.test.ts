/**
 * translateEditorComments tests (D7): the locale-change editor rewrite must
 * regenerate the app's own comments (placeholder / hint / level header) in the
 * new language while preserving the learner's SQL draft verbatim.
 */
import { describe, expect, it } from 'vitest';
import { translateEditorComments } from './editorLocale';
import { t, type Locale } from './i18n';
import { getLevelTask, localize, type Level } from './levels/types';

const level: Level = {
  id: 'test-level',
  name: { fa: 'نام فارسی', en: 'English Name', de: 'Deutscher Name' },
  hint: { fa: 'راهنمای فارسی', en: 'English hint', de: 'Deutscher Hinweis' },
  schema: '',
  seed: '',
  solution: 'SELECT 1;',
  goal: { type: 'result', columns: ['id'], rows: [[1]] },
};

/** Build the hint comment block exactly as the app inserts it. */
function hintBlock(lvl: Level, loc: Locale): string {
  const prefix = t('commentHintPrefix', loc);
  return localize(lvl.hint, loc)
    .split('\n')
    .map((line) => `-- ${prefix} ${line}`)
    .join('\n');
}

function headerLine(lvl: Level, loc: Locale): string {
  return `-- ${localize(lvl.name, loc)}`;
}

/** A level whose editor header is the mission task text (as enterLevel seeds). */
const levelWithMission: Level = {
  ...level,
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'جدول users را بسازید.'],
        en: ['## Challenge Objective', 'Create the users table.'],
        de: ['## Ziel der Übung', 'Erstelle die Tabelle users.'],
      },
    },
  ],
};

describe('translateEditorComments', () => {
  it('translates the sandbox placeholder and keeps the draft', () => {
    const enPh = t('editorPlaceholder', 'en');
    const editor = `${enPh}SELECT * FROM customers;\n`;
    const out = translateEditorComments(editor, 'fa', null);
    expect(out).toContain(t('editorPlaceholder', 'fa'));
    expect(out).not.toContain(enPh);
    expect(out).toContain('SELECT * FROM customers;');
  });

  it('regenerates the hint block in the new locale and preserves the draft', () => {
    const editor = `${hintBlock(level, 'en')}\n\nSELECT * FROM t;`;
    const out = translateEditorComments(editor, 'fa', level);
    expect(out.startsWith(hintBlock(level, 'fa'))).toBe(true);
    expect(out).not.toContain(hintBlock(level, 'en'));
    expect(out).toContain('SELECT * FROM t;');
  });

  it('regenerates hint and header together, draft untouched', () => {
    const editor = `${hintBlock(level, 'en')}\n\n${headerLine(level, 'en')}\nSELECT 1;`;
    const out = translateEditorComments(editor, 'de', level);
    expect(out).toContain(hintBlock(level, 'de'));
    expect(out).toContain(headerLine(level, 'de'));
    expect(out).not.toContain(hintBlock(level, 'en'));
    expect(out).not.toContain(headerLine(level, 'en'));
    expect(out).toContain('SELECT 1;');
  });

  it('translates the header even with no hint present', () => {
    const editor = `${headerLine(level, 'en')}\nSELECT 1;\n`;
    const out = translateEditorComments(editor, 'fa', level);
    expect(out.startsWith(headerLine(level, 'fa'))).toBe(true);
    expect(out).not.toContain(headerLine(level, 'en'));
    expect(out).toContain('SELECT 1;');
  });

  it('leaves a plain draft untouched (sandbox)', () => {
    const editor = 'SELECT 1;';
    expect(translateEditorComments(editor, 'fa', null)).toBe('SELECT 1;');
  });

  it('does not touch the learner\'s own -- comments', () => {
    const editor = '-- my own note\nSELECT 1;';
    expect(translateEditorComments(editor, 'fa', level)).toBe(editor);
  });

  it('is a no-op when the locale does not change the comments', () => {
    const editor = `${hintBlock(level, 'en')}\n\n${headerLine(level, 'en')}\nSELECT 1;`;
    expect(translateEditorComments(editor, 'en', level)).toBe(editor);
  });

  it('translates the mission-task header line (task prose, not the level name)', () => {
    const faTask = getLevelTask(levelWithMission, 'fa');
    const enTask = getLevelTask(levelWithMission, 'en');
    expect(faTask).toBe('جدول users را بسازید.');
    expect(enTask).toBe('Create the users table.');
    const editor = `-- ${faTask}\nSELECT 1;`;
    const out = translateEditorComments(editor, 'en', levelWithMission);
    expect(out).toContain(`-- ${enTask}`);
    expect(out).not.toContain(`-- ${faTask}`);
    expect(out).toContain('SELECT 1;');
  });
});
