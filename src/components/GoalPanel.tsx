/**
 * Goal panel — expected result preview and win status.
 * Fluently localized in Persian (fa), English (en), and German (de).
 */

import type { WinCheck, WinCondition } from '../engine/types';
import type { Level } from '../levels/types';
import { type Locale, t } from '../i18n';
import { DEFAULT_LOCALE } from '../defaultLocale';
import { isolateLatinParentheticals } from '../bidi';
import { ResultGrid } from './ResultGrid';

interface GoalPanelProps {
  level: Level | null;
  win: WinCheck | null;
  visible: boolean;
  /** Whether the latest run still matches the goal (false after a later bad query). */
  currentMatch: boolean;
  cellMatches?: boolean[][] | undefined;
  locale?: Locale;
}

function goalPreview(condition: WinCondition) {
  if (condition.type === 'result') {
    return {
      columns: condition.columns,
      rows: condition.rows,
      changes: 0,
    };
  }
  if (condition.type === 'table') {
    return {
      columns: condition.columns,
      rows: condition.rows,
      changes: 0,
    };
  }
  if (condition.type === 'predict') {
    // Never reveal the answer count — the whole point is predicting it.
    return {
      columns: ['rows'],
      rows: [['?']],
      changes: 0,
    };
  }
  return {
    columns: ['tables'],
    rows: condition.tables.map((name) => [name]),
    changes: 0,
  };
}

/**
 * Right rail showing the target result and match diagnostics.
 * The panel always reflects the *current* run: "solved" only shows when the
 * latest query actually matches, while the Levels list keeps the permanent
 * cleared record.
 */
export function GoalPanel({
  level,
  win,
  visible,
  currentMatch,
  cellMatches,
  locale = DEFAULT_LOCALE,
}: GoalPanelProps) {
  if (!visible || !level) {
    return (
      <aside className="panel goal-panel">
        <div className="panel-header">
          <span>{t('goal', locale)}</span>
          <span>{t('hiddenGoal', locale)}</span>
        </div>
        {level === null ? (
          <div className="empty-state sandbox-empty">
            <p className="sandbox-lead">{t('sandboxGoalMsg', locale)}</p>
            <p className="sandbox-guide-title">{t('sandboxGuideTitle', locale)}</p>
            <ul className="sandbox-guide">
              <li>{t('sandboxAreaEditor', locale)}</li>
              <li>{isolateLatinParentheticals(t('sandboxAreaPipeline', locale))}</li>
              <li>{t('sandboxAreaResult', locale)}</li>
              <li>{t('sandboxAreaSchema', locale)}</li>
            </ul>
          </div>
        ) : (
          <div className="empty-state">{t('goalHiddenMsg', locale)}</div>
        )}
      </aside>
    );
  }

  const preview = goalPreview(level.goal);
  const goalTypeLabel =
    level.goal.type === 'result'
      ? t('goalTypeResult', locale)
      : level.goal.type === 'table'
      ? t('goalTypeTable', locale)
      : level.goal.type === 'predict'
      ? t('goalTypePredict', locale)
      : t('goalTypeSchema', locale);

  const isMatch = currentMatch && win?.solved;

  return (
    <aside className={`panel goal-panel${isMatch ? ' solved' : ''}`}>
      <div className="panel-header">
        <span>{t('goal', locale)}</span>
        <span>{goalTypeLabel}</span>
      </div>
      <div className="goal-body">
        <div
          className={`goal-status ${isMatch ? 'solved' : win ? 'fail' : ''}`}
        >
          {isMatch
            ? t('solvedTitle', locale)
            : win
              ? win.reason
              : t('matchGoalMsg', locale)}
        </div>
        {level.goal.type === 'predict' ? (
          <div className="empty-state">{t('predictGoalMsg', locale)}</div>
        ) : (
          <ResultGrid result={preview} cellMatches={cellMatches} />
        )}
      </div>
    </aside>
  );
}
