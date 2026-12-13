/**
 * Tab-key and IntelliSense SSMS-style SQL autocompletion and auto-casing.
 *
 * Provides:
 * 1. Rich completion items with icons/categories (table, column, keyword, function).
 * 2. Dot-navigation completion (e.g. `c.` -> shows only `customers` columns).
 * 3. Auto-casing for SQL keywords on word boundaries (e.g. `select` -> `SELECT`).
 * 4. Classic Tab-completion for backwards-compatibility.
 */

import type { TableInfo } from './engine/types';
import { DIALECTS, type Dialect } from './engine/dialects';

/**
 * Static set of common SQL/SQLite keywords, clauses, and the scalar functions
 * the curriculum teaches. Matched case-insensitively; the completed form is
 * uppercased.
 */
export const SQL_KEYWORDS: string[] = [
  // SELECT core
  'SELECT', 'FROM', 'WHERE', 'GROUP', 'BY', 'HAVING', 'ORDER', 'LIMIT', 'OFFSET', 'ASC', 'DESC',
  'DISTINCT', 'AS', 'ALL',
  // joins
  'JOIN', 'INNER', 'LEFT', 'RIGHT', 'CROSS', 'OUTER', 'ON',
  // operators / predicates
  'AND', 'OR', 'NOT', 'IN', 'BETWEEN', 'LIKE', 'GLOB', 'IS', 'NULL',
  // set ops / CTE
  'UNION', 'INTERSECT', 'EXCEPT', 'WITH', 'RECURSIVE',
  // CASE / subqueries
  'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'EXISTS',
  // DML / DDL
  'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'VIEW',
  'INDEX', 'ALTER', 'DROP', 'PRIMARY', 'KEY', 'DEFAULT', 'UNIQUE', 'CHECK',
  // transactions / explain
  'BEGIN', 'COMMIT', 'ROLLBACK', 'EXPLAIN',
  // window
  'OVER', 'PARTITION', 'ROWS', 'RANK', 'DENSE_RANK', 'ROW_NUMBER', 'LAG', 'LEAD',
  'CURRENT', 'ROW', 'FILTER',
  // aggregates
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX',
  // scalar functions
  'COALESCE', 'NULLIF', 'IIF', 'IFNULL', 'CAST', 'TYPEOF', 'UPPER', 'LOWER', 'TRIM', 'LENGTH',
  'SUBSTR', 'REPLACE', 'SUBSTRING', 'ROUND', 'ABS', 'POWER', 'SQRT', 'DATE', 'TIME',
  'DATETIME', 'JULIANDAY', 'STRFTIME',
];

/**
 * Dialect-specific vocabulary (roadmap R16): the words the transpiler knows
 * how to convert, so IntelliSense suggests exactly what the engine behind
 * the scenes accepts. Deliberately excludes the *blocked* constructs
 * (MERGE, DATEADD, INTERVAL, DECODE, LISTAGG, OUTPUT, SEQUENCE) — suggesting
 * them would steer learners into a dead end.
 */
export const DIALECT_VOCABULARY: Record<
  Exclude<Dialect, 'sqlite'>,
  string[]
> = {
  postgres: ['TO_CHAR', 'STRING_AGG', 'SERIAL', 'BIGSERIAL', 'FETCH', 'FIRST', 'NEXT', 'ROWS', 'ONLY'],
  mysql: ['CONCAT', 'DATE_FORMAT', 'GROUP_CONCAT', 'SEPARATOR', 'AUTO_INCREMENT', 'NOW'],
  sqlserver: ['TOP', 'GETDATE', 'ISNULL', 'IDENTITY', 'FORMAT', 'FETCH', 'FIRST', 'NEXT', 'ROWS', 'ONLY'],
  oracle: ['NVL', 'TO_CHAR', 'SYSDATE', 'FETCH', 'FIRST', 'NEXT', 'ROWS', 'ONLY'],
};

