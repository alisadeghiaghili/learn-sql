/**
 * Level browser modal.
 * Fluently localized in Persian (fa), English (en), and German (de).
 * Matches learn-dvc 5-dot difficulty rating and ideal command layout.
 */

import { useEffect, useState } from 'react';
import { ensureLevelsLoaded, getSequences, getLevelDifficulty } from '../levels';
import { levelChallenges, levelTotalPar, localize, type SequenceInfo } from '../levels/types';
import { type Locale, t } from '../i18n';
import { DEFAULT_LOCALE } from '../defaultLocale';
import { isolateLatinParentheticals } from '../bidi';
import { formatIdealCmds } from '../idealCmds';

interface LevelsModalProps {
  open: boolean;
  solvedIds: Set<string>;
  golf?: Record<string, number>;
  /** Completed challenge count per level id (multi-challenge levels). */
  challengesDone?: Record<string, number>;
  currentId: string | null;
  onClose: () => void;
  onSelect: (levelId: string) => void;
  locale?: Locale;
}

/**
 * Five equal-size dots matching learn-dvc; filled count = difficulty 1-5.
 */
function renderDiffDots(difficulty: number) {
  const n = Math.max(0, Math.min(5, difficulty));
  return (
    <span className="diff-dots">
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} className={`diff-dot${i < n ? ' on' : ''}`} />
      ))}
    </span>
  );
}

/**
 * Browse sequences and jump to a level.
 */
export function LevelsModal({
  open,
  solvedIds,
  golf = {},
  challengesDone = {},
  currentId,
  onClose,
  onSelect,
  locale = DEFAULT_LOCALE,
}: LevelsModalProps) {
  // The level registry is a lazily-loaded chunk (main.tsx starts the fetch
  // at boot); on a slow connection it may still be in flight when the modal
  // opens, so gate the list on it and show a one-line placeholder meanwhile.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void ensureLevelsLoaded()
      .then(() => {
        if (!cancelled) setReady(true);
      })
      .catch(() => {
        // Chunk unavailable (offline mid-load); reopening retries.
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) return null;
  const isRtl = locale === 'fa';

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal levels-modal"
        role="dialog"
        aria-label="Levels"
        style={{ direction: isRtl ? 'rtl' : 'ltr' }}
      >
        <div className="modal-header">
          <h2>{t('allLevelsTitle', locale)}</h2>
          <button type="button" onClick={onClose}>
            {t('close', locale)}
          </button>
        </div>
        <div className="modal-body">
          <p className="pick-challenge-p">{t('pickChallenge', locale)}</p>

          <div className="legend-box">
            <div className="legend-title">{t('howToRead', locale)}</div>
            <ul className="legend-list">
              <li>
                <span className="legend-symbol">{renderDiffDots(3)}</span>
                <span className="legend-text">
                  <strong>{t('difficultyTerm', locale)}</strong> {t('difficultyDesc', locale)}
                </span>
              </li>
              <li>
                <span className="legend-symbol par-preview">{formatIdealCmds(3, locale)}</span>
                <span className="legend-text">
                  <strong>{t('idealTerm', locale)}</strong> {t('idealDesc', locale)}
                </span>
              </li>
              <li>
                <span className="legend-symbol">
                  <span className="chip ok">{t('solvedLabel', locale)} 3</span>
                </span>
                <span className="legend-text">
                  <strong>{t('solvedTerm', locale)}</strong> {t('solvedDesc', locale)}
                </span>
              </li>
            </ul>
          </div>

          {!ready ? (
            <p className="about">{t('levelsLoading', locale)}</p>
          ) : (
            getSequences().map((seq: SequenceInfo) => (
              <div key={seq.id} className="series-block">
                <h3>{localize(seq.displayName, locale)}</h3>
                <div className="about">{localize(seq.about, locale)}</div>
                <div className="level-list">
                  {seq.levels.map((level) => {
                    const solved = solvedIds.has(level.id);
                    const isCurrent = level.id === currentId;
                    const diff = getLevelDifficulty(level);
                    const best = golf[level.id];
                    const par = levelTotalPar(level);
                    const chTotal = levelChallenges(level).length;
                    const chDone = challengesDone[level.id] ?? 0;

                    return (
                      <button
                        key={level.id}
                        type="button"
                        className={`level-row${solved ? ' solved' : ''}${isCurrent ? ' current' : ''}`}
                        onClick={() => onSelect(level.id)}
                      >
                        <span className="id">{level.id}</span>
                        <span className="name">
                          {isolateLatinParentheticals(localize(level.name, locale))}
                        </span>
                        <span className="par-note">{formatIdealCmds(par, locale)}</span>
                        {solved ? (
                          <span className="chip ok">
                            {t('solvedLabel', locale)} {best ?? par}
                          </span>
                        ) : chTotal > 0 && chDone > 0 ? (
                          <span
                            className="chip"
                            title={t('challengeBadge', locale)
                              .replace('{n}', String(chDone))
                              .replace('{total}', String(chTotal))}
                          >
                            {t('challengeChip', locale)
                              .replace('{n}', String(chDone))
                              .replace('{total}', String(chTotal))}
                          </span>
                        ) : (
                          <span
                            className="diff-dots-wrap"
                            title={t('difficultyOf', locale).replace('{n}', String(diff))}
                            aria-label={t('difficultyOf', locale).replace('{n}', String(diff))}
                          >
                            {renderDiffDots(diff)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
        <div className="modal-footer">
          <button type="button" className="primary" onClick={onClose}>
            {t('close', locale)}
          </button>
        </div>
      </div>
    </div>
  );
}
