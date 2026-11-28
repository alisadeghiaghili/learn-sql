/**
 * Schema rail — tables, columns, row counts.
 * Fluently localized in Persian (fa), English (en), and German (de).
 */

import type { TableInfo } from '../engine/types';
import { type Locale, t } from '../i18n';

interface SchemaPanelProps {
  tables: TableInfo[];
  onInsertTableName?: (name: string) => void;
  onInsertColumnName?: (name: string) => void;
  locale?: Locale;
}

/**
 * Left rail showing live schema of the SQLite database.
 */
export function SchemaPanel({
  tables,
  onInsertTableName,
  onInsertColumnName,
  locale = 'fa',
}: SchemaPanelProps) {
  const insertTitle = t('insertTableHint', locale);

  return (
    <aside className="panel">
      <div className="panel-header">
        <span>{t('schemaTitle', locale)}</span>
        <span>{tables.length} {t('tablesCount', locale)}</span>
      </div>
      <div className="panel-body">
        {tables.length === 0 && (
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
                  {col.name}
                </button>
                <span className="type">{col.type || 'ANY'}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </aside>
  );
}
