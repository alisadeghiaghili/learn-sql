/**
 * Compact modal shown when a learner clears an intermediate challenge of a
 * multi-challenge level. The app has already advanced to the next challenge
 * (fresh copy of the level's data) by the time this opens, so the single
 * button simply dismisses it — no state to lose by closing.
 *
 * Reuses the existing modal chrome (no new visual language), matching the
 * roadmap rule that new UI must not invent new patterns.
 */

import { type Locale, t } from '../i18n';
import { isolateLatinParentheticals } from '../bidi';

interface ChallengeClearedModalProps {
  open: boolean;
  /** 1-based count of the challenge just cleared. */
  done: number;
  /** Total challenges in the level. */
  total: number;
  /** Name of the challenge that is now ready (trilingual, pre-localized). */
  nextName: string;
  locale: Locale;
  onClose: () => void;
}

export function ChallengeClearedModal({
  open,
  done,
  total,
  nextName,
  locale,
  onClose,
}: ChallengeClearedModalProps) {
  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={t('challengeClearedTitle', locale)}
        style={{ direction: locale === 'fa' ? 'rtl' : 'ltr' }}
      >
        <div className="modal-header">
          <h2>{t('challengeClearedTitle', locale)}</h2>
        </div>
        <div className="modal-body">
          <p>
            {t('challengeClearedMsg', locale)
              .replace('{done}', String(done))
              .replace('{total}', String(total))}
          </p>
          {nextName && (
            <p>
              {isolateLatinParentheticals(
                t('challengeNextLabel', locale).replace('{name}', nextName),
              )}
            </p>
          )}
        </div>
        <div className="modal-footer">
          <button type="button" className="primary" onClick={onClose}>
            {t('challengeContinue', locale)}
          </button>
        </div>
      </div>
    </div>
  );
}