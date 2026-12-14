/**
 * Meta command parsing (levels, hint, reset, undo, show goal, set seed, help).
 */

import { parseSeedText } from '../practice/seed';

export type MetaCommand =
  | { kind: 'help' }
  | { kind: 'levels' }
  | { kind: 'hint' }
  | { kind: 'reset' }
  | { kind: 'undo' }
  | { kind: 'showGoal' }
  | { kind: 'hideGoal' }
  | { kind: 'showSolution' }
  | { kind: 'lesson' }
  | { kind: 'sandbox' }
  | { kind: 'level'; id: string }
  /** `set seed <n>` — replay a practice challenge with a chosen seed.
   *  `seed: null` marks a missing/invalid argument (the caller reports it). */
  | { kind: 'setSeed'; seed: number | null }
  | { kind: 'sql'; sql: string };

/**
 * Match a single trimmed line against the known meta commands.
 *
 * @param trimmed - Line text with surrounding whitespace removed.
 * @returns The matched command, or null when the text is not a meta command.
 */
export function matchMetaCommand(trimmed: string): MetaCommand | null {
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  if (lower === 'help' || lower === '?') return { kind: 'help' };
  if (lower === 'levels') return { kind: 'levels' };
  if (lower === 'hint') return { kind: 'hint' };
  if (lower === 'reset') return { kind: 'reset' };
  if (lower === 'undo') return { kind: 'undo' };
  if (lower === 'show goal' || lower === 'goal') return { kind: 'showGoal' };
  if (lower === 'hide goal') return { kind: 'hideGoal' };
  if (lower === 'show solution' || lower === 'solution') {
    return { kind: 'showSolution' };
  }
  if (lower === 'objective' || lower === 'lesson') return { kind: 'lesson' };
  if (lower === 'sandbox') return { kind: 'sandbox' };

  // `set seed <n>` — replay a practice challenge with a chosen seed. The
  // argument accepts Persian/Arabic-Indic digits; an invalid or missing
  // argument yields seed: null so the caller can report a usage error
  // instead of the line falling through to SQL.
  const setSeedMatch = /^set\s+seed\b(.*)$/i.exec(trimmed);
  if (setSeedMatch) {
    return { kind: 'setSeed', seed: parseSeedText(setSeedMatch[1] ?? '') };
  }

  const levelMatch = /^(?:level\s+)?([a-z0-9][a-z0-9-]*)$/i.exec(trimmed);
  if (levelMatch && !/^(select|with|insert|update|delete|create|pragma|explain|drop|alter)/i.test(trimmed)) {
    // bare id like "intro-where" or "level intro-where"
    if (/^(level\s+)/i.test(trimmed) || trimmed.includes('-')) {
      return { kind: 'level', id: levelMatch[1].toLowerCase() };
    }
  }

  const levelCmd = /^level\s+(.+)$/i.exec(trimmed);
  if (levelCmd) {
    return { kind: 'level', id: levelCmd[1].trim().toLowerCase() };
  }

  return null;
}

/**
 * Classify a console line as meta command or SQL.
 *
 * @param input - Raw console text.
 * @returns Parsed command.
 */
export function parseConsoleInput(input: string): MetaCommand {
  const trimmed = input.trim();
  if (!trimmed) return { kind: 'sql', sql: '' };
  return matchMetaCommand(trimmed) ?? { kind: 'sql', sql: trimmed };
}

export interface ConsoleParse {
  /** Meta commands found on their own lines, in order. */
  metas: MetaCommand[];
  /** Everything that is not a meta-command line, in order. */
  sql: string;
  /** True when `sql` holds at least one non-comment, non-blank character. */
  sqlHasCode: boolean;
}

/**
 * Parse an editor buffer line by line: a line that is exactly a meta command
 * (outside string literals and comments) becomes a command, and every other
 * line stays SQL. This lets typed commands work alongside the seeded editor
 * content — the level's mission comment or the sandbox example query — so the
 * "type help" hint in the empty result state always holds.
 *
 * @param input - Raw editor buffer.
 * @returns Commands, remaining SQL, and whether that SQL has executable code.
 */
export function parseConsoleLines(input: string): ConsoleParse {
  const metas: MetaCommand[] = [];
  let sql = '';
  let sqlHasCode = false;
  let line = '';
  // True while the current line has not entered (or left) a string/comment.
  let lineClean = true;
  // Non-blank, non-comment characters seen on the current line.
  let lineHasCode = false;
  let inLine = false;
  let inBlock = false;
  let quote: '' | "'" | '"' | '`' = '';

  const flush = () => {
    const meta = lineClean ? matchMetaCommand(line.trim()) : null;
    if (meta) {
      metas.push(meta);
    } else {
      sql += `${line}\n`;
      if (lineHasCode) sqlHasCode = true;
    }
    line = '';
    lineClean = true;
    lineHasCode = false;
  };

  const n = input.length;
  let i = 0;
  while (i < n) {
    const c = input[i];
    const c2 = i + 1 < n ? input[i + 1] : '';

    if (inLine) {
      line += c;
      if (c === '\n') {
        inLine = false;
        flush();
      }
      i += 1;
      continue;
    }
    if (inBlock) {
      lineClean = false;
      line += c;
      if (c === '*' && c2 === '/') {
        line += '/';
        i += 2;
        inBlock = false;
        continue;
      }
      i += 1;
      continue;
    }
    if (quote) {
      // Inside a quoted literal: the text is data, never a command.
      lineClean = false;
      lineHasCode = true;
      line += c;
      if (c === quote && c2 === quote) {
        line += quote;
        i += 2;
        continue;
      }
      if (c === quote) quote = '';
      i += 1;
      continue;
    }
    if (c === '\n') {
      flush();
      i += 1;
      continue;
    }
    if (c === '-' && c2 === '-' && (i === 0 || /\s/.test(input[i - 1]))) {
      // Line comment, only after whitespace / at start (not `balance - 100`).
      inLine = true;
      lineClean = false;
      line += c;
      i += 1;
      continue;
    }
    if (c === '/' && c2 === '*') {
      inBlock = true;
      lineClean = false;
      line += c;
      i += 1;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') {
      quote = c;
      lineClean = false;
      lineHasCode = true;
      line += c;
      i += 1;
      continue;
    }
    if (!/\s/.test(c)) lineHasCode = true;
    line += c;
    i += 1;
  }
  flush();

  return { metas, sql, sqlHasCode };
}