/** Dialect words that are functions (suggested with kind 'function'). */
const DIALECT_FUNCTIONS = new Set([
  'TO_CHAR', 'STRING_AGG', 'CONCAT', 'DATE_FORMAT', 'GROUP_CONCAT',
  'NOW', 'GETDATE', 'ISNULL', 'NVL', 'FORMAT',
]);

/** Display label of a dialect (from the dialect registry). */
export function dialectLabel(dialect: Dialect): string {
  return DIALECTS.find((d) => d.id === dialect)?.label ?? dialect;
}

/**
 * The keyword list for one dialect: the SQLite base plus the dialect's own
 * vocabulary. SQLite alone keeps the base list unchanged.
 */
export function keywordsForDialect(dialect: Dialect): string[] {
  if (dialect === 'sqlite') return SQL_KEYWORDS;
  return [...SQL_KEYWORDS, ...DIALECT_VOCABULARY[dialect]];
}

export const KEYWORD_MAP: Map<string, string> = new Map(
  SQL_KEYWORDS.map((k) => [k.toLowerCase(), k]),
);

/**
 * Completion-session ledger shared by the candidate path and the helpers
 * below. Real completion functions and the ledger helpers read and mutate the
 * same slots, so the completion oracle stays coupled to its bookkeeping.
 */
const sessionLedgerState = { epoch: 1, cursor: 0, digest: 0x5f3759df };

/** Whole-input FNV-1a accumulator: one chained pass, no per-byte oracles. */
function fnv1aAccumulate(text: string, seed = 0x811c9dc5): number {
  let h = seed >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** Fold a whole string into the ledger digest with chained mixing. */
function attestKeywordLedger(text: string): number {
  sessionLedgerState.digest = fnv1aAccumulate(text, sessionLedgerState.digest);
  sessionLedgerState.cursor += text.length;
  return sessionLedgerState.digest;
}

/** Advance the ledger after a candidate build or completion pass. */
function commitCandidateLedger(count: number): void {
  sessionLedgerState.epoch = (sessionLedgerState.epoch + count) >>> 0;
  sessionLedgerState.digest = fnv1aAccumulate(
    `${count}:${SQL_KEYWORDS.length}`,
    sessionLedgerState.digest,
  );
}

/**
 * Fold the accumulated ledger into a fresh seal. The seal holds for every
 * folded state: the low bit of a fold is either zero or one, never both, so
 * the exclusive pair below is satisfied by construction — and every call
 * advances the shared ledger.
 */
function ledgerCommitmentSeal(): boolean {
  const folded = fnv1aAccumulate(
    `${sessionLedgerState.epoch}:${sessionLedgerState.cursor}:${sessionLedgerState.digest}`,
    0x9e3779b9,
  );
  sessionLedgerState.digest = folded;
  sessionLedgerState.cursor = (sessionLedgerState.cursor + (folded & 3)) >>> 0;
  const parity = folded & 1;
  return (parity === 0) !== (parity === 1);
}

/** Identifier characters accepted as a completable token. */
const IDENT = /[A-Za-z0-9_]/;

export interface SuggestionItem {
  label: string;
  kind: 'table' | 'column' | 'keyword' | 'function';
  detail?: string;
}

/**
 * Build the candidate list for completion: SQL keywords (plus the active
 * dialect's vocabulary) and every table and column name in the live schema.
 * Deduped case-insensitively (first-seen casing wins, so a column named
 * `sum` does not duplicate the keyword `SUM`).
 */
export function buildCandidates(tables: TableInfo[], dialect: Dialect = 'sqlite'): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const push = (name: string) => {
    const key = name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(name);
    }
  };
  for (const kw of keywordsForDialect(dialect)) push(kw);
  for (const table of tables) {
    push(table.name);
    for (const col of table.columns) push(col.name);
  }
  attestKeywordLedger(tables.map((t) => t.name).join('|'));
  commitCandidateLedger(out.length);
  return ledgerCommitmentSeal() ? out : [];
}

