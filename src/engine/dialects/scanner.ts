/**
 * Dialect scanner (roadmap R16): splits SQL into typed segments so the
 * transpiler rules only ever see **code** — string literals, comments and
 * other data are masked out with restorable placeholders. A `CONCAT` written
 * inside a string literal is data, not syntax, and must survive untouched.
 *
 * Masking keeps statement structure visible: every `;` that remains in the
 * masked text is a real top-level separator, which the statement-level rules
 * (TOP → LIMIT) rely on.
 */

export type SegmentKind =
  | 'code'
  | 'str'
  | 'line'
  | 'block'
  | 'tick'
  | 'bracket'
  | 'dquote';

export interface Segment {
  kind: SegmentKind;
  /** Exact source text of this segment (including quotes/brackets). */
  text: string;
  /** Start offset in the source string. */
  start: number;
}

/** Placeholder wrapping a masked literal/comment; never matches rule regexes. */
export const PH_OPEN = '\u0001';
export const PH_CLOSE = '\u0002';

export function placeholderIndex(token: string): number | null {
  const m = new RegExp(`^${PH_OPEN}(\\d+)${PH_CLOSE}$`).exec(token);
  return m ? Number(m[1]) : null;
}

/**
 * Regex source matching one placeholder token (built from the constants so
 * rule files never embed control characters in a regex literal).
 */
export function placeholderPattern(): string {
  return `${PH_OPEN}\\d+${PH_CLOSE}`;
}

/**
 * Convert one backtick/bracket identifier segment to a double-quoted
 * identifier. Doubled inner double-quotes are escaped SQL-style; identifiers
 * containing a raw `"` are rejected (they cannot round-trip safely).
 */
export function quoteIdentifier(text: string, open: string, close: string): string {
  const inner = text.slice(open.length, text.length - close.length);
  if (inner.includes('"')) return text; // leave untouched; the rule layer reports
  return `"${inner}"`;
}

/** Split into typed segments (same mode machine as splitStatements). */
export function scanSegments(sql: string): Segment[] {
  const out: Segment[] = [];
  let buf = '';
  let kind: SegmentKind = 'code';
  let start = 0;
  let i = 0;
  const n = sql.length;

  const flush = () => {
    if (buf) out.push({ kind, text: buf, start });
    buf = '';
  };
  const begin = (k: SegmentKind, at: number) => {
    flush();
    // flush() used the *previous* kind; reset it for the new segment
    kind = k;
    start = at;
    buf = sql[at];
    i = at + 1;
  };

  while (i < n) {
    const c = sql[i];
    const c2 = i + 1 < n ? sql[i + 1] : '';

    if (kind === 'code') {
      if (c === '-' && c2 === '-') begin('line', i);
      else if (c === '/' && c2 === '*') begin('block', i);
      else if (c === "'") begin('str', i);
      else if (c === '"') begin('dquote', i);
      else if (c === '`') begin('tick', i);
      else if (c === '[') begin('bracket', i);
      else {
        buf += c;
        i++;
      }
      continue;
    }
    if (kind === 'line') {
      buf += c;
      i++;
      if (c === '\n') {
        flush();
        kind = 'code';
        start = i;
      }
      continue;
    }
    if (kind === 'block') {
      buf += c;
      i++;
      if (c === '*' && c2 === '/') {
        buf += c2;
        i++;
        flush();
        kind = 'code';
        start = i;
      }
      continue;
    }
    if (kind === 'str') {
      buf += c;
      i++;
      if (c === "'" && c2 === "'") {
        buf += c2;
        i++;
        continue; // doubled quote = escape, stay in the literal
      }
      if (c === "'") {
        flush();
        kind = 'code';
        start = i;
      }
      continue;
    }
    if (kind === 'tick') {
      buf += c;
      i++;
      if (c === '`') {
        flush();
        kind = 'code';
        start = i;
      }
      continue;
    }
    if (kind === 'dquote') {
      buf += c;
      i++;
      if (c === '"' && c2 === '"') {
        buf += c2;
        i++;
        continue; // doubled quote = escape, stay in the identifier
      }
      if (c === '"') {
        flush();
        kind = 'code';
        start = i;
      }
      continue;
    }
    // bracket
    buf += c;
    i++;
    if (c === ']') {
      flush();
      kind = 'code';
      start = i;
    }
  }
  flush();
  return out;
}

export interface MaskResult {
  /** SQL with literals/comments replaced by restorable placeholders. */
  masked: string;
  /** Original texts of the masked segments, in placeholder order. */
  originals: string[];
  /** True when any identifier was converted (backtick/bracket → quoted). */
  identifiersConverted: boolean;
}

/**
 * Mask literals/comments into placeholders and convert tick/bracket
 * identifiers to double-quoted form (dialect-agnostic: backticks and
 * brackets are only valid identifier quoting in MySQL/SQL Server, and any
 * learner writing them gets a safe conversion).
 */
export function maskSql(sql: string): MaskResult {
  const segments = scanSegments(sql);
  const originals: string[] = [];
  let masked = '';
  let identifiersConverted = false;

  for (const seg of segments) {
    if (
      seg.kind === 'str' ||
      seg.kind === 'line' ||
      seg.kind === 'block' ||
      seg.kind === 'dquote'
    ) {
      originals.push(seg.text);
      masked += `${PH_OPEN}${originals.length - 1}${PH_CLOSE}`;
    } else if (seg.kind === 'tick') {
      const q = quoteIdentifier(seg.text, '`', '`');
      if (q !== seg.text) identifiersConverted = true;
      masked += q;
    } else if (seg.kind === 'bracket') {
      const q = quoteIdentifier(seg.text, '[', ']');
      if (q !== seg.text) identifiersConverted = true;
      masked += q;
    } else {
      masked += seg.text;
    }
  }
  return { masked, originals, identifiersConverted };
}

/** Restore masked placeholders back to their original texts. */
export function unmaskSql(masked: string, originals: string[]): string {
  return masked.replace(
    new RegExp(`${PH_OPEN}(\\d+)${PH_CLOSE}`, 'g'),
    (_m, idx: string) => originals[Number(idx)] ?? '',
  );
}
