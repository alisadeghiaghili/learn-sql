/**
 * sql.js (SQLite/WASM) wrapper for LearnSQL.
 *
 * Loads sql-wasm.wasm from the Vite asset URL in the browser and from
 * node_modules on disk under Node (unit tests).
 *
 * The runner (`run`) executes a script statement by statement, reporting how
 * many statements succeeded before a failure so the UI can tell the learner
 * exactly what was applied (a failed multi-statement script still applies the
 * earlier statements — the platform never silently rolls those back).
 */

import initSqlJs, { type Database, type SqlJsStatic, type Statement } from 'sql.js';
import type { QueryResult, RunReport, TableInfo } from './types';
import { SqlError } from './types';

let sqlPromise: Promise<SqlJsStatic> | null = null;

function isNode(): boolean {
  return typeof process !== 'undefined' && !!process.versions?.node;
}

async function loadSqlJs(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    if (isNode()) {
      const path = await import(/* @vite-ignore */ 'node:path');
      const { createRequire } = await import(/* @vite-ignore */ 'node:module');
      const req = createRequire(import.meta.url);
      // require.resolve('sql.js') already points at .../dist/sql-wasm.js
      const distDir = path.dirname(req.resolve('sql.js'));
      sqlPromise = initSqlJs({
        locateFile: (file: string) => path.join(distDir, file),
      });
    } else {
      const wasmUrl = (await import('sql.js/dist/sql-wasm.wasm?url')).default;
      sqlPromise = initSqlJs({
        locateFile: () => wasmUrl,
      });
    }
  }
  sqlJsStatic = await sqlPromise;
  return sqlJsStatic;
}

/**
 * Split a script into statements at top-level semicolons only: a `;` inside a
 * string literal, a `--` line comment, or a `/* ... *\/` block comment is
 * data, not a separator. (Backtick identifiers too, for completeness.)
 *
 * Trigger bodies are kept whole: inside `CREATE TRIGGER ... BEGIN ... END`
 * the `;` separators belong to the body, not to the statement splitter, and
 * the statement closes at the `;` after the body's final `END`. A standalone
 * `BEGIN` (empty buffer so far) is a transaction start and splits as usual;
 * `END IF` inside an IF block does not close the body.
 */
export function splitStatements(sql: string): string[] {
  const out: string[] = [];
  let buf = '';
  let i = 0;
  const n = sql.length;
  let inLine = false;
  let inBlock = false;
  let quote: '' | "'" | '"' | '`' = '';
  let inTriggerBody = false;
  let triggerBodyEnded = false;

  const push = () => {
    const s = buf.trim();
    if (s) out.push(s);
    buf = '';
  };

  while (i < n) {
    const c = sql[i];
    const c2 = i + 1 < n ? sql[i + 1] : '';

    if (inLine) {
      buf += c;
      if (c === '\n') inLine = false;
      i++;
      continue;
    }
    if (inBlock) {
      buf += c;
      if (c === '*' && c2 === '/') {
        buf += '/';
        i += 2;
        inBlock = false;
        continue;
      }
      i++;
      continue;
    }
    if (quote) {
      // Inside a quoted literal: a doubled quote is an escape, a single one
      // ends the literal. A `;` in here is data, never a separator.
      buf += c;
      if (c === quote && c2 === quote) {
        buf += quote;
        i += 2;
        continue;
      }
      if (c === quote) quote = '';
      i++;
      continue;
    }
    // Plain code.
    if (c === '-' && c2 === '-' && (i === 0 || /\s/.test(sql[i - 1]))) {
      // Line comment, only after whitespace / at start (not `balance - 100`).
      inLine = true;
      buf += c;
      i++;
      continue;
    }
    if (c === '/' && c2 === '*') {
      inBlock = true;
      buf += c;
      i++;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') {
      quote = c;
      buf += c;
      i++;
      continue;
    }
    // Keyword tracking for trigger bodies (word boundary required).
    if (/[A-Za-z]/.test(c) && (i === 0 || !/[\w$]/.test(sql[i - 1]))) {
      const word = (/^[A-Za-z]+/.exec(sql.slice(i, i + 12))?.[0] ?? '').toLowerCase();
      if (
        word === 'begin' &&
        !inTriggerBody &&
        /create\s+(?:temp\s+|temporary\s+)?trigger\b/i.test(buf)
      ) {
        // The `BEGIN` that opens a trigger body: everything from here until
        // the body's `END` is one statement.
        inTriggerBody = true;
      } else if (word === 'end' && inTriggerBody && !triggerBodyEnded) {
        // `END IF` closes an IF block, not the trigger body; a bare `END`
        // does.
        if (!/^\s*if\b/i.test(sql.slice(i + 3, i + 8))) {
          triggerBodyEnded = true;
        }
      }
    }
    if (c === ';') {
      if (inTriggerBody && !triggerBodyEnded) {
        // Body separator: data, not a split point.
        buf += c;
        i++;
        continue;
      }
      if (triggerBodyEnded) {
        // The `;` after the body's `END` closes the CREATE TRIGGER statement.
        buf += c;
        push();
        inTriggerBody = false;
        triggerBodyEnded = false;
        i++;
        continue;
      }
      push();
      i++;
      continue;
    }
    buf += c;
    i++;
  }
  push();
  return out;
}

