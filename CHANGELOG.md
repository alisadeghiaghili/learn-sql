# Changelog

All notable changes to LearnSQL are documented here.

## [Unreleased]

## [0.3.8] - 2026-12-15

### Changed

- **The dialect modal no longer describes how execution works** — the
  intro no longer says the app converts queries behind the scenes, and
  the "the execution engine is always …" note paragraph is gone
  entirely (its i18n keys were removed from fa/en/de; the parity guard
  stays green). The picker now says only what the learner does: pick a
  dialect, write each level in that database's syntax, get checked. The
  level content and the dialect tour still teach SQLite as one of the
  dialects — that is course material, not an implementation claim.

## [0.3.7] - 2026-12-14

### Changed

- **The SQLite picker note no longer states the app's own engine** — the
  0.3.6 note opened with "the engine this app runs on", cutting against
  the stack-neutral splash of 0.3.5. The note now describes SQLite on
  its own merits: lightweight, serverless, single-file, the embedding
  standard for browsers/mobile/IoT, and the most widely deployed
  database in the world. Trilingual (fa/en/de); the parity guard stays
  green.

## [0.3.6] - 2026-12-14

### Added

- **`set seed <n>` replays a practice challenge from the editor** — random
  generation stays the default, but a learner who wants to go back to an
  earlier challenge they could not solve no longer depends on "My
  challenges" (capped at 12 entries) or on remembering where the seed row
  is: typing `set seed <n>` inside a practice challenge rebuilds that
  challenge's exact identity (`practice:<template>:<n>`) with the chosen
  seed — the same deterministic path the panel's seed input takes — and
  records it in the history. Outside a practice challenge (or with a bad
  argument) it reports a trilingual usage error instead of running SQL. The
  command is documented in the welcome dialog's command list (fa/en/de).

### Fixed

- **The seed input accepts Persian-Indic and Arabic-Indic digits** — the
  default locale types ۰-۹, but `Number('۱۲۳')` is `NaN`, so a noted-down
  seed could not be replayed through the panel's input. Seed parsing moved
  to a shared `practice/seed.ts` (`normalizeDigits` + `parseSeedText`,
  range 1–999999) now used by both the panel and the new `set seed`
  command; parser tests pin ASCII/Persian/Arabic digits and the reject
  cases.

### Changed

- **The dialect picker names each database once, with a why-it-matters
  note** — every row used to show the human label and the raw id side by
  side (`PostgreSQL` / `postgres`), repeating the same name. Each row now
  shows the name a single time and, below it, a short trilingual note on
  why that database matters: SQLite (the engine this app runs on —
  serverless, embedded), PostgreSQL (the professional open-source default),
  MySQL (the web's backbone), SQL Server (Microsoft's enterprise database,
  T-SQL), Oracle (the enterprise giant). The rows carry their own
  `.dialect-row` styling so the practice-template level-rows are
  untouched; five new i18n keys are covered by the parity guard across
  fa/en/de.

## [0.3.5] - 2026-12-14

### Changed

- **Boot splash no longer names the stack** — the loading sequence said
  "SQLite/WASM engine" and booted with an `--engine sqlite-wasm` flag; it
  now reads as a generic interactive session ("learning engine ready",
  `init learnsql --mode interactive`). The engine asset and its loader
  chunk are also built under opaque filenames (`assets/e-<hash>.*`) so
  view-source and the network tab no longer advertise `sql-wasm`.

## [0.3.4] - 2026-12-14

### Fixed

- **Foreign row-limiting syntax is diagnosed instead of silently
  accepted** — an owner audit (`LIMIT 10` under the SQL Server dialect
  raised no error while typing) exposed a whole family of holes: an engine
  probe showed SQLite *executes* `LIMIT n` and `LIMIT m, n`, so those
  shapes fell through every dialect rule and ran under SQL Server /
  Oracle / PostgreSQL, letting learners practise one dialect's clause
  while believing they wrote another's. `TOP n` under PG/MySQL/Oracle and
  `FETCH FIRST` under MySQL did at least error, but with a raw engine
  message. The new `ruleForeignSyntax` (run first, on the pre-conversion
  text, so a rule never flags the `LIMIT` its own `TOP` conversion
  produced) blocks all five foreign shapes with trilingual teaching
  diagnostics naming the equivalent. The contract sharpens: SQLite syntax
  is still never *rewritten* (the 111-solution identity property holds),
  but dialect-foreign row limiting is no longer silently accepted — the
  live check and Run agree. A 21-case audit matrix, the updated property
  test, and two App-level live-check regressions pin it (678 passing).

