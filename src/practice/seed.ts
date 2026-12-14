/**
 * Seed parsing shared by the practice panel's seed input and the editor's
 * `set seed` command. The default locale is Persian, so learners type
 * Persian-Indic digits (۰-۹) — `Number('۱۲۳')` is NaN without normalization,
 * which made a noted-down seed impossible to replay.
 */

export const SEED_MIN = 1;
export const SEED_MAX = 999_999;

/**
 * Map Persian-Indic (۰-۹, U+06F0) and Arabic-Indic (٠-٩, U+0660) digits to
 * ASCII 0-9 so `Number()` can parse them. Other characters pass through.
 */
export function normalizeDigits(text: string): string {
  return text
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

/**
 * Parse learner-entered seed text: an integer within
 * [SEED_MIN, SEED_MAX], in ASCII or Persian/Arabic-Indic digits.
 *
 * @returns The seed, or null when the text is not a valid seed.
 */
export function parseSeedText(text: string): number | null {
  const n = Number(normalizeDigits(text).trim());
  if (!Number.isInteger(n) || n < SEED_MIN || n > SEED_MAX) return null;
  return n;
}
