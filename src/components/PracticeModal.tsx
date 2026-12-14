/**
 * Practice launch panel (roadmap R10b) — the section's only new chrome.
 *
 * Reuses the app's modal shell (.modal-backdrop/.modal-*) and palette
 * tokens; adds just the practice-specific rows: the seed input with
 * "new challenge" (first, so the seed concept is discovered without
 * scrolling past the template list) plus a hint under it, then the
 * template picker, then the "my challenges" history list.
 * Solving happens in the regular level runner (see practice/mapLevel.ts).
 */

import { useEffect, useState } from 'react';
import { localize, type Locale } from '../levels/types';
import { t } from '../i18n';
import { DEFAULT_LOCALE } from '../defaultLocale';
import { isolateLatinParentheticals } from '../bidi';
import { formatIdealCmds } from '../idealCmds';
import { practiceTemplates, type SkillCluster } from '../practice/templates';
import { buildChallenge } from '../practice/challenge';
import { challengeId } from '../practice/mapLevel';
import { loadPracticeHistory, randomSeed, type PracticeHistoryEntry } from '../practice/history';
import { parseSeedText } from '../practice/seed';

/**
 * Skill clusters in display order, with their i18n label keys. The practice
 * library is grouped by these so a growing template set stays scannable
 * (roadmap: practice expansion).
 */
const SKILL_ORDER: { skill: SkillCluster; labelKey: string }[] = [
  { skill: 'aggregation', labelKey: 'skillAggregation' },
  { skill: 'joins', labelKey: 'skillJoins' },
  { skill: 'window', labelKey: 'skillWindow' },
  { skill: 'ctes', labelKey: 'skillCtes' },
  { skill: 'conditional', labelKey: 'skillConditional' },
  { skill: 'strings', labelKey: 'skillStrings' },
  { skill: 'dates', labelKey: 'skillDates' },
  { skill: 'subqueries', labelKey: 'skillSubqueries' },
  { skill: 'setops', labelKey: 'skillSetops' },
];

/** Templates grouped by skill (empty clusters dropped), computed once. */
const SKILL_GROUPS = SKILL_ORDER.map((s) => ({
  ...s,
  templates: practiceTemplates.filter((tpl) => tpl.skill === s.skill),
})).filter((g) => g.templates.length > 0);

interface PracticeModalProps {
  open: boolean;
  solvedIds: Set<string>;
  onClose: () => void;
  /** Called with the fully built challenge when the learner presses start. */
  onStart: (challengeTemplateId: string, seed: number) => void;
  locale?: Locale;
}

export function PracticeModal({
  open,
  solvedIds,
  onClose,
  onStart,
  locale = DEFAULT_LOCALE,
}: PracticeModalProps) {
  const [templateId, setTemplateId] = useState(practiceTemplates[0].id);
  const [seedText, setSeedText] = useState(() => String(randomSeed()));
  const [history, setHistory] = useState<PracticeHistoryEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [seedError, setSeedError] = useState(false);

  // Refresh the history list each time the panel opens.
  useEffect(() => {
    if (open) setHistory(loadPracticeHistory());
  }, [open]);

  if (!open) return null;
  const isRtl = locale === 'fa';

  const start = async () => {
    // Shared with the editor's `set seed` command: accepts Persian-Indic
    // digits too, so a noted-down seed always replays.
    const seed = parseSeedText(seedText);
    if (seed == null) {
      setSeedError(true);
      return;
    }
    setSeedError(false);
    setBusy(true);
    try {
      await buildChallenge(seed, templateId); // fails fast on a bad template
      onStart(templateId, seed);
    } finally {
      setBusy(false);
    }
  };

  const pickHistory = (entry: PracticeHistoryEntry) => {
    setTemplateId(entry.templateId);
    setSeedText(String(entry.seed));
    setSeedError(false);
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal levels-modal practice-modal"
        role="dialog"
        aria-label={t('practiceTitle', locale)}
        style={{ direction: isRtl ? 'rtl' : 'ltr' }}
      >
        <div className="modal-header">
          <h2>{t('practiceTitle', locale)}</h2>
          <button type="button" onClick={onClose}>
            {t('close', locale)}
          </button>
        </div>
        <div className="modal-body">
          <p className="pick-challenge-p">{t('practiceIntro', locale)}</p>

          <div className="practice-seed-row">
            <label className="practice-seed-label" htmlFor="practice-seed-input">
              {t('practiceSeed', locale)}
            </label>
            <input
              id="practice-seed-input"
              className={`practice-seed-input${seedError ? ' invalid' : ''}`}
              type="text"
              inputMode="numeric"
              value={seedText}
              onChange={(e) => {
                setSeedText(e.target.value);
                setSeedError(false);
              }}
            />
            <button
              type="button"
              onClick={() => {
                setSeedText(String(randomSeed()));
                setSeedError(false);
              }}
            >
              {t('practiceNew', locale)}
            </button>
            {seedError && (
              <span className="practice-seed-error">{t('practiceSeedInvalid', locale)}</span>
            )}
          </div>
          <p className="practice-seed-hint">{t('practiceSeedHint', locale)}</p>

          <div className="practice-section-title">{t('practiceTemplate', locale)}</div>
          {SKILL_GROUPS.map((group) => (
            <div key={group.skill} className="practice-skill-group">
              <div className="practice-skill-label">{t(group.labelKey, locale)}</div>
              <div
                className="practice-templates"
                role="radiogroup"
                aria-label={t(group.labelKey, locale)}
              >
                {group.templates.map((tpl) => {
                  const selected = templateId === tpl.id;
                  const diffTitle = t('difficultyOf', locale).replace(
                    '{n}',
                    String(tpl.difficulty),
                  );
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`level-row practice-template${selected ? ' on' : ''}`}
                      onClick={() => setTemplateId(tpl.id)}
                    >
                      <span className="id">{tpl.id}</span>
                      <span className="name">
                        {isolateLatinParentheticals(localize(tpl.title, locale))}
                      </span>
                      <span className="par-note">{formatIdealCmds(tpl.golfPar, locale)}</span>
                      <span className="diff-dots-wrap" title={diffTitle} aria-label={diffTitle}>
                        <span className="diff-dots">
                          {Array.from({ length: 5 }, (_, i) => (
                            <i key={i} className={`diff-dot${i < tpl.difficulty ? ' on' : ''}`} />
                          ))}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="practice-section-title">{t('practiceMine', locale)}</div>
          {history.length === 0 ? (
            <p className="practice-mine-empty">{t('practiceMineEmpty', locale)}</p>
          ) : (
            <div className="practice-history">
              {history.map((entry) => {
                const id = challengeId(entry.templateId, entry.seed);
                const solved = solvedIds.has(id);
                const title = practiceTemplates.find((tpl) => tpl.id === entry.templateId);
                return (
                  <button
                    key={id}
                    type="button"
                    className={`practice-history-row${solved ? ' solved' : ''}`}
                    onClick={() => pickHistory(entry)}
                  >
                    <span className="name">
                      {title
                        ? isolateLatinParentheticals(localize(title.title, locale))
                        : entry.templateId}
                    </span>
                    <span className="id">seed {entry.seed}</span>
                    {solved && <span className="chip ok">{t('solvedLabel', locale)}</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button type="button" onClick={onClose}>
            {t('close', locale)}
          </button>
          <button
            type="button"
            className="primary"
            disabled={busy}
            onClick={() => void start()}
          >
            {busy ? t('practiceLoading', locale) : t('practiceStart', locale)}
          </button>
        </div>
      </div>
    </div>
  );
}