## [0.3.3] - 2026-12-14

### Changed

- **The practice panel now leads with the seed row** — the seed input and
  the "New challenge" button sat *below* the whole template picker, so a
  learner scrolled past the entire library without ever seeing that a seed
  builds the challenge. The seed row moved to the top of the panel with a
  trilingual hint under it: changing the seed changes the data and the
  problem, and noting the seed (or reopening the challenge from "My
  challenges") keeps it reproducible. A DOM-order guard test pins the new
  layout in `PracticeModal.test.tsx` (654 passing).

## [0.3.2] - 2026-12-14

### Fixed

- **The live pre-execution syntax check is now dialect-aware** — the
  typing-pause check (#61) compiled the raw draft straight against SQLite,
  so dialect-correct T-SQL such as `SELECT TOP 20 * FROM customers;` was
  flagged with `near "20": syntax error` while typing, even though Run
  transpiled it to `LIMIT 20` and executed it fine. The check now runs the
  same `transpile()` rewrite Run applies before `db.validate`, and a blocked
  construct shows the same trilingual teaching diagnostic Run displays
  instead of a raw engine error. Three regression tests (653 passing).

## [0.3.1] - 2026-12-14

### Changed

- **Mobile boot: code-split the bundle and preload the WASM engine (#110)** —
  the app shipped as a single 909 KB JS chunk (306 KB gzipped) holding all
  111 levels (~590 KB of source), the cheat-sheet diagrams, and the practice
  template library, so a phone downloaded and parsed all of it before the
  sandbox could paint, and the 672 KB `sql-wasm.wasm` only started arriving
  after that parse. The level registry moved to a lazy chunk
  (`src/levels/all.ts`) behind the `ensureLevelsLoaded()` facade
  (`src/levels/index.ts`): the fetch starts only after the SQL engine is
  live, the sync accessors (`getLevel`, `getSequences`, `getNextLevel`, …)
  throw until it lands so a missed gate fails loudly, and `LevelsModal`
  shows a trilingual "Loading levels…" line meanwhile. `DialogModal` +
  cheat-sheet diagrams and `PracticeModal` + template library became
  `React.lazy`, gated on the state that opens them. A build-time
  `preload-wasm` plugin injects the hashed wasm URL into `index.html` as
  `<link rel="preload" as="fetch" crossorigin="anonymous">` — the crossorigin
  attribute is load-bearing: sql.js loads through
  `WebAssembly.instantiateStreaming`, and without it Chromium does not match
  the preload and the engine downloads twice (measured with a resource-timing
  probe). `LEVEL_COUNT` (111) is now a static export pinned by
  `coverage.test.ts`, so the boot-time dialogs no longer need the registry.
  The entry chunk drops to 353 KB (122 KB gzipped). Measured under a Pixel 5
  emulation with 4× CPU throttling and 8 Mbit/30 ms against the
  production-hardened build (BLA balanced + weave decoys, the exact deploy
  pipeline): engine-ready boot 6.32 s → 4.77 s (−24%), boot-critical JS
  3.4 MB → 2.1 MB (−39%); the unprotected build measures 3.37 s → 2.52 s
  under the same profile. The total hardened artifact grows from 4.2 MB to
  4.5 MB (BLA's decoy overhead is per file and the build now emits more
  chunks) — a deliberate trade: the boot path shrank while the lazily-loaded
  content grew the total. `scripts/perf-boot.mjs` is the measurement harness.

## [0.3.0] - 2026-12-12

### Added

- **Practice challenges** — an unlimited, stable, shareable practice mode:
  each challenge is built from a seed + template (mulberry32 PRNG), the goal
  is computed at runtime by running the template's reference solution on the
  generated shop, and the challenge identity `practice:<template>:<seed>`
  stays identical forever — share the seed to solve the same challenge with
  someone else. A trilingual Practice modal (template picker, seed input,
  "My challenges" history, newest-first, deduped, capped) reuses the level
  runner unchanged (#98).
- **Content-audit pass: 111 levels** — every level now carries an explicit
  difficulty (1–5) pinned by `ramp.test.ts`; six depth-short topics closed
  (window percentile/FRAME EXCLUDE/FILTER, AFTER UPDATE OF + WHEN triggers,
  BCNF modeling, ANALYZE + covering indexes, the lost-update isolation story,
  a dialect-portability lesson); two new sequences — JSON (`json_extract`,
  `json_each`) and SQL security (UNION injection, login bypass,
  parameter-binding defense); a graduation dialog in the final level pointing
  beyond the course (real PostgreSQL, stored procedures, GRANT, real
  concurrency). All engine probes verified against the live sql.js before
  writing the levels (#98).

### Changed

- **Much faster first load** — the deploy hardening step now runs at `balanced`
  intensity instead of `bankrupt`: BLA scores them identically (defenseScore
  92/88), but the JS artifact shrinks from 38 MB to 2.9 MB (5.4 MB → 0.54 MB
  on the wire), cutting the production boot from a measured ~17.5 s to roughly
  2–3 s on slow connections, where wire size dominates. (An intermediate
  `maximum` run measured 15.9 s — its 29 MB artifact compresses to nearly the
  same wire size as bankrupt — and was rejected on that data.) The boot
  splash's minimum visible time also drops from 800 ms to 350 ms, so a fast
  build is no longer held behind a splash whose job is done (#96, #97).
- The boot splash's version is injected from `package.json` at build time
  (`__APP_VERSION__` placeholder), so it can never drift from the package
  version (#95).

### Fixed

- The Practice modal's seed input background matched the page (`--base`)
  instead of standing out as a raised patch around the caret (#99).
- The sandbox result area background matches the page: with stacked statement
  panels the `--panel` results region read as a large mismatched light block
  under the dark workbench; it is now transparent over the workbench's
  `--base` (#100).

## [0.2.0] - 2026-12-12

### Added

- **Post-harden smoke gate in the deploy workflow** — CI hardens the bundle
  with BLA (bankrupt intensity + weave decoys) only after the tests ran, so
  nothing verified the hardened artifact itself. `scripts/smoke.mjs` is revived
  (fixed stale selectors, added a self-hosting `--dir` mode, wired as
  `npm run smoke`) and the deploy workflow now runs it headless against the
  hardened `dist`, failing the deploy unless the session opens in English
  (#88), the SQL engine boots, a query returns rows, and no page errors occur.
  Resolves TODO A4.
- **Alternative solutions in the level-complete modal** — clearing a level can
  reveal 1–2 other valid solutions, each with a trilingual note on how it
  differs from the reference (`Level.altSolutions`). First batch covers
  `rep-pivot` (`COUNT(*) FILTER` vs `SUM(CASE)`), `rep-group-concat` (direct
  join), `rep-dedup` (correlated delete without window functions),
  `win-running` (correlated-subquery running total — the pre-window era
  technique), `capstone-report` (correlated `COUNT` instead of LEFT JOIN), and
  `mod-migrate` (`ROW_NUMBER()` id assignment). New
  `altSolutions.test.ts` replays every alternative through the engine against
  its goal and pins the content rules (trilingual notes, no duplicates).
- **Terminal-style boot splash** — while the page loads, a self-contained
  boot sequence (staggered log lines, shimmer progress bar, blinking cursor,
  the SQL logo with its glow) paints from `index.html` before the JS bundle,
  fonts, and wasm arrive, so there is never a blank flash. It is statically
  English on every boot (the #88 English-default policy; the saved-language
  splash localization it replaced was removed), and fades out once the SQL
  engine is live
  (`src/boot.ts`, with a minimum visible time so fast loads do not flicker);
  a fallback timer guarantees a failed engine load can never wedge the page
  behind the splash. Honors `prefers-reduced-motion`.
- **Per-stage row counts in the query pipeline** — after a successful run,
  every row-changing stage (FROM, JOIN, WHERE, GROUP, HAVING, DISTINCT) shows
  a badge with the number of rows flowing out of it, making fan-out, filtering,
  and grouping visible as numbers. The counters wrap each stage's prefix of
  the query in `SELECT COUNT(*)` and run it on the same database
  (`engine/stageCounts.ts`); depth-0 clause scanning ignores subquery/CTE
  bodies, comments, and string literals, top-level `UNION` queries and
  non-SELECT statements gracefully get no badges, and a prefix that fails on
  its own is skipped. Badges clear on failed runs, reset, undo, and level
  changes. New `stageCounts.test.ts` (scanner/builder units + shop-schema
  integration + a no-throw replay of every level solution).
- **Curriculum expansion: 89 → 97 levels across 21 sequences** — three new
  sequences covering the advanced corners a curriculum review found missing:
  - **New sequence 19 — Reporting Patterns** (4 levels): the four shapes of
    real-world reports — the conditional-aggregation pivot (`rep-pivot`),
    `GROUP_CONCAT` string folding with a deterministic order via a correlated
    subquery (`rep-group-concat`), keep-latest-per-group cleanup with window
    ranking + `DELETE` (`rep-dedup`), and month-over-month growth with `LAG`
    over an aggregated CTE (`rep-growth`).
  - **New sequence 20 — Trigger Automation** (2 levels): `CREATE TRIGGER` with
    an AFTER INSERT audit log built from `NEW.*` (`trig-audit`) and a derived
    counter the database keeps in sync (`trig-stock`) — the first levels whose
    reference solution contains a trigger body.
  - **New sequence 21 — Data Modeling & Normalization** (2 levels): decomposing
    a denormalized table into 3NF while naming the update/insert/delete
    anomalies (`mod-anomaly`, schema goal), and migrating legacy data with
    `INSERT ... SELECT` name→id lookups (`mod-migrate`).
  - **Engine: `splitStatements` now keeps trigger bodies whole** — the `;`
    inside `CREATE TRIGGER ... BEGIN ... END` no longer splits the statement
    (a standalone `BEGIN` still opens a transaction; `END IF` does not close
    the body). New `split.test.ts` cases pin both behaviors.
- **Curriculum expansion: 62 → 89 levels across 18 sequences** — twenty-seven
  new levels closing the gaps found in a critical curriculum audit:
  - **New content in existing sequences:** fan-out-aware join + aggregate
    (`joins-fanout`), anti-join (`joins-antijoin`), cardinality & junction
    tables (`joins-cardinality`), `COUNT(*)` vs `COUNT(col)` vs
    `COUNT(DISTINCT col)` (`groups-count-null`), multi-column `GROUP BY`
    (`groups-multi`), `OFFSET`/pagination (`intro-offset`), `RETURNING`
    (`dml-returning`), foreign keys + `PRAGMA foreign_keys` + `CASCADE`
    (`dml-fk-cascade`), sargable predicates (`perf-sargable`), framed moving
    averages / `NTILE` / `FIRST_VALUE` (`win-movavg`, `win-ntile`,
    `win-firstvalue`), and the SELECT-before-mutation habit
    (`dml-select-first`).
  - **New sequence 15 — Debugging** (5 levels): broken queries pre-filled via
    the new `Level.initialSql` field that run but answer wrongly (`= NULL`,
    LEFT JOIN degraded by `WHERE`, `NOT IN` + NULL, fan-out-inflated `SUM`,
    `LIMIT` without `ORDER BY`).
  - **New sequence 16 — Predict the Result** (3 levels): a new `predict` win
    condition — the query is given, the learner writes `-- predict: <rows>`
    before running and is scored against the real row count.
  - **New sequence 17 — Capstone** (3 levels): design the blog schema from a
    written spec (schema goal), the author/comment report combining LEFT JOIN
    with NULL-aware `COUNT`, and N:M tag counts from the junction table.
  - **New sequence 18 — Dialect Tour** (3 levels): string concatenation,
    date formatting, and auto-increment keys, with MySQL/PostgreSQL/SQL
    Server equivalents in the lesson dialogs.
- **The lesson/intro dialog has a Close button** — the multi-step dialog that
  opens when you enter a level (the «مأموریت این مرحله / Challenge Objective /
  Ziel der Übung» intro) can now be dismissed at any step via a **Close** button
  in its header, so you can skip reading it to the end and go straight to the
  editor. Closing keeps you in the level (same as finishing it), and it mirrors
  the Levels dialog's close button.
- **Three new levels** (G4) — `NOT LIKE` (`filters-not-like`), `DISTINCT`
  (`filters-distinct`), and `IFNULL` / multi-arg `COALESCE` (`fn-ifnull`), each
  trilingual with a concept-style hint and a `requires` statement gate. The
  curriculum is now **62 levels** (Filtering Rows 3→5, Functions & CASE 9→10).
- **Friendly SQL error messages** (C5) — common SQLite messages (`no such
  column`, `no such table`, `UNIQUE constraint failed`, `near "…": syntax
  error`, `misuse of aggregate`, …) map to a short plain explanation plus a hint
  in fa/en/de, with the raw engine message kept below. New
  `engine/sqlErrors.ts` + `sqlErrors.test.ts`; rendered by `ResultGrid`.
- **Issue & PR templates + `CONTRIBUTING.md`** (A7) — bug-report / level-feedback
  / translation issue forms, a PR checklist, and a contribution guide (commit
  and branch conventions, trilingual rules, level-authoring rules).
- **ESLint + Prettier** (A3) — flat-config ESLint (`typescript-eslint`,
  `react-hooks`, `react-refresh`) with a `lint` script wired into CI, plus
  Prettier config and `format` / `format:check` scripts. All pre-existing lint
  errors were fixed (empty `catch` blocks now explain themselves, `prefer-const`,
  a missing `refreshSchema` dependency, and the pipeline's pure detection logic
  moved to `pipelineStages.ts` so the component file exports only the component).
- **`engines: node >= 22`** (I7) in `package.json`, matching CI, and an exact
  **level-count test** (B3) — `coverage.test.ts` now pins `toBe(62)` so the
  README number cannot silently drift again.
- **Component DOM tests** (B6) — jsdom + Testing Library are set up (a per-file
  `@vitest-environment jsdom` docblock keeps the engine tests on `node`), with
  the first DOM coverage for `ResultGrid`, `SchemaPanel`, `DialogModal`, and
  `GoalPanel`: friendly-error rendering (C5), the schema rail's
  views/indexes/constraints (#31), the markdown fixes (#37), the goal panel's
  current-run solved state (#33), and an LTR-grid check for Persian mode. An
  `App.tsx` integration test remains a follow-up.
- **Regression tests** — `split.test.ts` (statement splitter), `pipeline.test.ts`
  (`detectStages` ignores comments/strings), `requires.test.ts` (the statement
  gate blocks constants and accepts reference solutions), and per-level solution
  replay in `hints.test.ts`.
- **Support menu** — the toolbar's two support links collapse into a single
  "Support" dropdown (Buy Me a Coffee + CoffeeBede).
- **Date & time levels (`fn-datetime`, `fn-julianday`)** — two new levels in the
  Functions sequence round out the date topic: `fn-datetime` covers full
  timestamps with `datetime(d)` and month/year intervals, and `fn-julianday`
  covers computing the day difference between two dates with `julianday`.
- **Unique-visitor counter** — the toolbar gained a daily unique-visitor count,
  with a locally cached value to keep the displayed count from dropping.
- **Tab-key autocomplete in the SQL editor** — pressing `Tab` completes the
  current token using live table names, live column names, and a curated set of
  SQL/SQLite keywords. The shortest matching candidate is chosen (first-seen on
  a length tie). ([#1](https://github.com/alisadeghiaghili/learn-sql/issues/1),
  closed in [`9da4612`](https://github.com/alisadeghiaghili/learn-sql/commit/9da46126d492227054ab23df7d08303d36f38895))
- **"Level complete" modal with next-level redirect** — when a level is solved, a
  modal now appears confirming the win and offering a **Next** button that
  advances into the next level (previously the app only logged to the console
  and stayed put). The final level shows an "end of curriculum" variant with a
  browse option instead. ([#2](https://github.com/alisadeghiaghili/learn-sql/issues/2),
  closed in [`9da4612`](https://github.com/alisadeghiaghili/learn-sql/commit/9da46126d492227054ab23df7d08303d36f38895))

### Changed

- **Always opens in English** — each page load starts in English (both the boot
  splash and the app UI) instead of defaulting to Persian or restoring a
  previous session's language; learners can still switch to Persian or German
  at any time from the toolbar.
- **Entering a level seeds the editor with the level's task** — instead of just
  the level name as a comment, the editor now opens with the level's
  **mission/challenge**: the prose from the intro dialog's «مأموریت این مرحله /
  Challenge Objective / Ziel der Übung», with inline markdown stripped. It says
  *what to do*, not the solution query. Falls back to the level name when a
  level has no mission step. New `getLevelTask` helper, unit-tested across all
  62 levels × 3 locales.
- **The Sandbox button glows red — and locks — while you are in sandbox mode** —
  the mode button gets a prominent red tint, red border, and a red glow (halo),
  so it is unmistakable at a glance that you are in free play, and it is
  **disabled** while lit (it stays fully opaque as a "you are here" indicator,
  unlike the other disabled buttons, which fade). It returns to the normal,
  clickable ghost look inside a level.
- **The sandbox Goal panel explains itself** — the empty state now opens with the
  sandbox purpose in the **same coral as the active Sandbox button** (a free
  playground to run any SQL, experiment, and test your knowledge, with no goal to
  reach — pointing learners to Levels), followed by a short **workspace guide**
  describing what each area does: the Editor, the Pipeline (logical execution
  order), the Result, and the Schema panel (fa/en/de).
- **Schema rail: NOT NULL is now a pill before the column type** — the `NN`
  prefix in front of the column name is gone; not-null columns show a rounded
  `NOT NULL` badge placed just before the type (`INTEGER`, `TEXT`, …). PK and
  DEFAULT markers are unchanged, and the pill + type stay grouped in an LTR
  container so they read correctly in Persian (RTL) too.
- **Self-hosted fonts** (H8, I6) — IBM Plex Sans / Mono, **Vazirmatn** (Persian),
  and Cookie are bundled via `@fontsource/*`; the Google Fonts `<link>` and
  preconnects are removed. The app now makes **no network request for type**, and
  Persian text (the default locale) renders in Vazirmatn instead of a system
  fallback. Verified in a browser: zero `fonts.googleapis.com` requests, Vazirmatn
  faces load, Persian elements resolve to the Vazirmatn-augmented stack.
- **README privacy note** (A6) — the "no backend / no network" claim now
  discloses the optional visitorbadge.io unique-visitor counter, what it sends,
  and that it degrades gracefully when blocked.
- **Curriculum table** — level counts corrected to the real total (62); the
  Filtering Rows and Functions & CASE rows list the new topics.
- **Pipeline mental-model note** (F7) — the pipeline header now carries a
  localized tooltip (`pipelineOrderNote`, fa/en/de) clarifying that the bar is a
  mental model of the logical clause order, not a trace of real execution, and
  that the query optimizer may reorder the work.
- **The pipeline's LIMIT stage now reads `LIMIT / TOP`** — TOP is the row-limit
  clause in SQL Server, so the stage label (and its tooltip, in fa/en/de) names
  both, letting learners spot the cross-dialect equivalent.

### Fixed

- **The English-default promise is now airtight (#88 follow-up)** — PR #88 made
  every session open in English, but the fallbacks still said Persian: with
  localStorage blocked or holding an unexpected value, `App` fell back to `fa`
  (it now falls back to `DEFAULT_LOCALE`, i.e. English); restored editor drafts
  kept their app-generated comments (placeholder, hint block, level/mission
  header) in the language they were written in, because re-localization only
  ran on a live language switch (it now also runs when a draft is restored —
  and it translates the mission-task header, not just the level name); and
  every latent default (`t()`, `localize()`, `resolveMarkdowns()`,
  `guideRegions()`, and ten components' `locale` prop) still defaulted to `fa`.
  They now default to `DEFAULT_LOCALE`, so no fallback path can silently open a
  session in Persian. New tests: English boot with storage blocked, draft
  re-localization on level entry, and mission-task header translation.
- **Mobile navigation drawer alignment** — the `?` help button is centered, and
  the visitor count fills the drawer's width with its icon and number centered.
  ([#86](https://github.com/alisadeghiaghili/learn-sql/pull/86))
- **Visitor counter no longer appears stuck at 33** — the displayed count adds
  the 33-visitor baseline to the Abacus count instead of treating 33 as a
  minimum. The first daily visit tries `HIT` directly and falls back to `GET`
  if that fails. The bundled `counter.json` fallback resolves under the app
  path even without a trailing slash.
  ([#85](https://github.com/alisadeghiaghili/learn-sql/pull/85))
- **The execution-order bar is now called by its real name everywhere** — the
  sandbox workspace guide labelled the strip above the editor «پایپ‌لاین /
  Pipeline / Pipeline», and the UI-guide tour called it «نوار پایپ‌لاین /
  Pipeline Bar / Pipeline-Leiste», while the bar's own title is «ترتیب منطقی
  اجرای دستورات (Logical Query Processing) / SQL Logical Execution Order /
  Logische SQL-Ausführungsreihenfolge». The guide entry and the tour title now
  use the exact bar name in all three locales, and the Latin parenthetical is
  rendered in a `<bdi>` island so it is not mirrored in the RTL (fa) layout.
- **Typed meta commands (`help`, `levels`, `hint`, …) work alongside seeded
  editor content** — the empty-result hint says «Meta commands: type `help`»,
  but typing `help` while the editor already held the sandbox example query or
  the level's mission comment sent the whole buffer to SQLite and failed with
  «near "help": syntax error». A new line-aware parser
  (`parseConsoleLines` in `src/commands/meta.ts`, unit-tested) recognises a
  meta command when it sits on its own line — outside string literals and
  comments — and runs the remaining lines as SQL, so `help` now opens the
  welcome dialog even with seeded content present, and words like `help` inside
  a string literal are still never mistaken for commands. The welcome dialog
  also gains a trilingual **workspace-commands list** (fa/en/de), so typing
  `help` actually shows the commands it promises (the old English-only
  `HELP_TEXT` constant was unused and is removed).
- **English parentheticals in Persian text no longer render mirrored** — level
  names and labels such as «(SELECT *)», «(Projection)», «(Views)» and
  «(Logical Query Processing)» had their ASCII parentheses mirrored by the bidi
  algorithm in RTL context, so «(SELECT *)» laid out on screen as «)…(». A new
  `isolateLatinParentheticals` helper (`src/bidi.tsx`, unit-tested) wraps any
  Latin-containing parenthetical in `<bdi>` — an isolated LTR island — and is
  applied to level names (toolbar title, level browser, celebration title and
  next-level button, intro dialog), the pipeline title, and the schema views
  group. Persian-only parentheticals are left untouched.
- **Inline `<code>` renders as code — and is bidi-safe** — the `help` hint
  (result area) and the transaction banner (`ROLLBACK;` / `COMMIT;`) were
  showing their `<code>` tags as literal text, because those strings were
  interpolated as plain text. They are now rendered as HTML, and a global rule
  isolates every inline `<code>` as an LTR run (`direction: ltr;
  unicode-bidi: isolate`), so English/SQL snippets never disturb the surrounding
  Persian (RTL) prose.
- **Disabled buttons no longer light up on hover** — the teal hover highlight
  now applies only to *enabled* buttons (`button:not(:disabled):hover`), so
  disabled buttons (Goal / Lesson / Hint / Solution in the sandbox, Undo when
  there is nothing to undo) keep their faded look under the cursor instead of
  changing color. Enabled buttons still highlight exactly as before.
- **Meta commands typed into the editor now work** — the empty-result state says
  "Meta commands: type `help`", but until now nothing accepted them: the Run
  button sent everything to the SQL engine, so `help` just produced a syntax
  error. Run (and Ctrl/Cmd+Enter) now routes the editor through the meta-command
  parser, so `help` / `?`, `levels`, `hint`, `reset`, `undo`, `goal` /
  `show goal`, `hide goal`, `solution`, `lesson`, `sandbox`, and `level <id>`
  all execute; anything else still runs as SQL. `help` opens the welcome dialog,
  which lists every meta control.
- **Toolbar support button, like learn-python** — the two bare support links
  (one of them rendering the raw key text `supportCoffeebede`, left over from
  the i18n key migration) are replaced by a single **Support** dropdown button
  with ☕ Buy Me a Coffee and CoffeeBede options. It follows the same menu
  pattern as the language switcher: click to open, outside-click / Escape to
  close, correct `aria-expanded`, works in Persian RTL, and on mobile opens
  upward inside the drawer so the options are never clipped.
- **Hints re-translate on locale change** (D7) — the editor's auto-generated
  comments (placeholder / hint block / level header) are now rebuilt from the
  level when the language changes, via a new pure `editorLocale.ts`
  (`translateEditorComments`, unit-tested). The old byte-for-byte string
  replacement broke silently once the learner edited anything; the hint block is
  now found by its shared `-- 💡` marker and the header by exact-line match, and
  the learner's draft is never touched.
- **Undo now undoes one run** (#32) — each Run snapshots the database (`db.export`);
  Undo pops the last snapshot and restores it, instead of rebuilding from the
  seed (which discarded *every* change). Reset still returns to the seed. A
  stale-`db` closure and a missing boot-time baseline are fixed so consecutive
  undos step back one run at a time.
- **Golf counts statements, not Runs** (#36) — the counter now sums the
  statements actually executed in the winning script (via the statement-aware
  runner), and the header shows the current attempt while the best is shown
  separately. The completion dialog's "1 queries" / internal-level-id artifacts
  are removed (#37).
- **Empty SELECTs show 0 rows with headers** (#24) — the runner prepares each
  statement and reads column names even when it returns no rows, so an empty
  result no longer reports a stale "10 row(s) affected".
- **Pipeline no longer lights from comments/strings/failed runs** (#28, F1) —
  `detectStages` strips `--`/`/* */` comments and blanked string literals before
  matching, clears on a failed run, and gains WITH / DISTINCT / UNION stages
  with per-stage tooltips (F2, F3). The artificial 40 ms/stage pre-run delay is
  removed (D4).
- **Failed multi-statement scripts** (#26) — the UI now refreshes the schema
  panel after an error and says which statement failed and how many earlier
  ones were applied, instead of implying nothing happened.
- **Open transaction after an error** (#25) — a `BEGIN` left open (because a
  later statement failed) shows a banner with the `ROLLBACK`/`COMMIT` escape,
  so the level is no longer silently blocked.
- **Goal panel reflects the current run** (#33) — "Solved!" only shows when the
  latest query actually matches; the permanent cleared record stays in the
  Levels list.
- **Sandbox: Goal/Lesson/Hint/Solution** (#35) — the level-only toolbar buttons
  are disabled in the sandbox with a tooltip, and the Goal panel says the
  sandbox has no goal instead of pointing at a dead button.
- **Solution no longer clobbers a draft without asking** (#34) — a non-empty
  editor confirms before being replaced.
- **Schema rail shows views, indexes, constraints** (#31) — views list in their
  own group (no row count), indexes are shown per table, and columns carry PK /
  NOT NULL / DEFAULT markers.
- **Statement-aware win checks** (#6, C1) — `result`/`table` goals accept a
  `requires` list of statement kinds, so a hardcoded constant SELECT can no
  longer clear DML/DDL/view/index/transaction levels. The CREATE TABLE level's
  `schema` goal now also checks required columns, and it runs the same
  completion path (progress + modal) as `result` goals (#12).
- **Flexible column names** (#13) — goals no longer reject correct results that
  name columns differently, and levels that require specific names state them in
  the challenge.
- **Editor is LTR in Persian mode** (#11) — the SQL editor and its overlay are
  forced `dir="ltr"` so typing SQL is not reversed by the RTL document; the rest
  of the UI stays RTL.
- **Full-join / right-join levels** (#8, #9) — the engine is SQLite ≥ 3.39, so
  the levels now use real `RIGHT JOIN` and `FULL OUTER JOIN` syntax with the
  correct 9-row full-join goal; the table-swap trick is kept as a side note.
- **Content accuracy** (#10, #15, #16, #17, #18, #21, #22, #23, #29, #30) —
  scalar-subquery multi-row behavior (SQLite silently uses the first row),
  derived-table alias rule, GROUP BY bare-column behavior, NOT NULL vs empty
  string, SQLite storage classes + type affinity, ACID level rewritten to
  practise atomicity (with a real ROLLBACK), window-function levels show what
  they teach (ROW_NUMBER + visible PARTITION BY), dialect labels on
  SQLite-specific functions, integer-division / NULL-concatenation /
  NOT-IN-with-NULL traps, and softened over-absolute claims — all in fa/en/de.
- **NULL lesson now has NULLs** (#19) — the LIKE/NULL level uses its own seed
  with customers whose city is NULL, so `IS NULL` visibly differs from `= NULL`.
- **EXPLAIN level is real** (#20) — its goal is the plan *after* creating the
  index (`detail` contains `USING INDEX`), so EXPLAIN plays a part and a
  wrong-column index can't pass.
- **i18n robustness** (#37) — localStorage writes are wrapped in try/catch,
  markdown now renders single-asterisk emphasis and inline code inside bold,
  and the German `idealCmds` placeholder bug is removed (the parity test no
  longer ignores it).
- **String Functions level (`fn-string`)** — the hint was unsolvable: it produced
  raw-expression column names (`UPPER(name)`, `LENGTH(name)`) while the goal
  requires the aliased names `upper_name` and `len`. The hint now carries the
  `AS` aliases so following it clears the level.
  ([#3](https://github.com/alisadeghiaghili/learn-sql/issues/3),
  closed in [`b5c75ca`](https://github.com/alisadeghiaghili/learn-sql/commit/b5c75ca2b3b5dbfa244f4f0ebfdb759ba50cab53))
- **Concatenation level (`fn-concat`)** — same bug: the hint produced
  `'costs ' || price` while the goal requires the aliased column `price_text`.
  The hint now includes `AS price_text`.
  ([#4](https://github.com/alisadeghiaghili/learn-sql/issues/4),
  closed in [`b5c75ca`](https://github.com/alisadeghiaghili/learn-sql/commit/b5c75ca2b3b5dbfa244f4f0ebfdb759ba50cab53))
