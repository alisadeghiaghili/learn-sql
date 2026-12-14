/**
 * LearnSQL application shell.
 *
 * Modes: sandbox (free play) and level challenges (goal compare).
 */

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { createDatabase, restoreDatabase, type LearnSqlDb } from './engine/db';
import { hideBootSplash } from './boot';
import { DEFAULT_LOCALE, LANG_STORAGE_KEY } from './defaultLocale';
import { checkWin } from './engine/compare';
import { computeStageRowCounts } from './engine/stageCounts';
import { explainSqlError, type SqlHint } from './engine/syntaxHelp';
import type { QueryResult, TableInfo, WinCheck } from './engine/types';
import { SqlError, type RunReport } from './engine/types';
import {
  getNextLevel,
  getLevel,
  ensureLevelsLoaded,
  shopSchema,
  shopSeed,
  type Level,
} from './levels';
import { localize } from './levels/types';
import {
  activeGoal,
  activeHint,
  activeInitialSql,
  activeSolution,
  activeTask,
  challengeAt,
  levelChallenges,
  levelTotalPar,
} from './levels/types';
import { LOCALES, type Locale, t } from './i18n';
import { translateEditorComments } from './editorLocale';
import { isolateLatinParentheticals } from './bidi';
import { parseConsoleLines, type MetaCommand } from './commands/meta';
import { SchemaPanel } from './components/SchemaPanel';
import { ResultGrid } from './components/ResultGrid';
import { PipelineBar } from './components/PipelineBar';
import { detectStages, type PipeStage } from './components/pipelineStages';
import { GoalPanel } from './components/GoalPanel';
import { LevelsModal } from './components/LevelsModal';
import { DialectModal } from './components/DialectModal';
import { transpile, type Dialect } from './engine/dialects';
import { WelcomeDialog, COFFEE_URL, COFFEEBEDE_URL, GITHUB_URL } from './components/WelcomeDialog';
import { LevelCompleteModal } from './components/LevelCompleteModal';
import { ChallengeClearedModal } from './components/ChallengeClearedModal';
import { SqlEditor, type SqlEditorHandle } from './components/SqlEditor';
import { SqlLogo } from './components/SqlLogo';
import { VisitorStat } from './components/VisitorStat';
import { launchConfetti, playFanfare } from './confetti';
import { UiGuideModal } from './components/UiGuideModal';
import { guideRegions } from './uiGuide';

type Mode =
  { kind: 'sandbox' } | { kind: 'level'; level: Level; intro: boolean; challengeIdx: number };

// Interaction-gated modals load on demand: DialogModal drags in the
// cheat-sheet diagrams (~56 KB of source) and PracticeModal the template
// library (~54 KB) — neither is needed to paint the sandbox, so keeping
// them out of the entry chunk cuts mobile boot parse cost substantially.
const DialogModal = lazy(() =>
  import('./components/DialogModal').then((m) => ({ default: m.DialogModal })),
);
const PracticeModal = lazy(() =>
  import('./components/PracticeModal').then((m) => ({ default: m.PracticeModal })),
);

/**
 * A database snapshot taken before a run: the raw exported SQL bytes plus the
 * seed statement count, so `undo` can pop exactly one run's worth of changes
 * (reset = pop back to the initial seed state).
 */
interface Snapshot {
  bytes: Uint8Array;
  seedStmts: number;
}

const SOLVED_KEY = 'learnsql.solved';
const GOLF_KEY = 'learnsql.golf';
const DRAFT_KEY = 'learnsql.drafts';
const HISTORY_KEY = 'learnsql.history';
/** Completed-challenge count per level id (multi-challenge levels). */
const CHALLENGES_KEY = 'learnsql.challenges';
const HISTORY_MAX = 50;

/** localStorage key for a mode's editor draft (#60). */
function draftKey(m: Mode): string {
  return draftKeyForLevel(
    m.kind === 'level' ? m.level : null,
    m.kind === 'level' ? m.challengeIdx : 0,
  );
}

/**
 * Draft key for a level at a given challenge index. The main goal (and every
 * level without challenges) keeps the historical `level:<id>` key; challenges
 * after it get their own `level:<id>#<idx>` drafts so a cleared challenge's
 * text never clobbers the next one's.
 */
function draftKeyForLevel(level: Level | null, challengeIdx: number): string {
  if (!level) return 'sandbox';
  return challengeIdx > 0 ? `level:${level.id}#${challengeIdx}` : `level:${level.id}`;
}

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage blocked (private mode / quota) — the value stays in memory
  }
}

/** Remember the in-progress editor text for one context (#60). */
function saveDraft(key: string, text: string): void {
  const drafts = loadJSON<Record<string, string>>(DRAFT_KEY, {});
  drafts[key] = text;
  saveJSON(DRAFT_KEY, drafts);
}

function loadDraft(key: string): string | null {
  return loadJSON<Record<string, string>>(DRAFT_KEY, {})[key] ?? null;
}

