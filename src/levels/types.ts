/**
 * Level definition types for LearnSQL with trilingual support (fa, en, de).
 */

import type { WinCondition } from '../engine/types';
import type { Locale } from '../i18n';
import { DEFAULT_LOCALE } from '../defaultLocale';

export type { Locale };

/** Trilingual localization map. */
export type Localized =
  | string
  | {
      fa?: string;
      en?: string;
      de?: string;
      en_US?: string;
      [locale: string]: string | undefined;
    };

export interface DialogStep {
  /** Modal text (markdown-ish plain text). Can be array of strings or localized map. */
  type: 'modal' | 'demo';
  markdowns: string[] | { fa?: string[]; en?: string[]; de?: string[] };
  /** For `demo`: SQL shown / run before and after copy. */
  command?: string;
  beforeMarkdowns?: string[] | { fa?: string[]; en?: string[]; de?: string[] };
  afterMarkdowns?: string[] | { fa?: string[]; en?: string[]; de?: string[] };
  /** Optional schematic diagram matching cheat sheet style (e.g. 'inner-join', 'left-join', etc.) */
  diagram?: string;
}

/**
 * A display-only alternate solution, shown in the level-complete modal so
 * learners see that one goal rarely has exactly one query. Every alternative
 * is replayed against the goal by the test suite (altSolutions.test.ts), so
 * a broken alternative fails CI the same way a broken hint would.
 */
export interface AltSolution {
  /** One-line teaching note: how this solution differs (fa/en/de). */
  note: Localized;
  /** The alternative SQL — must satisfy the level's goal. */
  sql: string;
}

/**
 * One extra challenge inside a level. Challenges run **after** the level's
 * main goal, strictly in order, and each one starts from a fresh copy of the
 * level's own schema+seed data (so a goal computed on the seed always holds,
 * no matter what an earlier challenge mutated). A level counts as solved —
 * and is added to the solved set — only when its main goal and every
 * challenge are solved.
 */
export interface LevelChallenge {
  /** Stable id, unique within the level. */
  id: string;
  /** Short trilingual title (cleared modal, level list chip). */
  name: Localized;
  /** One-line mission for the editor comment; falls back to `name`. */
  task?: Localized;
  hint: Localized;
  goal: WinCondition;
  /** Reference solution — replayed against `goal` by challenges.test.ts. */
  solution: string;
  /** Optional pre-filled SQL (debug-style challenges). */
  initialSql?: string;
  /** This challenge's share of the level's ideal statement count. */
  golfPar?: number;
}

export interface Level {
  /** Stable id used in URLs and progress. */
  id: string;
  name: Localized;
  hint: Localized;
  /** DDL for the level database. */
  schema: string;
  /** Seed rows. */
  seed: string;
  /** Reference solution (used for golf par and `show solution`). */
  solution: string;
  /**
   * Optional SQL pre-filled into the editor when the level opens (below the
   * mission comment). Used by debugging levels that start from a broken
   * query the learner must fix.
   */
  initialSql?: string;
  goal: WinCondition;
  startDialog?: DialogStep[];
  /** SQL keywords / statements that error if used. */
  disabled?: string[];
  /** Statements that count toward golf (default: non-meta SQL). */
  golfPar?: number;
  /** Level difficulty (1 to 5 dots), matching learn-dvc standard. */
  difficulty?: 1 | 2 | 3 | 4 | 5;
  /** Other valid solutions for this level, revealed after clearing it. */
  altSolutions?: AltSolution[];
  /**
   * Optional extra challenges solved after the main goal (see
   * LevelChallenge). Levels without any keep the classic one-goal flow.
   */
  challenges?: LevelChallenge[];
}

export interface SequenceInfo {
  id: string;
  displayName: Localized;
  about: Localized;
  levels: Level[];
}

export function localize(text: Localized, locale: Locale = DEFAULT_LOCALE): string {
  if (typeof text === 'string') return text;
  if (locale === 'fa' && text.fa) return text.fa;
  if (locale === 'de' && text.de) return text.de;
  if (locale === 'en' && (text.en || text.en_US)) return text.en ?? text.en_US ?? '';
  return text[locale] ?? text.en ?? text.en_US ?? text.fa ?? text.de ?? Object.values(text)[0] ?? '';
}