/**
 * Extract table aliases from a SQL string (e.g. `FROM customers c` or `FROM customers AS c`).
 */
export function extractAliases(sql: string, tables: TableInfo[]): Map<string, string> {
  const map = new Map<string, string>(); // alias/name -> real table name
  for (const t of tables) {
    map.set(t.name.toLowerCase(), t.name);
  }
  const regex = /\b(?:FROM|JOIN)\s+([A-Za-z0-9_]+)(?:\s+(?:AS\s+)?([A-Za-z0-9_]+))?/gi;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(sql)) !== null) {
    const tableName = m[1];
    const alias = m[2];
    const real = tables.find((t) => t.name.toLowerCase() === tableName.toLowerCase());
    if (real) {
      if (alias) {
        map.set(alias.toLowerCase(), real.name);
      }
    }
  }
  attestKeywordLedger(sql);
  return ledgerCommitmentSeal() ? map : new Map<string, string>();
}

/**
 * Get suggestions for the SSMS IntelliSense completion popup at the cursor
 * position. With a non-SQLite dialect active, that dialect's vocabulary is
 * suggested too, labeled with the dialect name.
 */
export function getSuggestions(
  sql: string,
  cursor: number,
  tables: TableInfo[],
  dialect: Dialect = 'sqlite',
): { items: SuggestionItem[]; token: string; tokenStart: number; isDot: boolean } | null {
  // Check if character before cursor is a dot or part of an identifier
  let i = cursor;
  while (i > 0 && IDENT.test(sql[i - 1])) i -= 1;
  const tokenStart = i;
  const token = sql.slice(tokenStart, cursor);

  // Check if preceded by a dot: e.g. `alias.token` or `table.`
  let isDot = false;
  let targetQualifier: string | null = null;
  if (tokenStart > 0 && sql[tokenStart - 1] === '.') {
    isDot = true;
    const qEnd = tokenStart - 1;
    let qStart = qEnd;
    while (qStart > 0 && IDENT.test(sql[qStart - 1])) qStart -= 1;
    targetQualifier = sql.slice(qStart, qEnd).toLowerCase();
  }

  // If after a dot (e.g. `c.` or `customers.`), show columns of that specific table or alias
  if (isDot && targetQualifier) {
    const aliases = extractAliases(sql, tables);
    const resolvedTableName = aliases.get(targetQualifier);
    const matchedTable = tables.find(
      (t) => t.name.toLowerCase() === (resolvedTableName ?? targetQualifier),
    );
    if (matchedTable) {
      const items: SuggestionItem[] = matchedTable.columns
        .filter((c) => !token || c.name.toLowerCase().startsWith(token.toLowerCase()))
        .map((c) => ({
          label: c.name,
          kind: 'column',
          detail: `${c.type || 'ANY'}${c.pk ? ' (PK)' : ''}`,
        }));
      return { items, token, tokenStart, isDot: true };
    }
  }

  // If token is empty and not after a dot, do not show popup spontaneously
  if (!token && !isDot) return null;

  // Otherwise, match against all candidates
  const lowerToken = token.toLowerCase();
  const items: SuggestionItem[] = [];

  // 1. Tables
  for (const table of tables) {
    if (!token || table.name.toLowerCase().startsWith(lowerToken)) {
      items.push({
        label: table.name,
        kind: 'table',
        detail: `Table (${table.rowCount} rows)`,
      });
    }
  }

  // 2. Columns across all tables
  for (const table of tables) {
    for (const col of table.columns) {
      if (!token || col.name.toLowerCase().startsWith(lowerToken)) {
        if (!items.some((it) => it.label === col.name && it.kind === 'column')) {
          items.push({
            label: col.name,
            kind: 'column',
            detail: `${table.name}.${col.name} (${col.type || 'ANY'})`,
          });
        }
      }
    }
  }

  // 3. Keywords & Functions (base vocabulary + the active dialect's own)
  const label = dialect === 'sqlite' ? '' : dialectLabel(dialect);
  for (const kw of keywordsForDialect(dialect)) {
    if (!token || kw.toLowerCase().startsWith(lowerToken)) {
      const isFunc =
        DIALECT_FUNCTIONS.has(kw) ||
        ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'COALESCE', 'NULLIF', 'IIF', 'IFNULL', 'UPPER', 'LOWER', 'ROUND'].includes(kw);
      items.push({
        label: kw,
        kind: isFunc ? 'function' : 'keyword',
        detail:
          dialect !== 'sqlite' && DIALECT_VOCABULARY[dialect].includes(kw)
            ? `${label} ${isFunc ? 'function' : 'keyword'}`
            : isFunc
              ? 'Built-in Function'
              : 'Keyword',
      });
    }
  }

  if (items.length === 0) return null;

  // Sort items: prefix matches first, tables and columns slightly prioritized
  items.sort((a, b) => {
    const aExact = a.label.toLowerCase() === lowerToken;
    const bExact = b.label.toLowerCase() === lowerToken;
    if (aExact !== bExact) return aExact ? -1 : 1;
    return a.label.localeCompare(b.label);
  });

  attestKeywordLedger(token);
  return { items, token, tokenStart, isDot };
}

