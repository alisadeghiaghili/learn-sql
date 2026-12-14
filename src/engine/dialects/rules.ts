/**
 * Dialect transpile rules (roadmap R16).
 *
 * Every rule is conservative by design: it fires only on patterns we can
 * convert with confidence, and anything dialect-specific that we cannot map
 * is **blocked with a clear diagnostic** rather than silently mistranslated.
 * Rules operate on the masked text (literals/comments are placeholders), so
 * they can never touch data — the date rules decode placeholders when they
 * legitimately need a literal's content (the format string).
 */
import { PH_CLOSE, PH_OPEN, placeholderIndex, placeholderPattern } from './scanner';

export type Dialect = 'sqlite' | 'postgres' | 'mysql' | 'sqlserver' | 'oracle';

export interface TranspileNote {
  rule: string;
  detail: string;
}

export interface TranspileBlocked {
  token: string;
  /** Trilingual diagnostic shown in place of a SQL error. */
  message: { fa: string; en: string; de: string };
}

export interface RuleContext {
  masked: string;
  originals: string[];
  dialect: Dialect;
  notes: TranspileNote[];
  blocked: TranspileBlocked | null;
}

/** Split a balanced parenthesised argument list; s[openIdx] must be '('. */
function parseBalancedArgs(s: string, openIdx: number): { args: string[]; end: number } | null {
  if (s[openIdx] !== '(') return null;
  let depth = 0;
  let cur = '';
  const args: string[] = [];
  for (let i = openIdx; i < s.length; i += 1) {
    const c = s[i];
    if (c === '(') {
      depth += 1;
      if (depth === 1) continue;
    } else if (c === ')') {
      depth -= 1;
      if (depth === 0) {
        args.push(cur.trim());
        return { args, end: i + 1 };
      }
    }
    if (depth >= 1) {
      if (c === ',' && depth === 1) {
        args.push(cur.trim());
        cur = '';
        continue;
      }
      cur += c;
    }
  }
  return null;
}

/** Decode a masked token back to its original string-literal value. */
function decodeLiteral(ctx: RuleContext, token: string): string | null {
  const idx = placeholderIndex(token.trim());
  if (idx == null) return null;
  const raw = ctx.originals[idx] ?? '';
  if (!raw.startsWith("'") || !raw.endsWith("'") || raw.length < 2) return null;
  return raw.slice(1, -1).replace(/''/g, "'");
}

function note(ctx: RuleContext, rule: string, detail: string): void {
  ctx.notes.push({ rule, detail });
}

function block(ctx: RuleContext, token: string, message: TranspileBlocked['message']): void {
  if (!ctx.blocked) ctx.blocked = { token, message };
}

/* ------------------------------------------------------------------ */
/* Function-shape rewrites (same argument list in/out)                 */
/* ------------------------------------------------------------------ */

