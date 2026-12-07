/**
 * Query pipeline strip — clause stages that light up while a statement runs.
 *
 * The pure stage-detection logic lives in ./pipelineStages (kept React-free so
 * it is unit-testable); this component only renders the bar.
 */

import { type Locale, t } from '../i18n';
import type { PipeStage } from './pipelineStages';
import { isolateLatinParentheticals } from '../bidi';

const STAGES: { id: PipeStage; label: string }[] = [
  { id: 'with', label: 'WITH' },
  { id: 'from', label: 'FROM' },
  { id: 'join', label: 'JOIN' },
  { id: 'where', label: 'WHERE' },
  { id: 'group', label: 'GROUP' },
  { id: 'having', label: 'HAVING' },
  { id: 'select', label: 'SELECT' },
  { id: 'distinct', label: 'DISTINCT' },
  { id: 'order', label: 'ORDER' },
  { id: 'limit', label: 'LIMIT / TOP' },
  { id: 'setops', label: 'UNION/…' },
];

interface PipelineBarProps {
  active: Set<PipeStage>;
  highlightIndex?: number | null;
  solved?: boolean;
  locale?: Locale;
}

/**
 * Horizontal clause pipeline (the commit-tree analog for SQL).
 */
export function PipelineBar({
  active,
  highlightIndex,
  solved,
  locale = 'fa',
}: PipelineBarProps) {
  // Precompute lit stages
  const litStages = STAGES.map((stage, i) => {
    return highlightIndex != null
      ? active.has(stage.id) && countActiveBefore(active, i) <= highlightIndex
      : active.has(stage.id);
  });

  const stageTooltips: Record<PipeStage, string> = {
    with: t('stageWith', locale),
    from: t('stageFrom', locale),
    join: t('stageJoin', locale),
    where: t('stageWhere', locale),
    group: t('stageGroup', locale),
    having: t('stageHaving', locale),
    select: t('stageSelect', locale),
    distinct: t('stageDistinct', locale),
    order: t('stageOrder', locale),
    limit: t('stageLimit', locale),
    setops: t('stageSetops', locale),
  };

  return (
    <div className="pipeline-section" aria-label="Query pipeline">
      <div className="pipeline-header" title={t('pipelineOrderNote', locale)}>
        <span className="pipeline-title">{isolateLatinParentheticals(t('executionOrderTitle', locale))}</span>
      </div>
      <div className="pipeline">
        {STAGES.map((stage, i) => {
          const isActive = active.has(stage.id);
          const isLit = litStages[i];
          const cls = [
            'pipe-stage',
            isLit ? 'active' : '',
            solved && isActive ? 'matched' : '',
          ]
            .filter(Boolean)
            .join(' ');

          // An arrow before stage i (i > 0) connects stage i - 1 to stage i.
          const isArrowLit =
            i > 0 &&
            litStages[i - 1] &&
            litStages.slice(i).some(Boolean);

          return (
            <span key={stage.id} style={{ display: 'contents' }}>
              {i > 0 && (
                <span className={`pipe-arrow ${isArrowLit ? 'active' : ''}`}>
                  →
                </span>
              )}
              <span className={cls} title={stageTooltips[stage.id]}>
                {stage.label}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

function countActiveBefore(active: Set<PipeStage>, index: number): number {
  let n = 0;
  for (let i = 0; i < index; i += 1) {
    if (active.has(STAGES[i].id)) n += 1;
  }
  return n;
}