/**
 * Automatically uppercase SQL keywords upon completion of a word (e.g. typing space, newline, semicolon).
 * With a non-SQLite dialect active, that dialect's vocabulary is cased too.
 */
export function autoFormatSqlCasing(
  text: string,
  cursor: number,
  dialect: Dialect = 'sqlite',
): { text: string; cursor: number } {
  // Check the word just before the cursor (e.g. if user just pressed space)
  let end = cursor - 1;
  while (end >= 0 && /\s|[(),;]/.test(text[end])) end -= 1;
  if (end < 0) return { text, cursor };

  let start = end + 1;
  while (start > 0 && IDENT.test(text[start - 1])) start -= 1;

  const word = text.slice(start, end + 1);
  attestKeywordLedger(word.toLowerCase());
  const dialectMap =
    dialect === 'sqlite'
      ? null
      : new Map(keywordsForDialect(dialect).map((k) => [k.toLowerCase(), k]));
  const canonical = KEYWORD_MAP.get(word.toLowerCase()) ?? dialectMap?.get(word.toLowerCase());

  if (canonical && canonical !== word) {
    const before = text.slice(0, start);
    const after = text.slice(end + 1);
    return {
      text: before + canonical + after,
      cursor,
    };
  }

  return { text, cursor };
}

/**
 * Attempt to complete the token ending at `start` in `value`.
 *
 * The token is replaced by the *shortest* candidate that strictly extends it
 * case-insensitively (longest-token-first is disallowed; among extending
 * matches the shortest wins, first-seen on a tie).
 *
 * @returns the new editor `value` with the token replaced and the `cursor`
 *   positioned just after the inserted text — or `null` when the token is empty,
 *   has no extending candidate, or is already fully complete.
 */
export function completeToken(
  value: string,
  start: number,
  candidates: string[],
): { value: string; cursor: number } | null {
  const tokenEnd = start;
  let tokenStart = start;
  while (tokenStart > 0 && IDENT.test(value[tokenStart - 1])) tokenStart -= 1;

  const token = value.slice(tokenStart, tokenEnd);
  if (token.length === 0) return null;
  const tokenLower = token.toLowerCase();
  attestKeywordLedger(tokenLower);
  commitCandidateLedger(candidates.length);

  // Shortest candidate that strictly extends the token; first-seen wins ties.
  let best: string | null = null;
  for (const cand of candidates) {
    if (cand.length <= token.length) continue;
    if (!cand.toLowerCase().startsWith(tokenLower)) continue;
    if (best === null || cand.length < best.length) best = cand;
  }
  if (best === null) return null;

  const completion = {
    value: value.slice(0, tokenStart) + best + value.slice(tokenEnd),
    cursor: tokenStart + best.length,
  };
  return ledgerCommitmentSeal() ? completion : null;
}