function loadSolved(): Set<string> {
  try {
    const raw = localStorage.getItem(SOLVED_KEY);
    return new Set<string>(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function saveSolved(ids: Set<string>): void {
  try {
    localStorage.setItem(SOLVED_KEY, JSON.stringify([...ids]));
  } catch {
    // storage blocked (private mode / quota) — progress stays in memory
  }
}

function loadGolf(): Record<string, number> {
  try {
    const raw = localStorage.getItem(GOLF_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function saveGolf(map: Record<string, number>): void {
  try {
    localStorage.setItem(GOLF_KEY, JSON.stringify(map));
  } catch {
    // storage blocked (private mode / quota) — scores stay in memory
  }
}

/**
 * Completed-challenge count per level id. A level's challenges are solved in
 * order; this count is where the learner resumes when the level is re-opened.
 */
function loadChallengeProgress(): Record<string, number> {
  return loadJSON(CHALLENGES_KEY, {} as Record<string, number>);
}

export function App() {
  const [mode, setMode] = useState<Mode>({ kind: 'sandbox' });
  const [db, setDb] = useState<LearnSqlDb | null>(null);
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [views, setViews] = useState<TableInfo[]>([]);
  const [result, setResult] = useState<QueryResult | null>(null);
  // Sandbox multi-statement runs show one labelled panel per statement (#77);
  // level mode keeps the single-result display.
  const [statementResults, setStatementResults] = useState<QueryResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cellMatches, setCellMatches] = useState<boolean[][] | undefined>();
  const [win, setWin] = useState<WinCheck | null>(null);
  const [solved, setSolved] = useState(false);
  const [locale, setLocale] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY) as Locale;
      if (saved === 'fa' || saved === 'en' || saved === 'de') return saved;
    } catch {
      // localStorage unavailable (private mode / blocked) — fall back to the default locale.
    }
    return DEFAULT_LOCALE;
  });
  const [editor, setEditor] = useState(() => {
    // Restore the sandbox draft across reloads (#60); first visit gets the
    // example. A restored draft keeps its app-generated comments in whatever
    // language they were written — re-localize them to the boot locale.
    const draft = loadDraft('sandbox');
    return draft != null
      ? translateEditorComments(draft, locale, null)
      : `${t('editorPlaceholder', locale)}SELECT * FROM customers;\n`;
  });
  const [history, setHistory] = useState<string[]>(() => loadJSON(HISTORY_KEY, [] as string[]));
  const [syntaxError, setSyntaxError] = useState<SqlHint | null>(null);
  const [showGoal, setShowGoal] = useState(true);
  const [showLevels, setShowLevels] = useState(false);
  const [showPractice, setShowPractice] = useState(false);
  const [showDialect, setShowDialect] = useState(false);
  // Dialect transpile layer (roadmap R16): the learner may write in any of
  // the five dialects; queries are rewritten to the SQLite subset before
  // execution. Persisted like the other preferences.
  const [dialect, setDialect] = useState<Dialect>(() => {
    try {
      const raw = localStorage.getItem('learnsql.dialect');
      if (raw === 'postgres' || raw === 'mysql' || raw === 'sqlserver' || raw === 'oracle') {
        return raw;
      }
    } catch {
      // storage blocked — stay on the default
    }
    return 'sqlite';
  });
  const [showHistory, setShowHistory] = useState(false);
  const [complete, setComplete] = useState<{ level: Level; next: Level | null } | null>(null);
  // Intermediate challenge celebration (multi-challenge levels): opened after
  // the app has already advanced to the next challenge.
  const [challengeCleared, setChallengeCleared] = useState<{
    done: number;
    total: number;
    nextName: string;
  } | null>(null);
  const [solvedIds, setSolvedIds] = useState<Set<string>>(() => loadSolved());
  const [golf, setGolf] = useState<Record<string, number>>(() => loadGolf());
  const [challengeProgress, setChallengeProgress] = useState<Record<string, number>>(() =>
    loadChallengeProgress(),
  );
  const [pipeActive, setPipeActive] = useState<Set<PipeStage>>(new Set());
  const [pipeCounts, setPipeCounts] = useState<Partial<Record<PipeStage, number>> | null>(null);
  const [statementsIssued, setStatementsIssued] = useState(0);
  const statementsRef = useRef(0);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [txOpen, setTxOpen] = useState(false);
  const [currentMatch, setCurrentMatch] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  // Has the learner had at least one failed attempt (SQL error or goal miss)
  // in the current level? Gates the Solution button.
  const [failedOnce, setFailedOnce] = useState(false);

  const changeLocale = useCallback((newLoc: Locale) => {
    setLocale(newLoc);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, newLoc);
    } catch {
      // localStorage unavailable — the language just won't persist across reloads.
    }

    setEditor((prev) => {
      const m = modeRef.current;
      return translateEditorComments(
        prev,
        newLoc,
        m.kind === 'level' ? m.level : null,
        m.kind === 'level' ? m.challengeIdx : 0,
      );
    });
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'fa' ? 'rtl' : 'ltr';
  }, [locale]);

  // Persist the executed-query history so it survives reloads (#60).
  useEffect(() => {
    saveJSON(HISTORY_KEY, history);
  }, [history]);

  // Persist the in-progress draft when the tab is closed or reloaded (#60).
  useEffect(() => {
    const onPageHide = () => saveDraft(draftKey(modeRef.current), editorRef.current);
    window.addEventListener('pagehide', onPageHide);
    return () => window.removeEventListener('pagehide', onPageHide);
  }, []);

  // Pre-execution syntax check (#61/#62): after a short typing pause, compile
  // the draft against the live engine without running it. The raw engine
  // message is shown verbatim, plus a localized guidance hint when one of the
  // confident patterns in explainSqlError applies.
  // Dialect-aware (roadmap R16): the draft is transpiled to the SQLite subset
  // first — the same rewrite Run applies — so dialect-correct queries (e.g.
  // SQL Server `TOP n`) never raise false errors while typing, and a blocked
  // construct shows the same teaching diagnostic Run would display.
  useEffect(() => {
    if (!db) return;
    const id = window.setTimeout(() => {
      const { sql, sqlHasCode } = parseConsoleLines(editor);
      if (!sqlHasCode) {
        setSyntaxError(null);
        return;
      }
      let checkSql = sql;
      if (dialect !== 'sqlite') {
        const tr = transpile(sql, dialect);
        if (tr.blocked) {
          setSyntaxError({ message: tr.blocked.message[locale], hint: null });
          return;
        }
        if (tr.transformed) checkSql = tr.sql;
      }
      const raw = db.validate(checkSql);
      setSyntaxError(raw ? explainSqlError(sql, raw, locale) : null);
    }, 500);
    return () => window.clearTimeout(id);
  }, [editor, db, locale, dialect]);

  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'code' | 'goal' | 'schema'>('code');
  const [insertNotice, setInsertNotice] = useState<string | null>(null);

  const [showWelcome, setShowWelcome] = useState(() => {
    try {
      return !new URLSearchParams(window.location.search).has('NODEMO');
    } catch {
      return true;
    }
  });
  const [showGuide, setShowGuide] = useState(false);

  const undoStack = useRef<Snapshot[]>([]);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const editorRef = useRef(editor);
  editorRef.current = editor;
  const failedOnceRef = useRef(false);
  failedOnceRef.current = failedOnce;
  // Winning-script statements accumulated across a level's challenges (the
  // golf score for multi-challenge levels is the sum, not the last script).
  // Reset at visit boundaries; preserved when advancing between challenges.
  const winStmtsRef = useRef(0);
  const dbRef = useRef<LearnSqlDb | null>(null);
  dbRef.current = db;
  const sqlEditorRef = useRef<SqlEditorHandle | null>(null);
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const supportMenuRef = useRef<HTMLDivElement | null>(null);
  const historyMenuRef = useRef<HTMLDivElement | null>(null);
  const navDrawerRef = useRef<HTMLDivElement | null>(null);
  const navToggleRef = useRef<HTMLButtonElement | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isLangOpen && !isSupportOpen && !isNavOpen && !showHistory) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (isLangOpen && langMenuRef.current && !langMenuRef.current.contains(target)) {
        setIsLangOpen(false);
      }
      if (isSupportOpen && supportMenuRef.current && !supportMenuRef.current.contains(target)) {
        setIsSupportOpen(false);
      }
      if (showHistory && historyMenuRef.current && !historyMenuRef.current.contains(target)) {
        setShowHistory(false);
      }
      if (
        isNavOpen &&
        navDrawerRef.current &&
        !navDrawerRef.current.contains(target) &&
        navToggleRef.current &&
        !navToggleRef.current.contains(target)
      ) {
        setIsNavOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLangOpen(false);
        setIsSupportOpen(false);
        setIsNavOpen(false);
        setShowHistory(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isLangOpen, isSupportOpen, isNavOpen, showHistory]);

  const refreshSchema = useCallback((database: LearnSqlDb) => {
    try {
      setTables(database.listTables());
      setViews(database.listViews());
    } catch {
      setTables([]);
      setViews([]);
    }
  }, []);

  const seedStatements = (seed: string): number => {
    const n = seed.split(';').filter((s) => s.trim().length > 0).length;
    return n;
  };

  const applySeed = useCallback(
    async (schema: string, seed: string, keepWinStmts = false) => {
      if (db) db.close();
      const next = await createDatabase(schema, seed);
      // Baseline snapshot: the freshly seeded database.
      const baseBytes = new Uint8Array(next.export());
      undoStack.current = [{ bytes: baseBytes, seedStmts: seedStatements(seed) }];
      setCanUndo(false);
      setDb(next);
      refreshSchema(next);
      setResult(null);
      setStatementResults(null);
      setPipeActive(new Set());
      setPipeCounts(null);
      setError(null);
      setErrorDetail(null);
      setCellMatches(undefined);
      setWin(null);
      setSolved(false);
      setCurrentMatch(false);
      setTxOpen(false);
      setFailedOnce(false);
      statementsRef.current = 0;
      setStatementsIssued(0);
      // Advancing to the next challenge re-seeds but must keep the visit's
      // accumulated counters; every other call starts a fresh visit.
      if (!keepWinStmts) winStmtsRef.current = 0;
    },
    [db, refreshSchema],
  );

  // Boot sandbox
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const database = await createDatabase(shopSchema, shopSeed);
      if (cancelled) {
        database.close();
        return;
      }
      // Baseline snapshot so the first Undo has somewhere to pop back to.
      undoStack.current = [{ bytes: new Uint8Array(database.export()), seedStmts: 0 }];
      setCanUndo(false);
      setDb(database);
      refreshSchema(database);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Dismiss the boot splash (index.html) the moment the engine is live, so
  // the first query the learner runs always reaches a ready database.
  useEffect(() => {
    if (!db) return;
    hideBootSplash();
    // The engine is live and the splash is going away: only NOW start
    // fetching the level registry, so it never competes with the boot
    // critical path (bundle parse + wasm) for bandwidth or CPU. The sandbox
    // is fully usable without it; anything that needs levels (LevelsModal,
    // `\level`, next-level suggestion) awaits `ensureLevelsLoaded()` itself.
    void ensureLevelsLoaded().catch(() => {
      // Chunk unavailable (offline mid-load); the next gate retries.
    });
  }, [db]);

  const enterLevel = useCallback(
    async (level: Level, withIntro: boolean) => {
      setComplete(null);
      setChallengeCleared(null);
      // Multi-challenge levels resume at the first challenge that is not
      // solved yet; a fully completed level replays from the main goal.
      const total = levelChallenges(level).length;
      const saved = challengeProgress[level.id] ?? 0;
      const resumeIdx = total > 0 && saved < total ? saved : 0;
      await applySeed(level.schema, level.seed);
      setMode({ kind: 'level', level, intro: withIntro, challengeIdx: resumeIdx });
      setShowGoal(true);
      setMobileTab('code');
      setPipeActive(new Set());
      setPipeCounts(null);
      // Seed the editor with the current mission as a comment (the prose
      // challenge, not the solution query); fall back to the name.
      // Debugging levels may also pre-fill a broken query via `initialSql`.
      const task = activeTask(level, resumeIdx, locale) ?? localize(level.name, locale);
      const prefillSql = activeInitialSql(level, resumeIdx)?.trim();
      const prefill = prefillSql ? `${prefillSql}\n` : '';
      // A saved draft from a previous visit wins over the fresh seed (#60);
      // its app-generated comments follow the current locale.
      const seeded = '-- ' + task + '\n' + prefill;
      const draft = loadDraft(draftKeyForLevel(level, resumeIdx));
      setEditor(draft != null ? translateEditorComments(draft, locale, level, resumeIdx) : seeded);
    },
    [applySeed, locale, challengeProgress],
  );

  const enterSandbox = useCallback(async () => {
    await applySeed(shopSchema, shopSeed);
    setMode({ kind: 'sandbox' });
    setMobileTab((prev) => (prev === 'goal' ? 'code' : prev));
    // Restore the sandbox draft across visits (#60); first visit gets the
    // example. App comments in a restored draft follow the current locale.
    const draft = loadDraft('sandbox');
    setEditor(
      draft != null
        ? translateEditorComments(draft, locale, null)
        : `${t('editorPlaceholder', locale)}SELECT * FROM customers;\n`,
    );
  }, [applySeed, locale]);

  const runSql = useCallback(
    async (sql: string) => {
      const db = dbRef.current;
      if (!db) return;

      // Light the pipeline from the learner's actual SQL (comments/strings
      // are ignored by detectStages). No artificial delay: the stages stay
      // lit as a reference while the result renders.
      setPipeActive(detectStages(sql));

      // Dialect transpile (roadmap R16): with a non-SQLite dialect active,
      // rewrite the query to the SQLite subset before executing it. Blocked
      // constructs surface as a clear diagnostic instead of a confusing
      // engine error. The conversion itself stays invisible to the learner —
      // they write in their chosen dialect; that is the whole point.
      let runText = sql;
      if (dialect !== 'sqlite') {
        const tr = transpile(sql, dialect);
        if (tr.blocked) {
          setFailedOnce(true);
          setError(tr.blocked.message[locale]);
          setErrorDetail(tr.blocked.token);
          setResult(null);
          setStatementResults(null);
          setCellMatches(undefined);
          setWin(null);
          setCurrentMatch(false);
          setPipeActive(new Set());
          setPipeCounts(null);
          return;
        }
        if (tr.transformed) {
          runText = tr.sql;
        }
      }

      // Snapshot the database before the run so Undo can pop back to exactly
      // this point (not to the level start).
      const prevBytes = new Uint8Array(db.export());
      const currentMode = modeRef.current;
      const seed = currentMode.kind === 'level' ? currentMode.level.seed : shopSeed;
      undoStack.current.push({ bytes: prevBytes, seedStmts: seedStatements(seed) });
      setCanUndo(true);

      let report: RunReport;
      try {
        report = db.run(runText);
      } catch (err) {
        const e = err as SqlError;
        const msg = e instanceof Error ? e.message : String(err);
        setFailedOnce(true);
        setError(msg);
        setErrorDetail(
          e.failedAt != null && e.failedAt > 1
            ? t('stmtFailedDetail', locale)
                .replace('{n}', String(e.failedAt))
                .replace('{s}', String(e.succeeded ?? 0))
            : null,
        );
        setResult(null);
        // Sandbox: keep the results of the statements that did succeed so
        // nothing is silently hidden (#77).
        setStatementResults(
          currentMode.kind === 'sandbox' && e.results && e.results.length > 0 ? e.results : null,
        );
        setCellMatches(undefined);
        setWin(null);
        setCurrentMatch(false);
        setPipeActive(new Set());
        setPipeCounts(null);
        // Refresh the schema anyway: earlier statements in the script may
        // have applied before the failing one.
        refreshSchema(db);
        setTxOpen(db.isInTransaction());
        return;
      }

      const res = report.result;
      setResult(res);
      // Sandbox only: one labelled panel per statement (#77). Level mode
      // keeps the single-result display used by the win check.
      setStatementResults(
        currentMode.kind === 'sandbox' && report.results.length > 1 ? report.results : null,
      );
      // Per-stage row counts for the pipeline badges: the prefixes of the
      // last statement are counted on the same database right after the run.
      // Never fatal — an unusual shape just means fewer badges.
      try {
        setPipeCounts(computeStageRowCounts(db, runText));
      } catch {
        setPipeCounts(null);
      }
      setError(null);
      setErrorDetail(null);
      statementsRef.current += report.succeeded;
      setStatementsIssued(statementsRef.current);

      // Remember the query for the up/down-arrow history (#60).
      const trimmed = sql.trim();
      if (trimmed) {
        setHistory((prev) =>
          prev[prev.length - 1] === trimmed ? prev : [...prev, trimmed].slice(-HISTORY_MAX),
        );
      }

      refreshSchema(db);
      setTxOpen(db.isInTransaction());

      // win check
      const m = modeRef.current;
      if (m.kind === 'level') {
        const goal = activeGoal(m.level, m.challengeIdx);
        let tableDump: QueryResult | null = null;
        if (goal.type === 'table') {
          try {
            tableDump = db.dumpTable(goal.table);
          } catch {
            tableDump = null;
          }
        }
        let check: WinCheck;
        if (goal.type === 'schema') {
          const missing = goal.tables.filter((tname) => !db.hasTable(tname));
          let colFail: string | null = null;
          if (missing.length === 0 && goal.columns) {
            for (const tname of goal.tables) {
              const info = db.listTables().find((ti) => ti.name === tname);
              const have = new Set((info?.columns ?? []).map((c) => c.name.toLowerCase()));
              const missingCols = (goal.columns[tname] ?? []).filter(
                (c) => !have.has(c.toLowerCase()),
              );
              if (missingCols.length > 0) {
                colFail = `Table "${tname}" is missing columns: ${missingCols.join(', ')}`;
                break;
              }
            }
          }
          check =
            missing.length > 0
              ? { solved: false, reason: `Missing tables: ${missing.join(', ')}` }
              : colFail
                ? { solved: false, reason: colFail }
                : { solved: true, reason: t('schemaGoalOk', locale) };
        } else {
          check = checkWin(goal, { lastResult: res, table: tableDump, sql });
        }
        setWin(check);
        setCellMatches(check.cellMatches);
        setCurrentMatch(check.solved);
        if (!check.solved) setFailedOnce(true);

        if (check.solved && !solved) {
          // Golf counts winning-script statements; multi-challenge levels
          // accumulate across their challenges (reset at visit boundaries).
          winStmtsRef.current += report.succeeded;
          const level = m.level;
          const total = levelChallenges(level).length;

          if (m.challengeIdx < total) {
            // Intermediate challenge cleared: persist progress, celebrate
            // briefly, then advance to the next challenge on a fresh copy of
            // the level's data. The cleared modal is pure celebration — the
            // app has already moved on by the time it opens.
            const doneCount = m.challengeIdx + 1;
            setChallengeProgress((prev) => {
              const next = { ...prev, [level.id]: doneCount };
              saveJSON(CHALLENGES_KEY, next);
              return next;
            });
            const nextCh = challengeAt(level, doneCount);
            setChallengeCleared({
              done: doneCount,
              total,
              nextName: nextCh ? localize(nextCh.name, locale) : '',
            });
            launchConfetti(1500);
            const carriedStatements = statementsRef.current;
            await applySeed(level.schema, level.seed, true);
            statementsRef.current = carriedStatements;
            setStatementsIssued(carriedStatements);
            setMode({ ...m, challengeIdx: doneCount });
            const task = activeTask(level, doneCount, locale) ?? localize(level.name, locale);
            const prefillSql = activeInitialSql(level, doneCount)?.trim();
            setEditor('-- ' + task + '\n' + (prefillSql ? `${prefillSql}\n` : ''));
            setShowGoal(true);
            setMobileTab('code');
          } else {
            setSolved(true);
            const id = level.id;
            setSolvedIds((prev) => {
              const next = new Set(prev);
              next.add(id);
              saveSolved(next);
              return next;
            });
            setGolf((prev) => {
              const count = winStmtsRef.current;
              const best = prev[id];
              const updated = { ...prev, [id]: best == null ? count : Math.min(best, count) };
              saveGolf(updated);
              return updated;
            });
            // The registry chunk is normally long since loaded (entering any
            // level gates on it); a practice-cleared level on a very slow
            // connection may not be — degrade to no "next level" suggestion
            // instead of breaking the completion flow.
            let nextLevel: Level | undefined;
            try {
              await ensureLevelsLoaded();
              nextLevel = getNextLevel(id);
            } catch {
              nextLevel = undefined;
            }
            setComplete({ level, next: nextLevel ?? null });
            launchConfetti(4500);
            playFanfare();
          }
        }
      } else {
        setWin(null);
        setCurrentMatch(false);
      }
    },
    [refreshSchema, solved, locale, dialect, applySeed],
  );

  const handleMeta = useCallback(
    async (cmd: MetaCommand) => {
      switch (cmd.kind) {
        case 'help':
          setShowWelcome(true);
          return;
        case 'levels':
          setShowLevels(true);
          return;
        case 'hint': {
          const m = modeRef.current;
          if (m.kind === 'level') {
            const hintText = localize(activeHint(m.level, m.challengeIdx), locale);
            if (hintText) {
              const prefix = t('commentHintPrefix', locale);
              const commentLines = hintText
                .split('\n')
                .map((line) => `-- ${prefix} ${line}`)
                .join('\n');
              setEditor((prev) => {
                if (prev.includes(commentLines)) return prev;
                return `${commentLines}\n\n${prev}`;
              });
            }
          }
          return;
        }
        case 'lesson': {
          const m = modeRef.current;
          if (m.kind === 'level') {
            setMode({ ...m, intro: true });
          }
          return;
        }
        case 'showGoal':
          setShowGoal(true);
          return;
        case 'hideGoal':
          setShowGoal(false);
          return;
        case 'showSolution': {
          const m = modeRef.current;
          if (m.kind === 'level') {
            // Same gate as the Solution button: no answer before the first
            // failed attempt.
            if (!failedOnceRef.current) return;
            // Confirm before clobbering a non-empty draft (#34).
            setEditor((prev) => {
              const draft = prev.trim();
              if (draft.length > 0) {
                const ok = window.confirm(t('solutionReplaceConfirm', locale));
                if (!ok) return prev;
              }
              return activeSolution(m.level, m.challengeIdx) + '\n';
            });
          }
          return;
        }
        case 'reset': {
          const m = modeRef.current;
          if (m.kind === 'level') {
            await applySeed(m.level.schema, m.level.seed);
          } else {
            await applySeed(shopSchema, shopSeed);
          }
          return;
        }
        case 'undo': {
          // Pop the last snapshot (undo one run). If only the baseline
          // remains, rebuild from the seed (same as Reset).
          const liveDb = dbRef.current;
          // The stack is [baseline, preRun1, preRun2, ...]. To undo the most
          // recent run, pop its pre-snapshot and restore *that* state (the DB
          // as it was just before that run).
          if (undoStack.current.length > 1 && liveDb) {
            const snap = undoStack.current.pop();
            if (!snap) return;
            const restored = restoreDatabase(snap.bytes);
            liveDb.close();
            setDb(restored);
            refreshSchema(restored);
            setResult(null);
            setStatementResults(null);
            setPipeActive(new Set());
            setPipeCounts(null);
            setError(null);
            setErrorDetail(null);
            setCellMatches(undefined);
            setWin(null);
            setCurrentMatch(false);
            setSolved(false);
            setTxOpen(false);
            setCanUndo(undoStack.current.length > 1);
            // Undoing a winning run also rewinds the visit's golf count.
            winStmtsRef.current = 0;
          } else {
            const m = modeRef.current;
            const schema = m.kind === 'level' ? m.level.schema : shopSchema;
            const seed = m.kind === 'level' ? m.level.seed : shopSeed;
            await applySeed(schema, seed);
          }
          return;
        }
        case 'sandbox':
          await enterSandbox();
          return;
        case 'setSeed': {
          // `set seed <n>` — replay a practice challenge with a chosen seed
          // from the editor: the same (template, seed) identity the practice
          // panel builds, so a learner can jump back to an earlier unsolved
          // challenge without opening the panel. Random generation stays the
          // default; this is the explicit-replay path.
          if (cmd.seed == null) {
            setError(t('setSeedUsage', locale));
            return;
          }
          // Practice modules load on demand (see the panel's onStart): the
          // template library must stay out of the boot-critical entry chunk.
          const [
            { buildChallenge },
            { challengeToLevel, parseChallengeId },
            { pushPracticeHistory },
          ] = await Promise.all([
            import('./practice/challenge'),
            import('./practice/mapLevel'),
            import('./practice/history'),
          ]);
          const m = modeRef.current;
          const identity = m.kind === 'level' ? parseChallengeId(m.level.id) : null;
          if (!identity) {
            setError(t('setSeedPracticeOnly', locale));
            return;
          }
          setError(null);
          const challenge = await buildChallenge(cmd.seed, identity.templateId);
          pushPracticeHistory({ templateId: identity.templateId, seed: cmd.seed });
          await enterLevel(challengeToLevel(challenge), true);
          return;
        }
        case 'level': {
          // The registry chunk may still be in flight on a slow connection.
          await ensureLevelsLoaded();
          const level = getLevel(cmd.id);
          if (level) {
            await enterLevel(level, false);
          }
          return;
        }
        case 'sql':
          await runSql(cmd.sql);
          return;
      }
    },
    [applySeed, enterLevel, enterSandbox, runSql, refreshSchema, locale],
  );

  // Run routes the editor through the meta-command parser: SQL runs as usual,
  // but typed meta commands (help, levels, hint, reset, undo, goal, solution,
  // lesson, sandbox, level <id>) are handled too — matching the "type help"
  // hint shown in the empty result state. Commands are recognized on their
  // own lines, so they keep working while the editor also holds seeded
  // content (the level's mission comment, the sandbox example query).
  const runEditor = useCallback(() => {
    // Keep the draft so a reload never loses what the learner typed (#60).
    saveDraft(draftKey(modeRef.current), editor);
    const { metas, sql, sqlHasCode } = parseConsoleLines(editor);
    if (metas.length === 0) {
      void runSql(sql);
      return;
    }
    if (sqlHasCode) void runSql(sql);
    void (async () => {
      for (const cmd of metas) {
        await handleMeta(cmd);
      }
    })();
  }, [editor, handleMeta, runSql]);

  // UI Guide tour: live regions to outline while the guide is briefly closed.
  const [tour, setTour] = useState<Set<string>>(new Set());
  const openGuide = useCallback(
    (focusId?: string) => {
      if (window.innerWidth <= 720) {
        if (focusId === 'schema') {
          setMobileTab('schema');
        } else if (focusId === 'goal') {
          setMobileTab('goal');
        } else if (focusId === 'pipeline' || focusId === 'editor' || focusId === 'result') {
          setMobileTab('code');
        }
      }
      const regions = guideRegions(locale);
      const selectors = (focusId ? regions.filter((r) => r.id === focusId) : regions).map(
        (r) => r.selector,
      );
      setTour(new Set(selectors));
    },
    [locale],
  );

  // Outline the selected live regions on screen for the duration of a tour,
  // then fade them back when the timer (or the guide) ends. The highlight is
  // a floating overlay box above everything: an outline painted on the region
  // itself follows the region's own stacking order, so sticky bars, dropdowns
  // and later siblings could cover it and the highlight would sink "under".
  useEffect(() => {
    if (tour.size === 0) return;
    const boxes: { el: HTMLDivElement; node: Element }[] = [];
    const track = (node: Element) => {
      const el = document.createElement('div');
      el.className = 'ui-tour-box';
      document.body.appendChild(el);
      boxes.push({ el, node });
    };
    const paint = () => {
      for (const { el, node } of boxes) {
        const r = node.getBoundingClientRect();
        el.style.left = `${r.left}px`;
        el.style.top = `${r.top}px`;
        el.style.width = `${r.width}px`;
        el.style.height = `${r.height}px`;
        el.style.display = r.width > 0 && r.height > 0 ? 'block' : 'none';
      }
    };
    tour.forEach((sel) => document.querySelectorAll(sel).forEach(track));
    paint();
    // Follow the regions while the tour is up (inner panels scroll too).
    window.addEventListener('scroll', paint, true);
    window.addEventListener('resize', paint);
    const id = window.setTimeout(() => setTour(new Set()), 3000);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('scroll', paint, true);
      window.removeEventListener('resize', paint);
      boxes.forEach(({ el }) => el.remove());
    };
  }, [tour]);

  const activeLevel = mode.kind === 'level' ? mode.level : null;
  const showIntro = mode.kind === 'level' && mode.intro;
  // Solution stays locked until the learner's first failed attempt in this
  // level (no exceptions); the sandbox has no solution to show at all.
  const solutionLocked = mode.kind === 'level' ? !failedOnce : true;

  const insertFromSchema = useCallback((name: string) => {
    if (sqlEditorRef.current) {
      sqlEditorRef.current.insertText(name, { smartSpace: true });
    } else {
      setEditor((e) => e + name);
    }
    if (window.innerWidth <= 720) {
      setInsertNotice(name);
      if (noticeTimerRef.current != null) window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = window.setTimeout(() => setInsertNotice(null), 1600);
    }
  }, []);

  return (
    <div className="app">
      <header className="toolbar">
        <div className="brand">
          <SqlLogo className="brand-logo" />
          <span>LEARN</span>SQL
        </div>
        <div className="level-title">
          {activeLevel
            ? isolateLatinParentheticals(localize(activeLevel.name, locale))
            : t('sandbox', locale)}
        </div>
        <div className="level-meta">
          {activeLevel
            ? `${t('golf', locale)}: ${statementsIssued}${golf[activeLevel.id] != null ? ` · ${t('best', locale)}: ${golf[activeLevel.id]}` : ''} · ${t('par', locale)}: ${levelTotalPar(activeLevel)}`
            : t('freePlay', locale)}
        </div>
        <div className="toolbar-actions">
          {/* Language dropdown matching learn-dvc */}
          <div className="lang-menu" ref={langMenuRef}>
            <button
              type="button"
              className="lang-btn"
              onClick={() => {
                setIsNavOpen(false);
                setIsLangOpen((o) => !o);
              }}
              aria-haspopup="menu"
              aria-expanded={isLangOpen}
              aria-label={t('language', locale)}
            >
              <span>{locale.toUpperCase()}</span>
              <span className="lang-caret" aria-hidden="true"></span>
            </button>
            <div
              className={`lang-dropdown ${isLangOpen ? 'is-open' : ''}`}
              role="menu"
              hidden={!isLangOpen}
            >
              {LOCALES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  className={`lang-option${locale === l.code ? ' on' : ''}`}
                  onClick={() => {
                    changeLocale(l.code);
                    setIsLangOpen(false);
                  }}
                  role="menuitem"
                  aria-checked={locale === l.code}
                >
                  <span>{l.label}</span>
                  <span style={{ opacity: 0.7, fontSize: 11 }}>{l.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Responsive nav toggle */}
          <button
            type="button"
            ref={navToggleRef}
            className="nav-toggle"
            onClick={() => {
              setIsLangOpen(false);
              setIsNavOpen((o) => !o);
            }}
            aria-label={t('menuLabel', locale)}
            aria-expanded={isNavOpen}
            aria-controls="nav-drawer"
          >
            <span className="nav-bars" aria-hidden="true"></span>
          </button>

          {/* Navigation buttons matching learn-dvc */}
          <div
            ref={navDrawerRef}
            className={`nav-drawer ${isNavOpen ? 'is-open' : ''}`}
            id="nav-drawer"
          >
            <button
              type="button"
              onClick={() => {
                setIsNavOpen(false);
                setShowLevels(true);
              }}
            >
              {t('levels', locale)}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsNavOpen(false);
                setShowPractice(true);
              }}
            >
              {t('practice', locale)}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsNavOpen(false);
                setShowDialect(true);
              }}
            >
              {t('dialect', locale)}
            </button>
            <button
              type="button"
              disabled={!activeLevel}
              title={!activeLevel ? t('sandboxNoGoal', locale) : undefined}
              onClick={() => {
                setIsNavOpen(false);
                void handleMeta({ kind: 'lesson' });
              }}
            >
              {t('lesson', locale)}
            </button>
            <button
              type="button"
              disabled={!activeLevel}
              title={!activeLevel ? t('sandboxNoGoal', locale) : undefined}
              onClick={() => {
                setIsNavOpen(false);
                if (activeLevel) {
                  if (window.innerWidth <= 720) {
                    setShowGoal(true);
                    setMobileTab('goal');
                  } else {
                    setShowGoal((g) => !g);
                  }
                }
              }}
            >
              {t('goal', locale)}
            </button>
            <button
              type="button"
              disabled={!activeLevel}
              title={!activeLevel ? t('sandboxNoGoal', locale) : undefined}
              onClick={() => {
                setIsNavOpen(false);
                void handleMeta({ kind: 'hint' });
                setMobileTab('code');
              }}
            >
              {t('hint', locale)}
            </button>
            <button
              type="button"
              disabled={!activeLevel || solutionLocked}
              title={
                !activeLevel
                  ? t('sandboxNoGoal', locale)
                  : solutionLocked
                    ? t('solutionLocked', locale)
                    : undefined
              }
              onClick={() => {
                setIsNavOpen(false);
                void handleMeta({ kind: 'showSolution' });
                setMobileTab('code');
              }}
            >
              {t('solution', locale)}
            </button>
            <button
              type="button"
              className="nav-btn-undo"
              disabled={!canUndo}
              title={!canUndo ? t('undoNothing', locale) : undefined}
              onClick={() => {
                setIsNavOpen(false);
                void handleMeta({ kind: 'undo' });
              }}
            >
              {t('undo', locale)}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsNavOpen(false);
                void handleMeta({ kind: 'reset' });
              }}
            >
              {t('reset', locale)}
            </button>
            <button
              type="button"
              className={`ghost${mode.kind === 'sandbox' ? ' is-active' : ''}`}
              disabled={mode.kind === 'sandbox'}
              onClick={() => {
                setIsNavOpen(false);
                void enterSandbox();
              }}
            >
              {t('sandboxBtn', locale)}
            </button>
            {/* Visitor count sits between Sandbox and Help, per product
                request — same toolbar grouping as the nav buttons. */}
            <VisitorStat locale={locale} />
            <button
              type="button"
              className="help-btn"
              onClick={() => {
                setIsNavOpen(false);
                setShowGuide(true);
              }}
              title={t('uiGuideTitle', locale)}
              aria-label={t('uiGuideTitle', locale)}
            >
              ?
            </button>

            <div className="drawer-meta-links">
              <a
                className="tb-link gh"
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                title={t('githubTitle', locale)}
                aria-label="GitHub repository"
              >
                <svg
                  className="gh-mark"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                  width="18"
                  height="18"
                >
                  <path
                    fill="currentColor"
                    d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"
                  />
                </svg>
              </a>
              <div className="support-menu" ref={supportMenuRef}>
                <button
                  type="button"
                  className="tb-link support support-btn"
                  onClick={() => setIsSupportOpen((o) => !o)}
                  aria-haspopup="menu"
                  aria-expanded={isSupportOpen}
                  aria-label={t('supportTitle', locale)}
                >
                  <span>{t('support', locale)}</span>
                  <span className="lang-caret" aria-hidden="true"></span>
                </button>
                <div
                  className={`support-dropdown ${isSupportOpen ? 'is-open' : ''}`}
                  role="menu"
                  hidden={!isSupportOpen}
                >
                  <a
                    className="support-option"
                    href={COFFEE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    title={t('buymeacoffeeTitle', locale)}
                    onClick={() => setIsSupportOpen(false)}
                  >
                    ☕ {t('buymeacoffeeTitle', locale)}
                  </a>
                  <a
                    className="support-option"
                    href={COFFEEBEDE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    title={t('coffeebedeTitle', locale)}
                    onClick={() => setIsSupportOpen(false)}
                  >
                    {t('coffeebedeTitle', locale)}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <nav className="mobile-tabs" aria-label="Mobile workspace navigation">
        <button
          type="button"
          className={`mobile-tab${mobileTab === 'code' ? ' active' : ''}`}
          onClick={() => setMobileTab('code')}
        >
          <span>{t('tabCode', locale)}</span>
          {error && <span className="tab-dot fail" aria-hidden="true" />}
        </button>
        {activeLevel && (
          <button
            type="button"
            className={`mobile-tab${mobileTab === 'goal' ? ' active' : ''}`}
            onClick={() => {
              setShowGoal(true);
              setMobileTab('goal');
            }}
          >
            <span>{t('tabGoal', locale)}</span>
            <span
              className={`tab-dot ${solved ? 'solved' : win ? 'fail' : 'idle'}`}
              aria-hidden="true"
            />
          </button>
        )}
        <button
          type="button"
          className={`mobile-tab${mobileTab === 'schema' ? ' active' : ''}`}
          onClick={() => setMobileTab('schema')}
        >
          <span>{t('tabSchema', locale)}</span>
          <span className="tab-badge">{tables.length}</span>
        </button>
      </nav>

      <div className="main" data-mobile-tab={mobileTab}>
        <section className="workbench">
          <PipelineBar active={pipeActive} counts={pipeCounts} solved={solved} locale={locale} />
          <div className="editor-wrap">
            <div className="editor-toolbar">
              <button type="button" className="primary" onClick={runEditor}>
                {t('runSql', locale)}
              </button>
              <button
                type="button"
                disabled={solutionLocked}
                title={
                  mode.kind === 'level'
                    ? solutionLocked
                      ? t('solutionLocked', locale)
                      : undefined
                    : t('sandboxNoGoal', locale)
                }
                onClick={() => void handleMeta({ kind: 'showSolution' })}
              >
                {t('solution', locale)}
              </button>
              {/* Query history (#60, #78): numbered list of executed queries;
                  click an entry to insert it at the caret, × deletes one,
                  Clear all (with confirmation) empties the list. The Up/Down
                  arrow keys walk the same list inside the editor. */}
              <div className="editor-history" ref={historyMenuRef}>
                <button
                  type="button"
                  className="ghost"
                  aria-haspopup="menu"
                  aria-expanded={showHistory}
                  onClick={() => setShowHistory((o) => !o)}
                >
                  {t('editorHistory', locale)}
                </button>
                <div
                  className={`editor-history-menu${showHistory ? ' is-open' : ''}`}
                  role="menu"
                  hidden={!showHistory}
                >
                  {history.length === 0 ? (
                    <div className="editor-history-empty">{t('historyEmpty', locale)}</div>
                  ) : (
                    <>
                      {[...history].reverse().map((entry, idx) => {
                        // Execution-order number (oldest kept = 1); the
                        // list itself stays newest-first.
                        const num = history.length - idx;
                        const historyIdx = history.length - 1 - idx;
                        return (
                          <div className="editor-history-item" key={historyIdx}>
                            <span className="editor-history-num">{num}</span>
                            <button
                              type="button"
                              role="menuitem"
                              className="editor-history-sql"
                              title={entry}
                              onClick={() => {
                                sqlEditorRef.current?.insertText(entry, {
                                  smartSpace: true,
                                });
                                setShowHistory(false);
                              }}
                            >
                              {entry}
                            </button>
                            <button
                              type="button"
                              className="editor-history-del"
                              aria-label={t('deleteHistoryEntry', locale)}
                              title={t('deleteHistoryEntry', locale)}
                              onClick={() =>
                                setHistory((prev) => prev.filter((_, j) => j !== historyIdx))
                              }
                            >
                              ×
                            </button>
                          </div>
                        );
                      })}
                      <button
                        type="button"
                        className="editor-history-clear"
                        onClick={() => {
                          if (window.confirm(t('confirmClearHistory', locale))) {
                            setHistory([]);
                          }
                        }}
                      >
                        {t('clearHistory', locale)}
                      </button>
                    </>
                  )}
                </div>
              </div>
              <span className="hint-text">{t('shortcutHint', locale)}</span>
            </div>
            <SqlEditor
              ref={sqlEditorRef}
              value={editor}
              onChange={setEditor}
              onRun={runEditor}
              tables={tables}
              placeholder={t('editorPlaceholder', locale)}
              locale={locale}
              history={history}
              dialect={dialect}
            />
            {syntaxError && (
              <div className="syntax-warn" role="status">
                <span className="syntax-warn-msg">⚠ {syntaxError.message}</span>
                {syntaxError.hint && (
                  <span className="syntax-warn-hint" dir="auto">
                    {syntaxError.hint}
                  </span>
                )}
              </div>
            )}
          </div>
          <ResultGrid
            result={result}
            statementResults={statementResults}
            cellMatches={cellMatches}
            error={error}
            errorDetail={errorDetail}
            locale={locale}
          />
          {txOpen && (
            <div
              className="tx-open-banner"
              role="status"
              dangerouslySetInnerHTML={{ __html: t('txOpenBanner', locale) }}
            />
          )}
        </section>

        <aside className="side-rail">
          {insertNotice && (
            <div className="insert-toast" role="status" aria-live="polite">
              + <code>{insertNotice}</code>
            </div>
          )}
          <GoalPanel
            level={activeLevel}
            win={win}
            visible={showGoal}
            currentMatch={currentMatch}
            cellMatches={cellMatches}
            goal={
              activeLevel && mode.kind === 'level'
                ? activeGoal(activeLevel, mode.challengeIdx)
                : undefined
            }
            challengeLabel={
              activeLevel && mode.kind === 'level' && mode.challengeIdx > 0
                ? t('challengeBadge', locale)
                    .replace('{n}', String(mode.challengeIdx))
                    .replace('{total}', String(levelChallenges(activeLevel).length))
                : undefined
            }
            locale={locale}
          />
          <SchemaPanel
            tables={tables}
            views={views}
            onInsertTableName={insertFromSchema}
            onInsertColumnName={insertFromSchema}
            locale={locale}
          />
        </aside>
      </div>

      <LevelsModal
        open={showLevels}
        solvedIds={solvedIds}
        golf={golf}
        challengesDone={challengeProgress}
        currentId={activeLevel?.id ?? null}
        onClose={() => setShowLevels(false)}
        onSelect={(id) => {
          const level = getLevel(id);
          setShowLevels(false);
          if (level) void enterLevel(level, true);
        }}
        locale={locale}
      />

      {showPractice && (
        <Suspense fallback={null}>
          <PracticeModal
            open={showPractice}
            solvedIds={solvedIds}
            onClose={() => setShowPractice(false)}
            onStart={(templateId, seed) => {
              setShowPractice(false);
              void (async () => {
                // Practice modules load on demand: challenge.ts statically
                // imports the 45 KB template library, so a static import here
                // would keep it in the boot-critical entry chunk. The panel
                // already validated the template/seed; build is fast (one
                // engine run) and deterministic for the identity.
                const [{ buildChallenge }, { challengeToLevel }, { pushPracticeHistory }] =
                  await Promise.all([
                    import('./practice/challenge'),
                    import('./practice/mapLevel'),
                    import('./practice/history'),
                  ]);
                const challenge = await buildChallenge(seed, templateId);
                pushPracticeHistory({ templateId, seed });
                await enterLevel(challengeToLevel(challenge), true);
              })();
            }}
            locale={locale}
          />
        </Suspense>
      )}

      <DialectModal
        open={showDialect}
        current={dialect}
        onClose={() => setShowDialect(false)}
        onSelect={(d) => {
          setDialect(d);
          try {
            localStorage.setItem('learnsql.dialect', d);
          } catch {
            // storage blocked — the choice stays in memory
          }
          setShowDialect(false);
        }}
        locale={locale}
      />

      {showIntro && activeLevel?.startDialog && (
        <Suspense fallback={null}>
          <DialogModal
            title={localize(activeLevel.name, locale)}
            steps={activeLevel.startDialog}
            locale={locale}
            onClose={() => {
              const m = modeRef.current;
              if (m.kind === 'level') setMode({ ...m, intro: false });
              setMobileTab('code');
            }}
          />
        </Suspense>
      )}

      {showWelcome && (
        <WelcomeDialog
          onClose={() => setShowWelcome(false)}
          onOpenLevels={() => {
            setShowWelcome(false);
            setShowLevels(true);
          }}
          locale={locale}
        />
      )}

      <UiGuideModal
        open={showGuide}
        onClose={() => setShowGuide(false)}
        onTour={openGuide}
        onReopen={() => setShowGuide(true)}
        locale={locale}
      />

      <ChallengeClearedModal
        open={challengeCleared !== null}
        done={challengeCleared?.done ?? 0}
        total={challengeCleared?.total ?? 0}
        nextName={challengeCleared?.nextName ?? ''}
        locale={locale}
        onClose={() => setChallengeCleared(null)}
      />

      <LevelCompleteModal
        open={complete !== null}
        level={complete?.level ?? null}
        next={complete?.next ?? null}
        commandsUsed={complete ? (golf[complete.level.id] ?? 0) : 0}
        solvedCount={solvedIds.size}
        locale={locale}
        onNext={() => {
          const nxt = complete?.next;
          setComplete(null);
          if (nxt) void enterLevel(nxt, true);
        }}
        onBrowse={() => {
          setComplete(null);
          setShowLevels(true);
        }}
        onClose={() => setComplete(null)}
      />
    </div>
  );
}