export function resolveMarkdowns(
  lines?: string[] | { fa?: string[]; en?: string[]; de?: string[] },
  locale: Locale = DEFAULT_LOCALE,
): string[] {
  if (!lines) return [];
  if (Array.isArray(lines)) return lines;
  return lines[locale] ?? lines.en ?? lines.fa ?? lines.de ?? [];
}

/** The level's challenges (empty array when the level has none). */
export function levelChallenges(level: Level): LevelChallenge[] {
  return level.challenges ?? [];
}

/**
 * The challenge the learner is currently on. `challengeIdx` is 1-based over
 * `level.challenges`; 0 means the level's main goal (no challenge active).
 */
export function challengeAt(level: Level, challengeIdx: number): LevelChallenge | null {
  return levelChallenges(level)[challengeIdx - 1] ?? null;
}

/** The win condition currently being worked on (0 = the level's main goal). */
export function activeGoal(level: Level, challengeIdx: number): WinCondition {
  return challengeAt(level, challengeIdx)?.goal ?? level.goal;
}

/** The reference solution for the current challenge (0 = the level's own). */
export function activeSolution(level: Level, challengeIdx: number): string {
  return challengeAt(level, challengeIdx)?.solution ?? level.solution;
}

/** The hint for the current challenge (0 = the level's own hint). */
export function activeHint(level: Level, challengeIdx: number): Localized {
  return challengeAt(level, challengeIdx)?.hint ?? level.hint;
}

/** Optional pre-filled SQL for the current challenge (0 = `level.initialSql`). */
export function activeInitialSql(level: Level, challengeIdx: number): string | undefined {
  return challengeAt(level, challengeIdx)?.initialSql ?? level.initialSql;
}

/**
 * The mission comment for the current challenge in `locale`: the challenge's
 * `task` (or `name`), or — for the main goal — the level's dialog mission
 * (null when the level has none).
 */
export function activeTask(
  level: Level,
  challengeIdx: number,
  locale: Locale,
): string | null {
  const ch = challengeAt(level, challengeIdx);
  if (ch) return ch.task ? localize(ch.task, locale) : localize(ch.name, locale);
  return getLevelTask(level, locale);
}

/**
 * Ideal statement count for the whole level: the main goal's par plus every
 * challenge's par (each defaults to 1). Equals `level.golfPar ?? 1` for
 * levels without challenges.
 */
export function levelTotalPar(level: Level): number {
  const chs = levelChallenges(level);
  if (chs.length === 0) return level.golfPar ?? 1;
  return (level.golfPar ?? 1) + chs.reduce((sum, c) => sum + (c.golfPar ?? 1), 0);
}

/** Reduce inline markdown (code spans, bold/italic, links) to plain text. */
function stripInlineMarkdown(text: string): string {
  return text
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .trim();
}

/** The mission heading in each locale (fa/en/de), with or without the 🎯. */
const MISSION_HEADING_RE = /مأموریت|Challenge Objective|Ziel der Übung/;

/**
 * The level's mission / task — the prose challenge from the intro dialog
 * («مأموریت این مرحله» / «Challenge Objective» / «Ziel der Übung»), returned as
 * plain text (inline markdown stripped) so it can be shown as a SQL editor
 * comment. Returns null when the level has no startDialog mission.
 */
export function getLevelTask(level: Level, locale: Locale): string | null {
  for (const step of level.startDialog ?? []) {
    const lines = resolveMarkdowns(step.markdowns, locale);
    const h = lines.findIndex(
      (l) => l.trimStart().startsWith('##') && MISSION_HEADING_RE.test(l),
    );
    if (h === -1) continue;
    const task = lines
      .slice(h + 1)
      .map(stripInlineMarkdown)
      .filter(Boolean)
      .join(' ')
      .trim();
    if (task) return task;
  }
  return null;
}
