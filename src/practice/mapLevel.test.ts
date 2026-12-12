/**
 * Guards for the practice → level bridge (roadmap R10b): the mapped Level
 * must carry everything the runner needs, the identity must round-trip, and
 * the history must dedupe/cap like the app's other storage.
 */
import { describe, expect, it } from 'vitest';
import { buildChallenge } from './challenge';
import { challengeId, challengeToLevel, parseChallengeId } from './mapLevel';
import { practiceTemplates } from './templates';

describe('challenge identity', () => {
  it('round-trips through challengeId/parseChallengeId', () => {
    const id = challengeId('top-product', 4821);
    expect(id).toBe('practice:top-product:4821');
    expect(parseChallengeId(id)).toEqual({ templateId: 'top-product', seed: 4821 });
  });

  it('rejects non-practice ids', () => {
    expect(parseChallengeId('intro-where')).toBeNull();
    expect(parseChallengeId('practice:top-product:abc')).toBeNull();
  });
});

describe('challengeToLevel', () => {
  it('maps a built challenge onto a complete, playable Level', async () => {
    const ch = await buildChallenge(42, 'never-ordered');
    const level = challengeToLevel(ch);

    expect(level.id).toBe('practice:never-ordered:42');
    expect(level.schema).toBe(ch.schema);
    expect(level.seed).toBe(ch.seedSql);
    expect(level.solution).toBe(ch.solution);
    expect(level.goal).toEqual(ch.goal);
    expect(level.golfPar).toBe(ch.golfPar);
    expect(level.difficulty).toBe(3);
    // trilingual name + hint + mission dialog
    for (const field of [level.name, level.hint] as const) {
      expect(typeof field).toBe('object');
      const localized = field as { fa?: string; en?: string; de?: string };
      expect(localized.fa?.trim()).toBeTruthy();
      expect(localized.en?.trim()).toBeTruthy();
      expect(localized.de?.trim()).toBeTruthy();
    }
    const dialog = level.startDialog?.[0];
    expect(dialog?.type).toBe('modal');
    const markdowns = dialog?.markdowns as { fa: string[]; en: string[]; de: string[] };
    for (const code of ['fa', 'en', 'de'] as const) {
      expect(markdowns[code].join(' ')).toContain('42'); // seed is shareable text
    }
  });

  it('uses the template short title as the level name', async () => {
    const ch = await buildChallenge(7, 'monthly-revenue');
    const level = challengeToLevel(ch);
    const tpl = practiceTemplates.find((t) => t.id === 'monthly-revenue');
    expect(level.name).toEqual(tpl?.title);
  });
});
