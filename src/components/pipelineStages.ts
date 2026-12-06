/**
 * Pure query-pipeline stage detection (no React).
 *
 * Stages are detected from the learner's *actual* SQL only: comments and
 * string literals are stripped before matching, so a hint comment or a value
 * like 'WHERE' can never light a stage the query does not use. A failed run is
 * cleared by the caller (an unparsable script has no execution order).
 *
 * This is a *logical* execution-order model (FROM → JOIN → WHERE → GROUP BY →
 * HAVING → SELECT → DISTINCT → ORDER BY → LIMIT), not the real execution plan.
 * Kept free of React so it is trivially unit-testable (see pipeline.test.ts).
 */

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

/**
 * Remove comments and string literals so stage detection only sees the SQL
 * the learner actually wrote. `--` and `/* … *\/` comments are dropped and
 * quoted values are blanked entirely, so a word inside a string (e.g. 'WHERE')
 * can never light a stage.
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
