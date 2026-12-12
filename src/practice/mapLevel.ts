/**
 * Challenge → Level mapping (roadmap R10b).
 *
 * A practice challenge is played through the **existing level runner**:
 * the mapped Level reuses the app's database setup, goal compare, goal
 * lock, golf counter, drafts and completion flow without any changes.
 * The id `practice:<template>:<seed>` is the challenge's stable identity —
 * it keys drafts, golf scores and the solved set, and makes a challenge
 * shareable/re-openable by (template, seed).
 */
import type { Level, Localized } from '../levels/types';
import { localize } from '../levels/types';
import { getTemplate, type PracticeChallenge } from './challenge';

/** Stable identity of a challenge: template + seed. */
export function challengeId(templateId: string, seed: number): string {
  return `practice:${templateId}:${seed}`;
}

/** Parse a practice id back into its parts (null for non-practice ids). */
export function parseChallengeId(
  id: string,
): { templateId: string; seed: number } | null {
  const m = /^practice:([a-z-]+):(\d+)$/.exec(id);
  return m ? { templateId: m[1], seed: Number(m[2]) } : null;
}

/** Generic hint shared by all generated challenges (trilingual). */
const PRACTICE_HINT: Localized = {
  fa: 'اول جدول‌های این چالش را در پنل «طرح پایگاه‌داده» ببین (داده‌ها با seed تولید شده‌اند). goal از پاسخ مرجعِ همین داده‌ها محاسبه شده — دقیقاً همان پرسش مأموریت را پاسخ بده. اگر گیر کردی، بعد از یک تلاش ناموفق دکمه‌ی راه‌حل باز می‌شود.',
  en: 'First look at this challenge\u2019s tables in the "Database Schema" panel (the data was generated from the seed). The goal is computed from the reference answer on these exact rows — answer the mission\u2019s question precisely. If you get stuck, the Solution button unlocks after one failed attempt.',
  de: 'Sieh dir zuerst die Tabellen dieser Challenge im Panel „Datenbankschema" an (die Daten wurden aus dem Seed erzeugt). Das Ziel wird aus der Musterlösung für genau diese Zeilen berechnet — beantworte die Aufgabe der Mission präzise. Wenn du feststeckst, wird die Lösungs-Schaltfläche nach einem fehlgeschlagenen Versuch freigeschaltet.',
};

/**
 * Map a built challenge onto a Level so the existing runner plays it.
 * The mission modal carries the prompt plus the seed-sharing note, so the
 * learner can copy the (template, seed) identity and solve it with someone.
 */
export function challengeToLevel(ch: PracticeChallenge): Level {
  const template = getTemplate(ch.templateId);
  const name = template?.title ?? ch.prompt;
  const promptFa = localize(ch.prompt, 'fa');
  const promptEn = localize(ch.prompt, 'en');
  const promptDe = localize(ch.prompt, 'de');
  const seedNote = (label: string): string[] => [label, `seed = ${ch.seed} · ${ch.templateId}`];

  return {
    id: challengeId(ch.templateId, ch.seed),
    name,
    hint: PRACTICE_HINT,
    schema: ch.schema,
    seed: ch.seedSql,
    solution: ch.solution,
    goal: ch.goal,
    golfPar: ch.golfPar,
    difficulty: 3,
    startDialog: [
      {
        type: 'modal',
        markdowns: {
          fa: [
            '## مأموریت چالش تمرین',
            promptFa,
            '> 🔁 داده‌ی این چالش با **seed** تولید شده و با همان seed همیشه یکسان می‌ماند. اگر می‌خواهی چالش را با دیگری کار کنی، همین `seed` و نوع مسئله را برایش بفرست — دقیقاً همین مسئله را می‌بیند.',
            ...seedNote('شناسه‌ی چالش:'),
          ],
          en: [
            '## Practice Challenge Mission',
            promptEn,
            '> 🔁 This challenge\u2019s data is generated from a **seed** and stays identical for that seed. To work on it with someone else, send them this `seed` and problem type — they will see exactly the same problem.',
            ...seedNote('Challenge identity:'),
          ],
          de: [
            '## Übungschallenge: Aufgabe',
            promptDe,
            '> 🔁 Die Daten dieser Challenge werden aus einem **Seed** erzeugt und bleiben für diesen Seed identisch. Willst du sie mit jemand anderem lösen, schicke ihr diesen `seed` und den Aufgabentyp — sie sehen exakt dieselbe Aufgabe.',
            ...seedNote('Challenge-Identität:'),
          ],
        },
      },
    ],
  };
}
