/**
 * Editor comment re-translation on locale change (D7).
 *
 * The editor holds three kinds of app-generated comment lines plus the
 * learner's own SQL draft:
 *   1. the sandbox placeholder (`-- Write SQL here…`),
 *   2. the hint block (`-- 💡 Hint: …`), prepended when Hint is clicked,
 *   3. the level header (`-- <level name>` or the level's mission task text),
 *      set when a level is opened.
 *
 * When the UI locale changes, (1)–(3) should follow the new language while the
 * draft is preserved verbatim. The old implementation matched the *entire* old
 * hint/header text byte-for-byte, so it broke silently as soon as the learner
 * edited anything around them. This module rebuilds the generated comments
 * from the level + new locale instead, using stable markers:
 *   - hint lines are found by the shared `-- 💡` marker (same in every locale),
 *   - the header by an exact line match wherever it sits.
 *
 * Kept as a pure function so it is unit-testable without rendering App.
 */

import { t, type Locale } from './i18n';
import {
  activeHint,
  challengeAt,
  getLevelTask,
  localize,
  type Level,
} from './levels/types';

const LOCALES: Locale[] = ['fa', 'en', 'de'];

/**
 * Detector for existing hint comment lines. Every locale's hint prefix begins
 * with 💡 (e.g. `💡 Hint:`, `💡 راهنمایی:`, `💡 Hinweis:`), and hint lines are
 * written as `-- <prefix> <text>`, so a leading `-- 💡` identifies them
 * regardless of the locale they were generated in.
 */
const HINT_DETECTOR = '-- 💡';

export function translateEditorComments(
  prev: string,
  newLoc: Locale,
  level: Level | null,
  /** Which challenge's comments are in the draft (0 = the level's own). */
  challengeIdx = 0,
): string {
  let updated = prev;

  // 1. Sandbox placeholder comment, if present.
  for (const loc of LOCALES) {
    const ph = t('editorPlaceholder', loc);
    if (updated.includes(ph)) {
      updated = updated.replace(ph, t('editorPlaceholder', newLoc));
    }
  }

  if (!level) return updated;

  // 2a. Hint block: rebuild the leading run of 💡 comment lines from the
  // active challenge (or the level when no challenge is active).
  const hintText = localize(activeHint(level, challengeIdx), newLoc);
  if (hintText) {
    const prefix = t('commentHintPrefix', newLoc);
    const newHintLines = hintText
      .split('\n')
      .map((line) => `-- ${prefix} ${line}`);
    const editorLines = updated.split('\n');
    let k = 0;
    while (k < editorLines.length && editorLines[k].trimStart().startsWith(HINT_DETECTOR)) k++;
    if (k > 0) {
      updated = [...newHintLines, ...editorLines.slice(k)].join('\n');
    }
  }

  // 2b. Level header: translate the exact header line wherever it sits. The
  // header is the level name or — when the level seeds its mission prose —
  // the task text; for a challenge it is that challenge's task/name. All
  // differ per locale.
  const challenge = challengeAt(level, challengeIdx);
  const newTask = challenge
    ? challenge.task
      ? localize(challenge.task, newLoc)
      : localize(challenge.name, newLoc)
    : getLevelTask(level, newLoc);
  const headerPairs: [string, string][] = [];
  for (const loc of LOCALES) {
    if (challenge) {
      const oldTask = challenge.task
        ? localize(challenge.task, loc)
        : localize(challenge.name, loc);
      if (oldTask && newTask) headerPairs.push([`-- ${oldTask}`, `-- ${newTask}`]);
      continue;
    }
    headerPairs.push([`-- ${localize(level.name, loc)}`, `-- ${localize(level.name, newLoc)}`]);
    const oldTask = getLevelTask(level, loc);
    if (oldTask && newTask) headerPairs.push([`-- ${oldTask}`, `-- ${newTask}`]);
  }
  for (const [oldHeader, newHeader] of headerPairs) {
    if (oldHeader === newHeader) continue;
    const headerLines = updated.split('\n');
    let changed = false;
    for (let j = 0; j < headerLines.length; j += 1) {
      if (headerLines[j] === oldHeader) {
        headerLines[j] = newHeader;
        changed = true;
      }
    }
    if (changed) updated = headerLines.join('\n');
  }

  return updated;
}