function describeStatement(stmt: string): string {
  const m = /^\s*(SELECT|INSERT|UPDATE|DELETE|CREATE|DROP|ALTER|BEGIN|COMMIT|ROLLBACK|EXPLAIN|PRAGMA|WITH|REPLACE|VACUUM|ATTACH|DETACH)\b/i.exec(stmt);
  return (m ? m[1].toUpperCase() : 'SQL').toLowerCase();
}

/**
 * Live in-browser SQLite database.
 */
export class LearnSqlDb {
  private db: Database;

  constructor(db: Database) {
    this.db = db;
  }

  /**
   * Execute one or more SQL statements, one at a time.
   *
   * @param sql - SQL text; multiple statements separated by semicolons.
   * @returns Report with the last result set (or empty for pure DML), how many
   *   statements ran, and how many succeeded before a failure.
   * @throws {SqlError} On the first failing statement, carrying `failedAt`.
   */
  run(sql: string): RunReport {
    const trimmed = sql.trim();
    if (!trimmed) {
      throw new SqlError('Empty statement', { failedAt: 0 });
    }

    const statements = splitStatements(trimmed);
    if (statements.length === 0) {
      throw new SqlError('Empty statement', { failedAt: 0 });
    }

    const first: QueryResult = { columns: [], rows: [], changes: 0, message: 'OK' };
    let last: QueryResult = first;
    const results: QueryResult[] = [];
    let succeeded = 0;
    try {
      for (let idx = 0; idx < statements.length; idx += 1) {
        const stmt = statements[idx];
        const res = this.db.exec(stmt);
        succeeded = idx + 1;
        const changed = this.db.getRowsModified();
        const out: QueryResult = { columns: [], rows: [], changes: changed, message: 'OK' };
        if (res.length > 0) {
          const r = res[res.length - 1];
          out.columns = r.columns;
          out.rows = r.values;
          out.message = `${r.values.length} row${r.values.length === 1 ? '' : 's'}`;
        } else {
          const kind = describeStatement(stmt);
          if (kind === 'insert' || kind === 'update' || kind === 'delete') {
            out.message = `${changed} row${changed === 1 ? '' : 's'} affected`;
          } else {
            out.message = 'OK';
          }
        }
        results.push(out);
        last = out;
      }
      return { result: last, results, executed: succeeded, succeeded };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new SqlError(msg, {
        failedAt: succeeded + 1,
        succeeded,
        executed: statements.length,
        results,
      });
    }
  }

  /**
   * Compile-only syntax check (#61): prepares every statement without
   * executing it, so clause-order and syntax errors surface before Run —
   * against the same engine that will run the query, so no false alarms.
   *
   * @returns The first error message, or null when everything compiles.
   *   "Incomplete input" counts as OK: a half-typed query is not an error.
   */
  validate(sql: string): string | null {
    const trimmed = sql.trim();
    if (!trimmed) return null;
    for (const stmt of splitStatements(trimmed)) {
      let prepared: Statement | undefined;
      try {
        prepared = this.db.prepare(stmt);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return /incomplete input/i.test(msg) ? null : msg;
      } finally {
        prepared?.free();
      }
    }
    return null;
  }

  /**
   * Execute a script that must not return a result set (DDL / seed data).
   *
   * @param sql - Multi-statement SQL script.
   * @throws {SqlError} On failure.
   */
  execScript(sql: string): void {
    try {
      this.db.exec(sql);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new SqlError(msg);
    }
  }

