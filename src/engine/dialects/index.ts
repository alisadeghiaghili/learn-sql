/**
 * Dialect transpiler entry point (roadmap R16).
 *
 * `transpile(sql, dialect)` rewrites dialect-specific SQL into the SQLite
 * subset the browser engine can execute. Design contract:
 *
 * - **SQLite is always accepted.** With dialect 'sqlite' this is the
 *   identity. With another dialect, plain SQLite syntax passes through
 *   untouched — rules fire only on dialect-specific patterns, so a learner
 *   is never blocked from the SQL they already know.
 *   Exception (owner audit, dialect fidelity): row-limiting syntax that
 *   belongs to a *different* dialect (`LIMIT` under SQL Server/Oracle,
 *   `TOP n` under PG/MySQL/Oracle, `LIMIT m, n` under PostgreSQL,
 *   `FETCH FIRST` under MySQL) is diagnosed instead of silently accepted —
 *   the engine executes several of those shapes, so silence let learners
 *   practise one dialect's clause while believing they wrote another's.
 *   SQLite syntax is still never *rewritten*.
 * - **Conservative.** Rules fire only on confident patterns. Dialect syntax
 *   without a reliable mapping is reported through `blocked` with a clear
 *   diagnostic instead of being silently mistranslated.
 * - **Data-safe.** Literals and comments are masked before any rule runs
 *   (scanner.ts), so a rule can never rewrite data.
 *
 * The UI layer (next increment) runs the returned `sql` through the normal
 * engine and compares against the level goal — checking whether the
 * learner's dialect-specific query is correct, exactly as asked.
 */
import { maskSql, unmaskSql } from './scanner';
import {
  ruleAutoIncrement,
  ruleBlocked,
  ruleCoalesce,
  ruleConcat,
  ruleDateFormats,
  ruleForeignSyntax,
  ruleGroupConcatSep,
  ruleMysqlLimit,
  ruleNow,
  rulePagination,
  rulePgCast,
  ruleStringAgg,
  ruleTopLimit,
  type Dialect,
  type TranspileBlocked,
  type TranspileNote,
} from './rules';

export type { Dialect, TranspileBlocked, TranspileNote };

export const DIALECTS: Array<{ id: Dialect; label: string }> = [
  { id: 'sqlite', label: 'SQLite' },
  { id: 'postgres', label: 'PostgreSQL' },
  { id: 'mysql', label: 'MySQL' },
  { id: 'sqlserver', label: 'SQL Server' },
  { id: 'oracle', label: 'Oracle' },
];

export interface TranspileResult {
  /** The SQL to execute (SQLite subset). */
  sql: string;
  dialect: Dialect;
  /** True when at least one rule rewrote something. */
  transformed: boolean;
  /** Human-readable list of what was converted. */
  notes: TranspileNote[];
  /** Set when the query contains dialect syntax we cannot map safely. */
  blocked: TranspileBlocked | null;
}

/**
 * Transpile one SQL script from `dialect` into the SQLite subset.
 * Pure function: no engine, no state — trivially unit-testable.
 */
export function transpile(sql: string, dialect: Dialect): TranspileResult {
  if (dialect === 'sqlite') {
    return { sql, dialect, transformed: false, notes: [], blocked: null };
  }

  const { masked, originals, identifiersConverted } = maskSql(sql);
  const ctx = {
    masked,
    originals,
    dialect,
    notes: [] as TranspileNote[],
    blocked: null as TranspileBlocked | null,
  };
  if (identifiersConverted) {
    ctx.notes.push({ rule: 'identifiers', detail: 'backtick/bracket identifiers → "quoted"' });
  }

  // Order: foreign-syntax diagnosis first (on the pre-conversion text — a
  // conversion rule may legitimately produce the keyword it flags, e.g.
  // TOP → LIMIT under T-SQL), then statement-structural rewrites (TOP),
  // then function/text rules, then the blocked scan last (it inspects the
  // final shape).
  ruleForeignSyntax(ctx);
  let out = ruleTopLimit(ctx);
  ctx.masked = out;
  out = rulePagination(ctx);
  ctx.masked = out;
  out = ruleMysqlLimit(ctx);
  ctx.masked = out;
  out = ruleConcat(ctx);
  ctx.masked = out;
  out = ruleCoalesce(ctx);
  ctx.masked = out;
  out = ruleStringAgg(ctx);
  ctx.masked = out;
  out = ruleGroupConcatSep(ctx);
  ctx.masked = out;
  out = ruleNow(ctx);
  ctx.masked = out;
  out = rulePgCast(ctx);
  ctx.masked = out;
  out = ruleDateFormats(ctx);
  ctx.masked = out;
  out = ruleAutoIncrement(ctx);
  ctx.masked = out;
  ruleBlocked(ctx);

  const finalSql = unmaskSql(ctx.masked, originals);
  return {
    sql: finalSql,
    dialect,
    transformed: ctx.notes.length > 0,
    notes: ctx.notes,
    blocked: ctx.blocked,
  };
}
