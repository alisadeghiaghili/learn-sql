/**
 * Turn a raw SQLite error into learner-facing guidance (#61/#62).
 *
 * The engine's own message is kept verbatim for accuracy; this adds one short
 * hint on top of it:
 *  - clause-order rules (the same logical pipeline the PipelineBar teaches),
 *  - "did you mean" guesses for common keyword typos,
 *  - pointers to the Schema panel for unknown tables/columns.
 *
 * Patterns only fire when confident — a wrong hint is worse than none, so
 * anything unrecognized gets `hint: null` and the raw message stands alone.
 * Pure and React-free so it is trivially unit-testable.
 */

import { t, type Locale } from '../i18n';
import { splitStatements } from './db';
import { stripCommentsAndStrings } from '../components/pipelineStages';

export interface SqlHint {
  /** The engine's raw message — kept verbatim for accuracy. */
  message: string;
  /** Learner-facing guidance, or null when nothing confident applies. */
  hint: string | null;
}

/** Fixed syntactic order of SELECT-statement clauses (index = rank). */
const CLAUSE_ORDER = [
  'SELECT',
  'FROM',
  'WHERE',
  'GROUP BY',
  'HAVING',
  'ORDER BY',
  'LIMIT',
];

/** Common keyword typos → the keyword the learner meant. */
const KEYWORD_TYPOS: Record<string, string> = {
  SELEC: 'SELECT',
  SELCT: 'SELECT',
  SELCET: 'SELECT',
  SEELCT: 'SELECT',
  FORM: 'FROM',
  FRMO: 'FROM',
  WHRE: 'WHERE',
  WHER: 'WHERE',
  WEHR: 'WHERE',
  OREDR: 'ORDER',
  GRUOP: 'GROUP',
  GROUP: 'GROUP',
  LIMT: 'LIMIT',
  LMIT: 'LIMIT',
  JION: 'JOIN',
};

/**
 * First clause-order violation at parenthesis depth 0, if any: a clause that
 * ranks earlier than one already seen (e.g. WHERE after ORDER BY). Strings and
 * comments are stripped first, and subquery clauses never leak in, so a 'WHERE'
 * inside a value or a nested SELECT can never produce a bogus rule.
 */
function findClauseViolation(sql: string): { clause: string; before: string } | null {
  const s = stripCommentsAndStrings(sql).toUpperCase();
  const depthAt: number[] = new Array(s.length + 1);
  let depth = 0;
  for (let i = 0; i < s.length; i += 1) {
    depthAt[i] = depth;
    if (s[i] === '(') depth += 1;
    else if (s[i] === ')') depth = Math.max(0, depth - 1);
  }
  depthAt[s.length] = depth;

  const re = /\b(SELECT|FROM|WHERE|GROUP\s+BY|HAVING|ORDER\s+BY|LIMIT)\b/g;
  let m: RegExpExecArray | null;
  let maxRank = -1;
  let maxClause = '';
  while ((m = re.exec(s)) !== null) {
    if (depthAt[m.index] !== 0) continue;
    const name = m[1].replace(/\s+/g, ' ');
    const rank = CLAUSE_ORDER.indexOf(name);
    if (rank < maxRank) return { clause: name, before: maxClause };
    if (rank > maxRank) {
      maxRank = rank;
      maxClause = name;
    }
  }
  return null;
}

/** The token SQLite echoes in `near "X": syntax error`, or null. */
function nearToken(message: string): string | null {
  const m = /^near\s+"([^"]*)"/i.exec(message);
  return m ? m[1].trim().toUpperCase() : null;
}

/**
 * Build the display hint for a raw engine error about `sql`.
 *
 * @param sql - The statement text the engine was asked to compile/run.
 * @param message - The raw error message from sql.js.
 * @param locale - Locale for the localized guidance template.
 */
export function explainSqlError(sql: string, message: string, locale: Locale): SqlHint {
  const token = nearToken(message);

  // 1. Clause order — the classic "WHERE after ORDER BY" mistake (#62).
  if (token) {
    for (const stmt of splitStatements(sql)) {
      const violation = findClauseViolation(stmt);
      if (
        violation &&
        (violation.clause === token || violation.clause.split(' ')[0] === token)
      ) {
        return {
          message,
          hint: t('syntaxHintClause', locale)
            .replace('{clause}', violation.clause)
            .replace('{before}', violation.before),
        };
      }
    }
  }

  // 2. Misspelled keyword.
  if (token && KEYWORD_TYPOS[token]) {
    return {
      message,
      hint: t('syntaxHintTypo', locale).replace('{guess}', KEYWORD_TYPOS[token]),
    };
  }

  // 3. Unknown table / column → point at the Schema panel.
  const table = /^no such table:\s*(\S+)/i.exec(message);
  if (table) {
    return {
      message,
      hint: t('syntaxHintTable', locale).replace('{table}', table[1]),
    };
  }
  const column = /^no such column:\s*(\S+)/i.exec(message);
  if (column) {
    return {
      message,
      hint: t('syntaxHintColumn', locale).replace('{column}', column[1]),
    };
  }

  return { message, hint: null };
}