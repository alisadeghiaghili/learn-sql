/**
 * Schema rail — tables, columns, row counts, plus views and indexes.
 * Fluently localized in Persian (fa), English (en), and German (de).
 */

import type { TableInfo } from '../engine/types';
import { type Locale, t } from '../i18n';
import { DEFAULT_LOCALE } from '../defaultLocale';
import { isolateLatinParentheticals } from '../bidi';

interface SchemaPanelProps {
  tables: TableInfo[];
  views?: TableInfo[];
  onInsertTableName?: (name: string) => void;
  onInsertColumnName?: (name: string) => void;
  locale?: Locale;
}

/**
 * Left rail showing the live schema of the SQLite database: tables with
 * column constraints (PK / NOT NULL / DEFAULT), views, and indexes.
 */
export function SchemaPanel({
  tables,
  views = [],
  onInsertTableName,
  onInsertColumnName,
  locale = DEFAULT_LOCALE,
}: SchemaPanelProps) {
  const insertTitle = t('insertTableHint', locale);
  const hasExtra = views.length > 0 || tables.some((t) => (t.indexes?.length ?? 0) > 0);

  return (
    <aside className="panel">
      <div className="panel-header">
        <span>{t('schemaTitle', locale)}</span>
        <span>
          {tables.length} {t('tablesCount', locale)}
        </span>
      </div>
      <div className="panel-body">
        {tables.length === 0 && views.length === 0 && (
          <div className="empty-state">{t('noTables', locale)}</div>
        )}
        {tables.map((table) => (
          <div key={table.name} className="table-card">
            <h3>
              <button
                type="button"
                className="ghost schema-insert-btn"
                onClick={() => onInsertTableName?.(table.name)}
                title={insertTitle}
              >
                {table.name}
              </button>
              <em>{table.rowCount} {t('rowsLabel', locale)}</em>
            </h3>
            {table.columns.map((col) => (
              <div key={col.name} className="col-row">
                <button
                  type="button"
                  className="ghost schema-col-btn"
                  onClick={() =>
                    onInsertColumnName
                      ? onInsertColumnName(col.name)
                      : onInsertTableName?.(col.name)
                  }
                  title={insertTitle}
                >
                  {col.pk && <span className="pk">PK </span>}
                  {col.dflt != null && (
                    <span className="dflt" title={t('defaultHint', locale)}>
                      = {col.dflt}{' '}
                    </span>
                  )}
                  {col.name}
                </button>
                <span className="col-type-group">
                  {col.notnull && <span className="nn-pill">NOT NULL</span>}
                  <span className="type">{col.type || 'ANY'}</span>
                </span>
              </div>
            ))}
            {table.indexes && table.indexes.length > 0 && (
              <div className="idx-list">
                {table.indexes.map((idx) => (
                  <div key={idx.name} className="idx-row" dir="ltr">
                    <span className="idx-name">
                      ⧖ {idx.name}
                      {idx.unique ? ' *' : ''}
                    </span>
                    <span className="idx-cols">({idx.columns.join(', ')})</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {hasExtra && views.length > 0 && (
          <>
            <div className="schema-group">{isolateLatinParentheticals(t('viewsGroup', locale))}</div>
            {views.map((view) => (
              <div key={view.name} className="table-card view-card">
                <h3>
                  <button
                    type="button"
                    className="ghost schema-insert-btn"
                    onClick={() => onInsertTableName?.(view.name)}
                    title={insertTitle}
                  >
                    {view.name}
                  </button>
                  <em>{t('viewTag', locale)}</em>
                </h3>
                {view.columns.map((col) => (
                  <div key={col.name} className="col-row">
                    <button
                      type="button"
                      className="ghost schema-col-btn"
                      onClick={() =>
                        onInsertColumnName
                          ? onInsertColumnName(col.name)
                          : onInsertTableName?.(col.name)
                      }
                      title={insertTitle}
                    >
                      {col.name}
                    </button>
                    <span className="type">{col.type || 'ANY'}</span>
                  </div>
                ))}
              </div>
            ))}
          </>
        )}
      </div>
    </aside>
  );
}