  /** Dump a single table as a result set. */
  dumpTable(table: string): QueryResult {
    const safe = table.replace(/"/g, '""');
    return this.run('SELECT * FROM "' + safe + '"').result;
  }

  /** List user tables and views with columns and (for tables) row counts + indexes. */
  listTables(): TableInfo[] {
    const master = this.run(
      "SELECT type, name FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY CASE type WHEN 'table' THEN 0 ELSE 1 END, name",
    ).result;

    const tables: TableInfo[] = [];
    const views: TableInfo[] = [];
    for (const [type, nameRaw] of master.rows) {
      const name = String(nameRaw);
      const safe = name.replace(/"/g, '""');
      const info = this.run('PRAGMA table_info("' + safe + '")').result;
      const columns = info.rows.map((r) => ({
        name: String(r[1]),
        type: String(r[2] || ''),
        pk: Number(r[5]) > 0,
        notnull: Number(r[3]) > 0,
        dflt: r[4] == null ? undefined : String(r[4]),
      }));
      if (type === 'view') {
        views.push({ name, kind: 'view', columns, rowCount: 0 });
      } else {
        const count = this.run('SELECT COUNT(*) FROM "' + safe + '"').result;
        const indexes = this.indexesOf(safe);
        tables.push({
          name,
          kind: 'table',
          columns,
          rowCount: Number(count.rows[0]?.[0] ?? 0),
          indexes,
        });
      }
    }
    return tables;
  }

  /** Indexes on one table (auto-indexes from UNIQUE constraints are hidden). */
  private indexesOf(tableSafe: string): { name: string; unique: boolean; columns: string[] }[] {
    const list = this.run('PRAGMA index_list("' + tableSafe + '")').result;
    const out: { name: string; unique: boolean; columns: string[] }[] = [];
    for (const row of list.rows) {
      const name = String(row[1]);
      if (name.startsWith('sqlite_autoindex_')) continue;
      const info = this.run('PRAGMA index_info("' + name.replace(/"/g, '""') + '")').result;
      out.push({
        name,
        unique: Number(row[2]) > 0,
        columns: info.rows.map((r) => String(r[2])),
      });
    }
    return out;
  }

  /** Views as lightweight TableInfo entries (no row count — they store no data). */
  listViews(): TableInfo[] {
    const res = this.run(
      "SELECT name FROM sqlite_master WHERE type = 'view' AND name NOT LIKE 'sqlite_%' ORDER BY name",
    ).result;
    return res.rows.map((row) => {
      const name = String(row[0]);
      const safe = name.replace(/"/g, '""');
      const info = this.run('PRAGMA table_info("' + safe + '")').result;
      return {
        name,
        kind: 'view',
        columns: info.rows.map((r) => ({
          name: String(r[1]),
          type: String(r[2] || ''),
          pk: Number(r[5]) > 0,
          notnull: Number(r[3]) > 0,
          dflt: r[4] == null ? undefined : String(r[4]),
        })),
        rowCount: 0,
      };
    });
  }

  /** Whether a table exists. */
  hasTable(name: string): boolean {
    const safe = name.replace(/'/g, "''");
    const check = this.run(
      "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = '" + safe + "'",
    ).result;
    return check.rows.length > 0;
  }

  /** Whether a view exists. */
  hasView(name: string): boolean {
    const safe = name.replace(/'/g, "''");
    const check = this.run(
      "SELECT 1 FROM sqlite_master WHERE type = 'view' AND name = '" + safe + "'",
    ).result;
    return check.rows.length > 0;
  }

  /** Whether an index exists. */
  hasIndex(name: string): boolean {
    const safe = name.replace(/'/g, "''");
    const check = this.run(
      "SELECT 1 FROM sqlite_master WHERE type = 'index' AND name = '" + safe + "'",
    ).result;
    return check.rows.length > 0;
  }

  /**
   * True when a transaction is left open after the last run. sql.js does not
   * expose the autocommit flag, so probe it: issuing BEGIN inside an open
   * transaction fails with "cannot start a transaction within a transaction".
   */
  isInTransaction(): boolean {
    try {
      this.db.exec('BEGIN;');
      this.db.exec('ROLLBACK;');
      return false;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return /cannot start a transaction within a transaction/i.test(msg);
    }
  }

  /** Raw exported SQL bytes (for snapshots / undo). */
  export(): Uint8Array {
    return this.db.export();
  }

  /** Close the underlying database. */
  close(): void {
    this.db.close();
  }
}

/**
 * Create a database from schema and optional seed data.
 *
 * @param schema - CREATE TABLE / index statements.
 * @param seed - INSERT statements (optional).
 * @returns Ready-to-use database.
 */
export async function createDatabase(
  schema = '',
  seed = '',
): Promise<LearnSqlDb> {
  const SQL = await loadSqlJs();
  const db = new SQL.Database();
  const engine = new LearnSqlDb(db);
  if (schema.trim()) engine.execScript(schema);
  if (seed.trim()) engine.execScript(seed);
  return engine;
}

/** Cached SqlJsStatic so restoreDatabase can build a DB synchronously. */
let sqlJsStatic: SqlJsStatic | null = null;

/** Restore a database from raw exported SQL bytes (used by Undo). */
export function restoreDatabase(bytes: Uint8Array): LearnSqlDb {
  if (!sqlJsStatic) throw new Error('sql.js not loaded');
  return new LearnSqlDb(new sqlJsStatic.Database(bytes));
}
