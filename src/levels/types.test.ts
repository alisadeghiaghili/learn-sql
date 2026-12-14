import { describe, expect, it } from 'vitest';
import { getLevelTask, type Level } from './types';
import { ensureLevelsLoaded, getAllLevels } from './index';

await ensureLevelsLoaded();

const missionLevel: Level = {
  id: 'test-level',
  name: 'Test',
  hint: 'h',
  schema: '',
  seed: '',
  solution: 'SELECT 1;',
  goal: { type: 'result', columns: ['id'], rows: [[1]] },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: ['## مدل ذهنی', 'مقدمه'],
        en: ['## Intro', 'intro'],
        de: ['## Modell', 'intro'],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله 🎯', 'کار را `انجام بده` و **اجرا** کن.'],
        en: ['## Challenge Objective 🎯', 'Do the `thing` and **run** it.'],
        de: ['## Ziel der Übung 🎯', 'Tu die `Sache` und **führe** sie aus.'],
      },
    },
  ],
};

describe('getLevelTask', () => {
  it('extracts the mission text with inline markdown stripped', () => {
    expect(getLevelTask(missionLevel, 'fa')).toBe('کار را انجام بده و اجرا کن.');
    expect(getLevelTask(missionLevel, 'en')).toBe('Do the thing and run it.');
    expect(getLevelTask(missionLevel, 'de')).toBe('Tu die Sache und führe sie aus.');
  });

  it('skips non-mission steps and returns null with no mission', () => {
    const noMission: Level = {
      ...missionLevel,
      startDialog: [missionLevel.startDialog![0]],
    };
    expect(getLevelTask(noMission, 'fa')).toBeNull();
  });

  it('finds a task in every real level (fa/en/de)', () => {
    for (const level of getAllLevels()) {
      for (const loc of ['fa', 'en', 'de'] as const) {
        expect(getLevelTask(level, loc), `${level.id}/${loc}`).toBeTruthy();
      }
    }
  });
});
