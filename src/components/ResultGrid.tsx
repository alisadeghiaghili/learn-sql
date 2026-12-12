/**
 * Result grid with optional goal cell highlighting.
 *
 * Sandbox multi-statement runs pass `statementResults` (one entry per
 * successful statement, #77); each is shown as a labelled panel so no
 * statement is silently hidden. Level mode keeps the single-result display.
 */

import type { QueryResult } from '../engine/types';
import { explainSqlError } from '../engine/sqlErrors';
import { type Locale, t } from '../i18n';
import { DEFAULT_LOCALE } from '../defaultLocale';

interface ResultGridProps {
  result: QueryResult | null;
  /** Per-statement results for sandbox multi-statement runs (#77). */
  statementResults?: QueryResult[] | null;
  cellMatches?: boolean[][] | undefined;
  error?: string | null;
  /** Extra context shown below an error (e.g. which statements succeeded). */
  errorDetail?: string | null;
  locale?: Locale;
}

function formatCell(value: unknown): string {
  if (value === null || value === undefined) return 'NULL';
  return String(value);
}

/** The rows table, shared by the single-result view and the statement panels. */
function DataTable({
  result,
  cellMatches,
}: {
  result: QueryResult;
  cellMatches?: boolean[][];
}) {
  return (
    <div className="grid-scroll" dir="ltr">
      <table className="data-grid">
        <thead>
          <tr>
            <th>#</th>
            {result.columns.map((col, i) => (
              <th key={`${col}-${i}`}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.rows.map((row, r) => {
            const rowMatch =
              cellMatches?.[r] != null && cellMatches[r].every(Boolean);
            return (
              <tr key={r} className={rowMatch ? 'row-match' : undefined}>
                <td className="null">{r + 1}</td>
                {row.map((cell, c) => {
                  const isNull = cell === null || cell === undefined;
                  let cls = isNull ? 'null' : '';
                  const matchFlag = cellMatches?.[r]?.[c];
                  if (matchFlag === true) cls = 'match';
                  if (matchFlag === false) cls = 'miss';
                  return (
                    <td key={c} className={cls}>
                      {formatCell(cell)}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** One labelled panel per successful statement (#77). */
function StatementPanel({
  result,
  index,
  locale,
}: {
  result: QueryResult;
  index: number;
  locale: Locale;
}) {
  const hasCols = result.columns.length > 0;
  return (
    <div className="statement-panel">
      <div className="result-status">
        <span className="stmt-label">
          {t('statementLabel', locale).replace('{n}', String(index + 1))}
        </span>
        <span className="ok">{result.message ?? 'OK'}</span>
        <span>
          {hasCols
            ? `${result.columns.length} ${t('colsLabel', locale)}`
            : t('noResultSet', locale)}
        </span>
      </div>
      {hasCols ? (
        <DataTable result={result} />
      ) : (
        <div className="empty-state">{t('stmtCompleted', locale)}</div>
      )}
    </div>
  );
}

/**
 * Tabular display of a query result.
 */
export function ResultGrid({
  result,
  statementResults,
  cellMatches,
  error,
  errorDetail,
  locale = DEFAULT_LOCALE,
}: ResultGridProps) {
  const panels =
    statementResults && statementResults.length > 0 ? (
      statementResults.map((r, i) => (
        <StatementPanel key={i} result={r} index={i} locale={locale} />
      ))
    ) : null;

  if (error) {
    const friendly = explainSqlError(error, locale);
    return (
      <div className="result-wrap">
        {/* Successful statements of a failed multi-statement script stay
            visible (#77): the error belongs to the next one. */}
        {panels}
        <div className="result-status">
          <span className="err">{friendly ? friendly.title : error}</span>
        </div>
        {friendly?.hint && <div className="err-hint">{friendly.hint}</div>}
        {friendly && <div className="err-raw" dir="ltr">{error}</div>}
        {errorDetail && <div className="err-detail">{errorDetail}</div>}
        <div className="empty-state">{t('fixStatement', locale)}</div>
      </div>
    );
  }

  if (panels) {
    return <div className="result-wrap">{panels}</div>;
  }

  if (!result) {
    return (
      <div className="result-wrap">
        <div className="result-status">
          <span>ready</span>
        </div>
        <div
          className="empty-state"
          dangerouslySetInnerHTML={{ __html: t('runQueryPrompt', locale) }}
        />
      </div>
    );
  }

  const hasCols = result.columns.length > 0;

  return (
    <div className="result-wrap">
      <div className="result-status">
        <span className="ok">{result.message ?? 'OK'}</span>
        <span>
          {hasCols
            ? `${result.columns.length} ${t('colsLabel', locale)}`
            : t('noResultSet', locale)}
        </span>
      </div>
      {!hasCols && (
        <div className="empty-state">
          {t('stmtCompleted', locale)}
        </div>
      )}
      {hasCols && <DataTable result={result} cellMatches={cellMatches} />}
    </div>
  );
}