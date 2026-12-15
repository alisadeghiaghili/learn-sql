/**
 * Dialect picker (roadmap R16): the learner chooses the SQL dialect they
 * want to write in; the app verifies the query and the win check compares
 * the result. The copy deliberately says nothing about how execution
 * works. Reuses the practice modal's visual language (no new chrome beyond
 * the panel itself).
 */

import { DIALECTS, type Dialect } from '../engine/dialects';
import { type Locale, t } from '../i18n';
import { DEFAULT_LOCALE } from '../defaultLocale';

interface DialectModalProps {
  open: boolean;
  current: Dialect;
  onClose: () => void;
  onSelect: (dialect: Dialect) => void;
  locale?: Locale;
}

/** i18n key of each dialect's one-line "why this database matters" note. */
const DIALECT_WHY_KEY: Record<Dialect, string> = {
  sqlite: 'dialectWhySqlite',
  postgres: 'dialectWhyPostgres',
  mysql: 'dialectWhyMysql',
  sqlserver: 'dialectWhySqlserver',
  oracle: 'dialectWhyOracle',
};

export function DialectModal({
  open,
  current,
  onClose,
  onSelect,
  locale = DEFAULT_LOCALE,
}: DialectModalProps) {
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
        className="modal levels-modal practice-modal"
        role="dialog"
        aria-label={t('dialectTitle', locale)}
        style={{ direction: isRtl ? 'rtl' : 'ltr' }}
      >
        <div className="modal-header">
          <h2>{t('dialectTitle', locale)}</h2>
          <button type="button" onClick={onClose}>
            {t('close', locale)}
          </button>
        </div>
        <div className="modal-body">
          <p className="pick-challenge-p">{t('dialectIntro', locale)}</p>
          <div className="practice-section-title">{t('dialectTitle', locale)}</div>
          <div className="practice-templates" role="radiogroup" aria-label={t('dialectTitle', locale)}>
            {DIALECTS.map((d) => (
              <button
                key={d.id}
                type="button"
                role="radio"
                aria-checked={current === d.id}
                className={`practice-template dialect-row${current === d.id ? ' on' : ''}`}
                onClick={() => onSelect(d.id)}
              >
                <span className="name">{d.label}</span>
                <span className="dialect-why">{t(DIALECT_WHY_KEY[d.id], locale)}</span>
              </button>
            ))}
          </div>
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
