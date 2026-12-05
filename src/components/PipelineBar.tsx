/**
 * Query pipeline strip — clause stages that light up while a statement runs.
 *
 * Stages are detected from the learner's *actual* SQL only: comments and
 * string literals are stripped before matching, so a hint comment or a value
 * like 'WHERE' can never light a stage the query does not use. A failed run
 * is cleared by the caller (an unparsable script has no execution order).
 *
 * This is a *logical* execution-order model (FROM → JOIN → WHERE → GROUP BY →
 * HAVING → SELECT → DISTINCT → ORDER BY → LIMIT), shown as an animation; it
 * is not derived from the real execution plan.
 */

import { type Locale, t } from '../i18n';

export type PipeStage =
  | 'with'
  | 'from'
  | 'join'
  | 'where'
  | 'group'
  | 'having'
  | 'select'
  | 'distinct'
  | 'order'
  | 'limit'
  | 'setops';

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
  { id: 'limit', label: 'LIMIT' },
  { id: 'setops', label: 'UNION/…' },
];

/**
 * Remove comments and string literals so stage detection only sees the SQL
 * the learner actually wrote. `--` and `/* … *\/` comments become a space;
 * quoted values are blanked but their quotes are kept so detection of
 * `BETWEEN 'a' AND 'b'` still sees the AND correctly (we only look for the
 * clause keywords above, so blanked strings are safe).
 */
export function stripCommentsAndStrings(sql: string): string {
  let out = '';
  let i = 0;
  const n = sql.length;
  let mode: 'code' | 'line' | 'block' | 'quote' = 'code';
  let quote = '';
  while (i < n) {
    const c = sql[i];
    const c2 = i + 1 < n ? sql[i + 1] : '';
    if (mode === 'code') {
      if (c === '-' && c2 === '-') {
        mode = 'line';
        i += 2;
        continue;
      }
      if (c === '/' && c2 === '*') {
        mode = 'block';
        i += 2;
        continue;
      }
      // A quoted literal is blanked entirely so its words (e.g. 'WHERE')
      // can never light a stage.
      if (c === "'" || c === '"') {
        mode = 'quote';
        quote = c;
        i++;
        continue;
      }
      out += c;
      i++;
      continue;
    }
    if (mode === 'line') {
      if (c === '\n') {
        out += '\n';
        mode = 'code';
      }
      i++;
      continue;
    }
    if (mode === 'block') {
      if (c === '*' && c2 === '/') {
        out += ' ';
        i += 2;
        mode = 'code';
        continue;
      }
      i++;
      continue;
    }
    // quote mode: drop the text, keep the boundaries (a doubled quote escapes).
    if (c === quote && c2 === quote) {
      i += 2;
      continue;
    }
    if (c === quote) {
      mode = 'code';
      i++;
      continue;
    }
    i++;
  }
  return out;
}

/**
 * Detect which pipeline stages a SQL string uses (comments/strings ignored).
 *
 * @param sql - Statement text (full editor content is fine).
 * @returns Set of active stage ids.
 */
export function detectStages(sql: string): Set<PipeStage> {
  const s = stripCommentsAndStrings(sql).toLowerCase();
  const active = new Set<PipeStage>();
  if (/\bwith\s+recursive\b/.test(s) || /\bwith\s+[\w"]+\s+as\s*\(/.test(s)) active.add('with');
  if (/\bfrom\b/.test(s)) active.add('from');
  if (/\bjoin\b/.test(s)) active.add('join');
  if (/\bwhere\b/.test(s)) active.add('where');
  if (/\bgroup\s+by\b/.test(s)) active.add('group');
  if (/\bhaving\b/.test(s)) active.add('having');
  if (/\bselect\b/.test(s)) active.add('select');
  if (/\bselect\s+distinct\b/.test(s)) active.add('distinct');
  if (/\border\s+by\b/.test(s)) active.add('order');
  if (/\blimit\b/.test(s)) active.add('limit');
  if (/\b(union|intersect|except)\b/.test(s)) active.add('setops');
  return active;
}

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
      <div className="pipeline-header">
        <span className="pipeline-title">{t('executionOrderTitle', locale)}</span>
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
