import type { Locale } from './i18n';

/**
 * The "ideal N queries" par note, shared by the level list (LevelsModal) and
 * the practice picker (PracticeModal) so both read identically — the practice
 * rows are styled to match the level rows exactly.
 */
export function formatIdealCmds(par: number, locale: Locale): string {
  if (locale === 'fa') {
    return `ایده‌آل ${par} کوئری`;
  }
  if (locale === 'de') {
    return `ideal ${par} Abfrage${par === 1 ? '' : 'n'}`;
  }
  return `ideal ${par} quer${par === 1 ? 'y' : 'ies'}`;
}