/** CONCAT(a, b, …) → (a || b) — MySQL / SQL Server / PostgreSQL. */
export function ruleConcat(ctx: RuleContext): string {
  if (ctx.dialect !== 'mysql' && ctx.dialect !== 'sqlserver' && ctx.dialect !== 'postgres') {
    return ctx.masked;
  }
  let out = ctx.masked;
  for (let guard = 0; guard < 20; guard += 1) {
    const m = /\bCONCAT\s*\(/i.exec(out);
    if (!m) break;
    const parsed = parseBalancedArgs(out, m.index + m[0].length - 1);
    if (!parsed) break;
    out = out.slice(0, m.index) + `(${parsed.args.join(' || ')})` + out.slice(parsed.end);
    note(ctx, 'concat', 'CONCAT(…) → (a || b)');
  }
  return out;
}

/** ISNULL(a,b) → COALESCE(a,b) (SQL Server); NVL(a,b) → COALESCE (Oracle). */
export function ruleCoalesce(ctx: RuleContext): string {
  let out = ctx.masked;
  if (ctx.dialect === 'sqlserver' && /\bISNULL\s*\(/i.test(out)) {
    out = out.replace(/\bISNULL\s*\(/gi, 'COALESCE(');
    note(ctx, 'isnull', 'ISNULL → COALESCE');
  }
  if (ctx.dialect === 'oracle' && /\bNVL\s*\(/i.test(out)) {
    out = out.replace(/\bNVL\s*\(/gi, 'COALESCE(');
    note(ctx, 'nvl', 'NVL → COALESCE');
  }
  return out;
}

/** STRING_AGG(x, sep) → group_concat(x, sep) — PostgreSQL / SQL Server. */
export function ruleStringAgg(ctx: RuleContext): string {
  if (ctx.dialect !== 'postgres' && ctx.dialect !== 'sqlserver') return ctx.masked;
  if (!/\bSTRING_AGG\s*\(/i.test(ctx.masked)) return ctx.masked;
  note(ctx, 'string-agg', 'STRING_AGG → group_concat');
  return ctx.masked.replace(/\bSTRING_AGG\s*\(/gi, 'group_concat(');
}

/** GROUP_CONCAT(expr SEPARATOR 'sep') → group_concat(expr, 'sep') — MySQL. */
export function ruleGroupConcatSep(ctx: RuleContext): string {
  if (ctx.dialect !== 'mysql') return ctx.masked;
  // The separator is a string literal, which masking replaced with a
  // placeholder — accept either shape so the rule works on masked text.
  const re = new RegExp(
    `\\bGROUP_CONCAT\\s*\\(\\s*([\\s\\S]+?)\\s+SEPARATOR\\s+(${placeholderPattern()}|'[^']*')\\s*\\)`,
    'i',
  );
  if (!re.test(ctx.masked)) return ctx.masked;
  note(ctx, 'group-concat-sep', "GROUP_CONCAT(… SEPARATOR 's') → group_concat(…, 's')");
  return ctx.masked.replace(re, "group_concat($1, $2)");
}

/** NOW()/GETDATE()/SYSDATE → CURRENT_TIMESTAMP. */
export function ruleNow(ctx: RuleContext): string {
  let out = ctx.masked;
  if (ctx.dialect === 'mysql' && /\bNOW\s*\(\s*\)/i.test(out)) {
    out = out.replace(/\bNOW\s*\(\s*\)/gi, 'CURRENT_TIMESTAMP');
    note(ctx, 'now', 'NOW() → CURRENT_TIMESTAMP');
  }
  if (ctx.dialect === 'sqlserver' && /\bGETDATE\s*\(\s*\)/i.test(out)) {
    out = out.replace(/\bGETDATE\s*\(\s*\)/gi, 'CURRENT_TIMESTAMP');
    note(ctx, 'getdate', 'GETDATE() → CURRENT_TIMESTAMP');
  }
  if (ctx.dialect === 'oracle' && /\bSYSDATE\b/i.test(out)) {
    out = out.replace(/\bSYSDATE\b/gi, 'CURRENT_TIMESTAMP');
    note(ctx, 'sysdate', 'SYSDATE → CURRENT_TIMESTAMP');
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Pagination (statement-aware for TOP)                                */
/* ------------------------------------------------------------------ */

/**
 * SQL Server `SELECT … TOP n …` → `SELECT … … LIMIT n`. TOP is removed from
 * the SELECT list and LIMIT appended at the statement end (after ORDER BY).
 * Only fires inside statements that actually contain SELECT.
 */
export function ruleTopLimit(ctx: RuleContext): string {
  if (ctx.dialect !== 'sqlserver') return ctx.masked;
  const topRe = () => /\bTOP\s*(?:\(\s*(\d+)\s*\)|(\d+))/gi;
  const matches: Array<{ index: number; n: string }> = [];
  let m: RegExpExecArray | null;
  const scan = topRe();
  while ((m = scan.exec(ctx.masked)) !== null) {
    matches.push({ index: m.index, n: m[1] ?? m[2] });
  }
  if (matches.length === 0) return ctx.masked;

  let out = ctx.masked;
  for (let i = matches.length - 1; i >= 0; i -= 1) {
    const { index } = matches[i];
    const n = matches[i].n;
    const stmtStart = out.lastIndexOf(';', index) + 1;
    const semi = out.indexOf(';', index);
    const stmtEnd = semi === -1 ? out.length : semi;
    const stmt = out.slice(stmtStart, stmtEnd);
    if (!/\bSELECT\b/i.test(stmt)) continue; // not a SELECT … TOP shape
    const cleaned = stmt.replace(/\bTOP\s*(?:\(\s*\d+\s*\)|\d+)\s*/gi, '');
    out = out.slice(0, stmtStart) + `${cleaned.trimEnd()} LIMIT ${n}` + out.slice(stmtEnd);
    note(ctx, 'top-limit', `TOP ${n} → LIMIT ${n}`);
  }
  return out;
}

/**
 * FETCH/OFFSET pagination → SQLite LIMIT/OFFSET. Order matters: the combined
 * `OFFSET n ROWS FETCH NEXT m ROWS ONLY` first, then bare FETCH FIRST, then
 * bare OFFSET (SQLite needs `LIMIT -1 OFFSET n` for "everything after n").
 */
export function rulePagination(ctx: RuleContext): string {
  if (
    ctx.dialect !== 'sqlserver' &&
    ctx.dialect !== 'postgres' &&
    ctx.dialect !== 'oracle'
  ) {
    return ctx.masked;
  }
  let out = ctx.masked;
  const combined = /\bOFFSET\s+(\d+)\s+ROWS?\s+FETCH\s+(?:NEXT|FIRST)\s+(\d+)\s+ROWS?\s+ONLY\b/gi;
  if (combined.test(out)) {
    out = out.replace(combined, 'LIMIT $2 OFFSET $1');
    note(ctx, 'offset-fetch', 'OFFSET … FETCH NEXT … → LIMIT m OFFSET n');
  }
  const fetchFirst = /\bFETCH\s+(?:FIRST|NEXT)\s+(\d+)\s+ROWS?\s+ONLY\b/gi;
  if (fetchFirst.test(out)) {
    out = out.replace(fetchFirst, 'LIMIT $1');
    note(ctx, 'fetch-first', 'FETCH FIRST n ROWS ONLY → LIMIT n');
  }
  const bareOffset = /\bOFFSET\s+(\d+)\s+ROWS?\b/gi;
  if (bareOffset.test(out)) {
    out = out.replace(bareOffset, 'LIMIT -1 OFFSET $1');
    note(ctx, 'offset-only', 'OFFSET n ROWS → LIMIT -1 OFFSET n');
  }
  return out;
}

/** MySQL `LIMIT m, n` → `LIMIT n OFFSET m`. */
export function ruleMysqlLimit(ctx: RuleContext): string {
  if (ctx.dialect !== 'mysql') return ctx.masked;
  const re = /\bLIMIT\s+(\d+)\s*,\s*(\d+)\b/gi;
  if (!re.test(ctx.masked)) return ctx.masked;
  note(ctx, 'mysql-limit', 'LIMIT m, n → LIMIT n OFFSET m');
  return ctx.masked.replace(re, 'LIMIT $2 OFFSET $1');
}

/* ------------------------------------------------------------------ */
/* Casts                                                               */
/* ------------------------------------------------------------------ */

/** PostgreSQL `expr::type` → CAST(expr AS type). */
export function rulePgCast(ctx: RuleContext): string {
  if (ctx.dialect !== 'postgres') return ctx.masked;
  // The left operand may end in a masked-literal placeholder, so the
  // character class includes the placeholder control chars (built from the
  // scanner constants to keep regex literals control-char-free).
  const re = new RegExp(
    `([\\w.")\\]${PH_OPEN}${PH_CLOSE}]+)\\s*::\\s*([A-Za-z_][\\w]*(?:\\s*\\(\\s*[\\d,\\s]*\\s*\\))?)`,
    'g',
  );
  if (!re.test(ctx.masked)) return ctx.masked;
  note(ctx, 'pg-cast', 'expr::type → CAST(expr AS type)');
  return ctx.masked.replace(re, 'CAST($1 AS $2)');
}

/* ------------------------------------------------------------------ */
/* Date formatting (token-mapped; unknown tokens are blocked)          */
/* ------------------------------------------------------------------ */

const MYSQL_DATE_MAP: Record<string, string> = {
  '%Y': '%Y', '%m': '%m', '%d': '%d', '%H': '%H', '%i': '%M', '%s': '%S', '%S': '%S',
};

function mapMysqlFormat(fmt: string): string | null {
  let out = '';
  for (let i = 0; i < fmt.length; i += 1) {
    if (fmt[i] === '%') {
      const tok = fmt.slice(i, i + 2);
      const mapped = MYSQL_DATE_MAP[tok];
      if (!mapped) return null;
      out += mapped;
      i += 1;
    } else {
      out += fmt[i];
    }
  }
  return out;
}

const PG_DATE_TOKENS: Array<[string, string | null]> = [
  ['HH24', '%H'],
  ['HH12', null], // 12-hour unsupported → block
  ['YYYY', '%Y'],
  ['YY', '%y'],
  ['MM', '%m'],
  ['DD', '%d'],
  ['MI', '%M'],
  ['SS', '%S'],
  ['HH', null], // bare HH is ambiguous/12-hour → block
];

/**
 * Token-scan a PG/Oracle format string (longest token first, case-
 * insensitive). Any letter that does not start a known token is unsupported
 * — we block rather than guess.
 */
function mapPgFormat(fmt: string): string | null {
  let out = '';
  let i = 0;
  while (i < fmt.length) {
    const tok = PG_DATE_TOKENS.find(
      ([t]) => fmt.slice(i, i + t.length).toUpperCase() === t,
    );
    if (tok) {
      if (tok[1] === null) return null;
      out += tok[1];
      i += tok[0].length;
    } else if (/[A-Za-z]/.test(fmt[i])) {
      return null; // unknown format letter → unsupported
    } else {
      out += fmt[i];
      i += 1;
    }
  }
  return out;
}

const MSSQL_DATE_TOKENS: Array<[string, string]> = [
  ['yyyy', '%Y'],
  ['MM', '%m'],
  ['dd', '%d'],
  ['HH', '%H'],
  ['mm', '%M'],
  ['ss', '%S'],
];

function mapMssqlFormat(fmt: string): string | null {
  let out = '';
  let i = 0;
  while (i < fmt.length) {
    const tok = MSSQL_DATE_TOKENS.find(([t]) => fmt.startsWith(t, i));
    if (tok) {
      out += tok[1];
      i += tok[0].length;
    } else if (/[A-Za-z]/.test(fmt[i])) {
      return null; // unknown .NET format letter (hh, tt, …) → unsupported
    } else {
      out += fmt[i];
      i += 1;
    }
  }
  return out;
}

/** DATE_FORMAT / to_char / TO_CHAR / FORMAT → strftime with mapped tokens. */
export function ruleDateFormats(ctx: RuleContext): string {
  const spec =
    ctx.dialect === 'mysql'
      ? { fn: 'DATE_FORMAT', map: mapMysqlFormat }
      : ctx.dialect === 'postgres' || ctx.dialect === 'oracle'
        ? { fn: 'TO_CHAR', map: mapPgFormat }
        : ctx.dialect === 'sqlserver'
          ? { fn: 'FORMAT', map: mapMssqlFormat }
          : null;
  if (!spec) return ctx.masked;

  let out = ctx.masked;
  const fnRe = new RegExp(`\\b${spec.fn}\\s*\\(`, 'i');
  for (let guard = 0; guard < 20; guard += 1) {
    const m = fnRe.exec(out);
    if (!m) break;
    const parsed = parseBalancedArgs(out, m.index + m[0].length - 1);
    if (!parsed || parsed.args.length !== 2) break;
    const [expr, fmtTok] = parsed.args;
    const fmt = decodeLiteral(ctx, fmtTok);
    if (fmt == null) break; // format not a plain literal — leave untouched
    const mapped = spec.map(fmt);
    if (mapped == null) {
      block(ctx, spec.fn, {
        fa: `الگوی تاریخ «${fmt}» معادل مطمئن در SQLite ندارد — از توابع تاریخ SQLite (strftime/date) استفاده کنید.`,
        en: `The date pattern «${fmt}» has no confident SQLite equivalent — use SQLite date functions (strftime/date).`,
        de: `Das Datumsformat «${fmt}» hat kein sicheres SQLite-Äquivalent — verwenden Sie SQLite-Datumsfunktionen (strftime/date).`,
      });
      return out;
    }
    out = out.slice(0, m.index) + `strftime('${mapped}', ${expr})` + out.slice(parsed.end);
    note(ctx, 'date-format', `${spec.fn}(…, '${fmt}') → strftime('${mapped}', …)`);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Auto-increment DDL                                                  */
/* ------------------------------------------------------------------ */

export function ruleAutoIncrement(ctx: RuleContext): string {
  let out = ctx.masked;
  if (ctx.dialect === 'mysql') {
    const common = /\bINT(?:EGER)?\b(\s+NOT\s+NULL)?\s+AUTO_INCREMENT(\s+NOT\s+NULL)?\s+PRIMARY\s+KEY\b/i;
    if (common.test(out)) {
      out = out.replace(common, 'INTEGER PRIMARY KEY AUTOINCREMENT');
      note(ctx, 'auto-increment', 'INT AUTO_INCREMENT PRIMARY KEY → INTEGER PRIMARY KEY AUTOINCREMENT');
    }
    if (/\bAUTO_INCREMENT\b/i.test(out)) {
      out = out.replace(/\bAUTO_INCREMENT\b/gi, '');
      note(ctx, 'auto-increment', 'AUTO_INCREMENT removed (SQLite: INTEGER PRIMARY KEY)');
    }
  }
  if (ctx.dialect === 'postgres' && /\b(BIG)?SERIAL\b/i.test(out)) {
    out = out.replace(/\bBIGSERIAL\b/gi, 'INTEGER').replace(/\bSERIAL\b/gi, 'INTEGER');
    note(ctx, 'serial', 'SERIAL → INTEGER (SQLite INTEGER PRIMARY KEY auto-assigns)');
  }
  if (ctx.dialect === 'sqlserver' && /\bIDENTITY\s*\(\s*\d+\s*,\s*\d+\s*\)/i.test(out)) {
    out = out
      .replace(/\bINT\s+IDENTITY\s*\(\s*\d+\s*,\s*\d+\s*\)/gi, 'INTEGER')
      .replace(/\bIDENTITY\s*\(\s*\d+\s*,\s*\d+\s*\)/gi, '');
    note(ctx, 'identity', 'IDENTITY(1,1) → INTEGER');
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Blocked constructs (no confident SQLite equivalent)                 */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Foreign row-limiting syntax (owner audit: dialect fidelity)         */
/* ------------------------------------------------------------------ */

/**
 * Row-limiting syntax that belongs to a *different* dialect than the active
 * one. The conversion rules only handle each dialect's own shapes, so a
 * foreign shape used to fall through to the engine: SQLite silently executes
 * `LIMIT n` / `LIMIT m, n` under SQL Server / Oracle / PostgreSQL, which let
 * learners write one dialect's clause while practising another's. The audit
 * (engine probe) confirmed these are the silent shapes; the rest (`TOP n`
 * under PG/MySQL/Oracle, `FETCH FIRST` under MySQL) at least errored, but
 * with a raw engine message — they are upgraded to the same teaching
 * diagnostic here.
 *
 * Runs on the **pre-conversion** text (the orchestrator calls it first): a
 * conversion rule may legitimately produce the very keyword this rule flags
 * (`TOP n` → `LIMIT n` under T-SQL), so checking the rewritten text would
 * false-positive on our own output.
 */
export function ruleForeignSyntax(ctx: RuleContext): string {
  const d = ctx.dialect;

  // `TOP n` / `TOP (n)` — SQL Server's row limiter. Only fires with a count:
  // a bare `top` identifier is legal outside T-SQL (see ruleBlocked).
  if (d === 'postgres' || d === 'mysql' || d === 'oracle') {
    if (/\bTOP\s*(?:\(\s*\d+\s*\)|\d+)/i.test(ctx.masked)) {
      block(
        ctx,
        'TOP',
        d === 'oracle'
          ? {
              fa: '`TOP n` سینتکس SQL Server است — Oracle می‌نویسد `FETCH FIRST 5 ROWS ONLY` (۱۲+) یا از ROWNUM استفاده می‌کند.',
              en: '`TOP n` is SQL Server syntax — Oracle writes `FETCH FIRST 5 ROWS ONLY` (12c+) or uses ROWNUM.',
              de: '`TOP n` ist SQL-Server-Syntax — Oracle schreibt `FETCH FIRST 5 ROWS ONLY` (12c+) oder verwendet ROWNUM.',
            }
          : {
              fa: '`TOP n` سینتکس SQL Server است — PostgreSQL/MySQL می‌نویسند `SELECT * FROM customers LIMIT 5`.',
              en: '`TOP n` is SQL Server syntax — PostgreSQL/MySQL write `SELECT * FROM customers LIMIT 5`.',
              de: '`TOP n` ist SQL-Server-Syntax — PostgreSQL/MySQL schreiben `SELECT * FROM customers LIMIT 5`.',
            },
      );
    }
  }

  // `LIMIT` — SQLite/PostgreSQL/MySQL's row limiter. `limit` is reserved in
  // the execution engine, so a bare LIMIT token in code is always the clause
  // (never an identifier) — no count needed to fire.
  if (d === 'sqlserver' || d === 'oracle') {
    if (/\bLIMIT\b/i.test(ctx.masked)) {
      block(
        ctx,
        'LIMIT',
        d === 'oracle'
          ? {
              fa: '`LIMIT n` سینتکس SQLite/PostgreSQL/MySQL است — Oracle می‌نویسد `FETCH FIRST 5 ROWS ONLY` (۱۲+) یا از ROWNUM استفاده می‌کند.',
              en: '`LIMIT n` is SQLite/PostgreSQL/MySQL syntax — Oracle writes `FETCH FIRST 5 ROWS ONLY` (12c+) or uses ROWNUM.',
              de: '`LIMIT n` ist SQLite/PostgreSQL/MySQL-Syntax — Oracle schreibt `FETCH FIRST 5 ROWS ONLY` (12c+) oder verwendet ROWNUM.',
            }
          : {
              fa: '`LIMIT n` سینتکس SQLite/PostgreSQL/MySQL است — SQL Server می‌نویسد `SELECT TOP 5 * FROM customers` (یا `TOP (5)`، یا `ORDER BY … OFFSET 0 ROWS FETCH NEXT 5 ROWS ONLY`).',
              en: '`LIMIT n` is SQLite/PostgreSQL/MySQL syntax — SQL Server writes `SELECT TOP 5 * FROM customers` (or `TOP (5)`, or `ORDER BY … OFFSET 0 ROWS FETCH NEXT 5 ROWS ONLY`).',
              de: '`LIMIT n` ist SQLite/PostgreSQL/MySQL-Syntax — SQL Server schreibt `SELECT TOP 5 * FROM customers` (oder `TOP (5)`, bzw. `ORDER BY … OFFSET 0 ROWS FETCH NEXT 5 ROWS ONLY`).',
            },
      );
    }
  }

  // `LIMIT m, n` — MySQL's comma form. The engine executes it (as
  // offset,count), but PostgreSQL learners must write LIMIT n OFFSET m.
  if (d === 'postgres' && /\bLIMIT\s+\d+\s*,/i.test(ctx.masked)) {
    block(ctx, 'LIMIT m,n', {
      fa: '`LIMIT m, n` سینتکس MySQL است — PostgreSQL می‌نویسد `LIMIT n OFFSET m`.',
      en: '`LIMIT m, n` is MySQL syntax — PostgreSQL writes `LIMIT n OFFSET m`.',
      de: '`LIMIT m, n` ist MySQL-Syntax — PostgreSQL schreibt `LIMIT n OFFSET m`.',
    });
  }

  // `FETCH FIRST/OFFSET … FETCH NEXT … ROWS ONLY` — standard-SQL row
  // limiting MySQL does not speak (the course's dialect table: MySQL =
  // `LIMIT` / `LIMIT m, n`). It used to fall through to a raw engine error.
  if (
    d === 'mysql' &&
    /\bFETCH\s+(?:FIRST|NEXT)\s+\d+\s+ROWS?\s+ONLY\b/i.test(ctx.masked)
  ) {
    block(ctx, 'FETCH FIRST', {
      fa: '`FETCH FIRST n ROWS ONLY` سینتکس PostgreSQL/Oracle/SQL Server است — MySQL می‌نویسد `LIMIT n` (با `OFFSET m` پس از آن).',
      en: '`FETCH FIRST n ROWS ONLY` is PostgreSQL/Oracle/SQL Server syntax — MySQL writes `LIMIT n` (`OFFSET m` after it).',
      de: '`FETCH FIRST n ROWS ONLY` ist PostgreSQL/Oracle/SQL-Server-Syntax — MySQL schreibt `LIMIT n` (mit `OFFSET m` danach).',
    });
  }

  return ctx.masked;
}

const BLOCKED: Array<[RegExp, string, TranspileBlocked['message']]> = [
  [/\bMERGE\b/i, 'MERGE', {
    fa: 'MERGE معادل مطمئن SQLite ندارد — از INSERT … ON CONFLICT (UPSERT) استفاده کنید.',
    en: 'MERGE has no confident SQLite equivalent — use INSERT … ON CONFLICT (upsert) instead.',
    de: 'MERGE hat kein sicheres SQLite-Äquivalent — stattdessen INSERT … ON CONFLICT (Upsert) verwenden.',
  }],
  [/\bDATEADD\s*\(/i, 'DATEADD', {
    fa: 'DATEADD معادل مطمئن ندارد — از date(d, \'+N day\') یا strftime استفاده کنید.',
    en: 'DATEADD has no confident equivalent — use date(d, \'+N day\') or strftime.',
    de: 'DATEADD hat kein sicheres Äquivalent — verwende date(d, \'+N day\') oder strftime.',
  }],
  [/\bDATEDIFF\s*\(/i, 'DATEDIFF', {
    fa: 'DATEDIFF معادل مطمئن ندارد — از julianday(a) - julianday(b) استفاده کنید.',
    en: 'DATEDIFF has no confident equivalent — use julianday(a) - julianday(b).',
    de: 'DATEDIFF hat kein sicheres Äquivalent — verwende julianday(a) - julianday(b).',
  }],
  [/\bDATE_(?:ADD|SUB)\s*\(/i, 'DATE_ADD/DATE_SUB', {
    fa: 'DATE_ADD/DATE_SUB معادل مطمئن ندارد — از date(d, \'+N day\') استفاده کنید.',
    en: 'DATE_ADD/DATE_SUB has no confident equivalent — use date(d, \'+N day\').',
    de: 'DATE_ADD/DATE_SUB hat kein sicheres Äquivalent — verwende date(d, \'+N day\').',
  }],
  [/\bINTERVAL\b/i, 'INTERVAL', {
    fa: 'مفهوم INTERVAL در SQLite وجود ندارد — از date(d, \'+N day/month\') استفاده کنید.',
    en: 'SQLite has no INTERVAL concept — use date(d, \'+N day/month\').',
    de: 'SQLite kennt kein INTERVAL-Konzept — verwende date(d, \'+N day/month\').',
  }],
  [/\bDECODE\s*\(/i, 'DECODE', {
    fa: 'DECODE را با CASE WHEN بنویسید (همان منطق، portable).',
    en: 'Write DECODE as CASE WHEN (same logic, portable).',
    de: 'Schreiben Sie DECODE als CASE WHEN (gleiche Logik, portabel).',
  }],
  [/\bLISTAGG\s*\(/i, 'LISTAGG', {
    fa: 'LISTAGG معادل مستقیم ندارد — از group_concat استفاده کنید (ترتیب را در زیرکوئری مرتب کنید).',
    en: 'LISTAGG has no direct equivalent — use group_concat (order the rows in a subquery).',
    de: 'LISTAGG hat kein direktes Äquivalent — verwenden Sie group_concat (Sortierung in einer Subquery).',
  }],
  [/\bOUTPUT\s+(?:INSERTED|DELETED)\b/i, 'OUTPUT', {
    fa: 'کلاوز OUTPUT (SQL Server) معادل SQLite ندارد — از RETURNING استفاده کنید.',
    en: 'The OUTPUT clause (SQL Server) has no SQLite equivalent — use RETURNING.',
    de: 'Die OUTPUT-Klausel (SQL Server) hat kein SQLite-Äquivalent — verwenden Sie RETURNING.',
  }],
  [/\bCREATE\s+SEQUENCE\b/i, 'CREATE SEQUENCE', {
    fa: 'SEQUENCE در SQLite وجود ندارد — از INTEGER PRIMARY KEY AUTOINCREMENT استفاده کنید.',
    en: 'SQLite has no SEQUENCE — use INTEGER PRIMARY KEY AUTOINCREMENT.',
    de: 'SQLite kennt keine SEQUENCE — verwenden Sie INTEGER PRIMARY KEY AUTOINCREMENT.',
  }],
  [/\bEXPLAIN\b(?!\s+QUERY\s+PLAN\b)/i, 'EXPLAIN', {
    fa: 'EXPLAIN در SQLite فقط با QUERY PLAN می‌آید: EXPLAIN QUERY PLAN ….',
    en: 'In SQLite, EXPLAIN only comes with QUERY PLAN: EXPLAIN QUERY PLAN ….',
    de: 'In SQLite gibt es EXPLAIN nur mit QUERY PLAN: EXPLAIN QUERY PLAN ….',
  }],
];

export function ruleBlocked(ctx: RuleContext): string {
  // SQL Server's TOP requires a count. The conversion rules already
  // consumed every well-formed `TOP n` / `TOP (n)`, so any TOP left in the
  // masked text is the mistake learners actually make (`SELECT TOP * …`) —
  // and in T-SQL a bare `top` is reserved, so quoting it as [top] is the
  // fix. Diagnose precisely instead of letting SQLite choke on "near FROM".
  if (ctx.dialect === 'sqlserver' && /\bTOP\b/i.test(ctx.masked)) {
    block(ctx, 'TOP', {
      fa: 'TOP در SQL Server به تعداد نیاز دارد: `SELECT TOP 5 * FROM customers` (یا `TOP (5)`). اگر ستونی به نام top دارید، در T-SQL باید با `[top]` نقل‌قول شود.',
      en: 'TOP needs a count in SQL Server: `SELECT TOP 5 * FROM customers` (or `TOP (5)`). If you have a column named top, T-SQL requires quoting it as `[top]`.',
      de: 'TOP benötigt in SQL Server eine Anzahl: `SELECT TOP 5 * FROM customers` (oder `TOP (5)`). Wenn Sie eine Spalte namens top haben, muss sie in T-SQL als `[top]` gesetzt werden.',
    });
  }
  for (const [re, token, message] of BLOCKED) {
    if (re.test(ctx.masked)) {
      block(ctx, token, message);
      break;
    }
  }
  return ctx.masked;
}
