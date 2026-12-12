# LearnSQL TODO

Consolidated findings from a critical review of the app, the translations, the beginner experience and the repository itself. Items are grouped into phases and ordered by dependency: each phase makes the next one safer.

Legend: `[ ]` open, `[x]` done. IDs are stable so commits and PRs can reference them (for example `Refs: C1`).

## Recommended order

1. Phase A (repo safety net) and Phase B (tests) first. Nothing else is safe to change without them.
2. Phase C (engine) and Phase D (App.tsx refactor) next.
3. Phase E (beginner experience), Phase F (execution order) and Phase G (content accuracy).
4. Phase H (translations) only after the content in E/F/G has settled, otherwise everything gets translated twice.
5. Phase I (docs and legal) last, plus the quick wins marked there.

If time is short, the highest-value items are: A1, A2, B1, B2, C1, G1, H2.

> **Status (2026-12-05 fix pass, PR #43):** B1, B2, B4, B5, C1–C4, C6, D1–D5,
> F1–F3, F5, G1, G2, G5, H4, H5, and the 29 open GitHub issues (#6–#37).
>
> **Status (2026-12-06 quick-wins pass):** A3, A6, A7, B3, C5, G4, H8, I6, I7.
> A1 (branch protection) and A2 (CI on PRs) are now active on GitHub itself —
> `main` rejects direct pushes and the CI workflow runs on every PR.
>
> **Status (2026-12-06 engineering pass):** B6 (component DOM tests), D7
> (hint-locale rewrite, extracted + tested), F7 (pipeline mental-model note).
>
> **Still open:** the native-speaker / glossary / manual-RTL translation work
> (H1, H2, H6, H7), the repo-process decisions (A4 Playwright, A5 commitlint,
> A8 small-PRs), the `App.tsx` integration test left out of B6, and the stretch
> items (D6 hook split, F4 run-order level, F6 pipeline row counts, G3 integer
> money).

---

## Phase A: Repo safety net

- [ ] **A1** Protect `main`: require PRs, require passing CI, disallow direct pushes. Today both branches are unprotected and 25 commits went straight to `main`.
- [ ] **A2** Run CI on pull requests and branches, not only on push to `main`. Split the workflow: a `ci` job (typecheck, lint, test, build) for PRs, and the deploy job only on `main`. Restrict `pages: write` and `id-token: write` to the deploy job; the build job only needs `contents: read`.
- [x] **A3** Add ESLint (with `react-hooks/exhaustive-deps`) and Prettier to `devDependencies`, add a `lint` script, run it in CI. — Done: flat-config ESLint (`typescript-eslint` + `react-hooks` + `react-refresh`), `lint`/`lint:fix` scripts, lint step in `ci.yml`, Prettier config + `format` scripts. All pre-existing lint errors fixed.
- [x] **A4** Decide on Playwright. — Done: kept and revived `scripts/smoke.mjs` (fixed stale selectors, added a self-hosting `--dir` mode, asserts the English default (#88), a live SQL engine, and no page errors); added `npm run smoke`; the deploy workflow runs it headless against the hardened `dist` as a post-harden gate.
- [ ] **A5** Pick one commit convention (Conventional Commits) and enforce it with commitlint. History currently mixes `feat:` / `chore:` with `Add ...` / `Update ...` / `Remove ...`.
- [x] **A6** Decide on branch `feat/visitor-counter`. — Resolved by disclosure: the counter is merged, and the README now carries an explicit privacy note (what visitorbadge.io receives, that no personal data is collected, and that it degrades gracefully / can be blocked with an ad-blocker). The "no network after load" claim was corrected to mention this single optional request.
- [x] **A7** Add issue templates (bug, level feedback, translation), a PR template and `CONTRIBUTING.md`. — Done: `.github/ISSUE_TEMPLATE/{bug_report,level_feedback,translation}.yml`, `.github/PULL_REQUEST_TEMPLATE.md`, and `CONTRIBUTING.md` (setup, checks, commit/branch conventions, trilingual + level-authoring rules).
- [ ] **A8** Prefer small, focused PRs. One commit rewrote localization for all remaining sequences at once; that is not reviewable or revertable.

## Phase B: Tests (safety net for content and i18n)

- [x] **B1** Add a test that runs every level's `hint` through the engine and checks it against the goal. — `hints.test.ts` now replays every reference solution *and* every SQL-looking hint against its goal. (Concept-style hints that point to the idea are valid by design; the full answer is one click away.)
- [x] **B2** Add an i18n parity test. — `parity.test.ts` checks identical key sets and placeholders across fa/en/de; the `de.idealCmds` placeholder bug is removed (the key is gone, not ignored).
- [x] **B3** Assert the exact level count. — `coverage.test.ts` pins the exact count (and the README table was corrected to the real total), so the count can no longer drift silently. *(Current pin: 98 levels across 21 sequences — the note's original `toBe(62)` is stale; the test file is the source of truth.)*
- [x] **B4** Test that `hint` and `solution` SQL is identical across locales, or fix the `Localized` type so plain SQL can be a single string. — `Localized` already permits a plain string; hints/solutions that are pure SQL are single strings shared across locales.
- [x] **B5** Add unit tests for `detectStages`: a keyword inside a comment or string literal must not light a stage. — `pipeline.test.ts` covers comments, string literals, and the new WITH/DISTINCT/UNION stages.
- [x] **B6** Enable a DOM test environment (jsdom / Testing Library). — Done: jsdom + Testing Library installed; component tests added for `ResultGrid` (friendly errors, cell matches, LTR grid), `SchemaPanel` (views/indexes/constraints), `DialogModal` (markdown incl. the #37 fixes, navigation), and `GoalPanel` (sandbox message, current-run solved state). Engine tests stay on the `node` environment via a per-file `@vitest-environment jsdom` docblock. **Remaining:** an `App.tsx` integration test (needs mocking the sql.js engine) — a larger follow-up.

## Phase C: Engine and win checks

- [x] **C1** Statement-aware goals. — `result`/`table` goals now accept a `requires: string[]` list of statement kinds, enforced by `missingStatements()` (which uses the proper statement splitter, comments/strings aware). `tx-rollback`/`tx-commit`/`tx-atomic`/`tx-acid`, the DML/DDL/view/index levels, and the join levels all use it — a bare `SELECT` no longer clears them.
- [x] **C2** Rewrite `tx-acid`. — Renamed to "Atomicity in Practice": the learner starts a transfer, fails it against the `CHECK`-free total, `ROLLBACK`s, and verifies the total is still 300. The lesson now says plainly that isolation and durability can't be demonstrated in a single-connection in-browser database.
- [x] **C3** Improve `compareResults` diagnostics. — Wrong cells are marked per-cell via `cellMatches`, type mismatches get a readable message ("got a number, expected text"), and missing rows report the expected values.
- [x] **C4** Separate `hint` from `solution`. — Hints across the curriculum now point to the *idea* (in fa/en/de) rather than pasting the full solution; the Solution button carries the full answer.
- [x] **C5** Friendly SQL error messages in all three languages. — `engine/sqlErrors.ts` maps the common SQLite messages (`no such column/table/function`, `ambiguous column`, `UNIQUE`/`NOT NULL`/`FOREIGN KEY`/`CHECK` constraint, open-transaction, `already exists`, syntax-error variants, `misuse of aggregate`) to a plain fa/en/de explanation + hint; `ResultGrid` shows the friendly text with the raw message below. Covered by `sqlErrors.test.ts`.
- [x] **C6** Before writing any level that depends on an engine error, run it in sql.js and record the exact error text. — Verified RIGHT/FULL JOIN, EXPLAIN plans, scalar-subquery multi-row, and NOT IN+NULL behavior against the live engine before writing the levels.

## Phase D: App.tsx cleanup

- [x] **D1** Remove dead code in `runSql`. — The `void snapshot`, empty `undoStack`, and `void par`/`void nextBest` leftovers are gone; the snapshot is now a real `db.export()` used by Undo.
- [x] **D2** Make `undo` real. — Undo pops the last `db.export()` snapshot and restores it (one run at a time); Reset returns to the seed. A boot-time baseline and a `dbRef` (live db) fix the stale-closure bug.
- [x] **D3** Fix golf semantics. — Golf now counts the statements executed in the winning script (`report.succeeded`), not Run-button clicks; the current attempt and the stored best are shown separately.
- [x] **D4** Remove the artificial 40 ms-per-stage delay. — The pipeline lights synchronously from the detected stages (no blocking `setTimeout` chain).
- [x] **D5** Fix dependency arrays. — `handleMeta` depends on `locale`; `runSql` reads the live db via `dbRef` and no longer captures stale `db`.
- [ ] **D6** Split `App.tsx` into hooks such as `useLevelRunner`, `useLocale` and `useProgress`. (Still ~30 KB; defer until the component tests in B6 exist.)
- [x] **D7** Replace the string-`replace` logic in `changeLocale`. — Done: extracted to a pure `editorLocale.ts` (`translateEditorComments`) and unit-tested. The hint block is now rebuilt from the level using the shared `-- 💡` marker (instead of byte-for-byte matching the old text), and the level header is translated by exact-line match wherever it sits; the learner's draft is never touched.

## Phase E: Beginner ("absolute zero") experience

- [ ] **E1** Define the target persona explicitly (never-programmed student, Excel analyst, or developer new to SQL) and a success metric: run think-aloud sessions with 3 real beginners; goal is level 1 solved in under 2 minutes with no help.
- [ ] **E2** Cap lesson length. Every level has three modals before the first keystroke. First modal: at most 3 sentences. Move "production pitfalls" and theory into a collapsible "Learn more" section (E8).
- [ ] **E3** Remove or define jargon in the first 6 levels: declarative, imperative, query optimizer, projection, predicate, relational algebra, set theory, covering index, memory bandwidth. Fix the Persian rendering of Projection as "تصویربرداری" (use "انتخاب ستون‌ها"), and fix the wrong claim about "ایندکس‌های حافظه رم" (indexes are not RAM structures).
- [ ] **E4** Add a "level 0": code is pre-filled, the learner only presses Run, sees the table, then changes one word. First success should need no typing.
- [ ] **E5** Add fill-in-the-blank starter templates in the editor for the first levels (for example `SELECT ___ FROM customers WHERE ___`).
- [ ] **E6** Guided first run: open directly in level 1 (not the sandbox) with a short 3-step tour (schema, editor, goal). Sandbox comes after.
- [ ] **E7** Fix concept ordering: the WHERE level explains `NULL` before NULL is taught. Mention it very simply or defer it.
- [ ] **E8** Implement the "Learn more" collapsible pattern so advanced content stays available without overwhelming beginners.

## Phase F: Execution-order explanation

The pipeline bar exists but never explains itself. A friend of the project also flagged that execution order needs an explanation.

- [x] **F1** Fix `detectStages`: strip comments and string literals before the regex. — `stripCommentsAndStrings` removes `--`/`/* */` comments and blanks string literals; `pipeline.test.ts` guards it.
- [x] **F2** Add stages for `WITH`, `DISTINCT`, and `UNION`/set operations. — The bar now has WITH, DISTINCT, and a UNION/… stage (window `OVER` is a function modifier, not a logical-order stage, so it's covered in the window lesson instead).
- [x] **F3** Add per-stage tooltips in all three languages. — Every stage has a one-sentence `title` tooltip (fa/en/de).
- [ ] **F4** Add a "written order vs run order" diagram and a short level where `WHERE COUNT(*) > 1` fails and `HAVING` fixes it. (The HAVING lesson already walks through WHERE-before-GROUP-BY; a dedicated mini-level is still open.)
- [x] **F5** Correct the README wording: the bar visualizes logical clause order; it is not driven by real execution. — README and PipelineBar docstring now say it's a logical-order model, not a timed animation of the real plan.
- [ ] **F6** (Stretch) Show a row count under each stage for simple single-SELECT queries. Hide it for subqueries and CTEs.
- [x] **F7** State once that logical order is a mental model. — Done: the pipeline header now carries a localized tooltip (`pipelineOrderNote`, fa/en/de) saying it is a mental model of clause order, not a trace of real execution, and that the optimizer may reorder the work.

## Phase G: Content accuracy

- [x] **G1** Fix incorrect transaction text in all three languages. — ROLLBACK is presented as a command the user issues (not automatic after an error); the SQLite-vs-PostgreSQL error behavior is stated; the "COMMIT writes to disk" claim is replaced with an in-browser-memory note.
- [x] **G2** Say plainly in the Durability explanation that sql.js runs in memory and everything is lost on refresh, so durability is simulated here. — In the ACID level, all three languages.
- [ ] **G3** Change `balance REAL` to an integer amount (for example cents) in the money examples, and explain why.
- [x] **G4** Add levels for the syllabus gaps. — Added `filters-not-like` (NOT LIKE), `filters-distinct` (DISTINCT), and `fn-ifnull` (IFNULL + multi-arg COALESCE, with the dialect note that IFNULL is SQLite/MySQL-only). `coverage.test.ts`, the README table, and the level count (now 62) were updated.
- [x] **G5** Fix the `Localized` type so language-neutral content (SQL hints/solutions) can be a plain string. — Already supported; pure-SQL hints/solutions are single shared strings.

## Phase H: Translations

- [ ] **H1** Create `GLOSSARY.md` and lock the terms: query ("کوئری"), database ("پایگاه‌داده", with ZWNJ), sandbox ("میز کار آزاد"), hint ("راهنمایی"), transaction, isolation. Currently the Persian text mixes "پایگاه داده", "پایگاه‌داده", "دیتابیس", and "سوال"/"کوئری"/"پرس‌وجو".
- [ ] **H2** Rewrite the Persian text from meaning, not from English, in a single informal-friendly register ("تو"). The UI currently mixes "کردی" with "کنید", and even the three cheer messages switch between "تو" and "شما". Remove English-structured sentences, bureaucratic phrases ("پایان موفقیت‌آمیز مرحله", "هیچ جدولی یافت نشد", "با موفقیت حل کردی") and calques ("به زیبایی یاد گرفتی"). Priority: `i18n/index.ts`, then `transactions.ts`, then the other level files.
- [ ] **H3** Make the UI Guide read its button names from `t()`. It currently says "نکته" and "بازنویسی/بازنشانی" while the real buttons say "راهنمایی" and "شروع مجدد", and "سندباکس" vs "میز کار آزاد" vs "تمرین آزاد" for one concept. Also fix "جریان اجرای سوال".
- [x] **H4** German fixes. — `idealCmds` removed (no more repeated `{n}`); `goalHiddenMsg` and `matchGoalMsg` now use du to match the rest of the UI.
- [x] **H5** Replace the Persian `completeAllMessage` with an honest "you finished the course". — Now "تمام مراحل دوره را تمام کردی" (finished), not "مسلط شدی" (mastered).
- [ ] **H6** Have a native Persian speaker and a native German speaker review the final text. An automated review can catch obvious errors but not naturalness.
- [ ] **H7** Manually test RTL/bidi: Persian hint comments (`-- 💡 ...`) inside the LTR SQL editor and in the result grid. Not yet inspected.
- [x] **H8** Persian font. — **Vazirmatn** added via `@fontsource/vazirmatn` and layered into the `--sans` / `--mono` stacks after the Plex faces, so Persian (the default locale) renders in Vazirmatn instead of a system fallback. Verified in a browser.

## Phase I: Docs, legal and project hygiene

- [ ] **I1** Update `DESIGN.md`: it says "no confetti" (confetti, fanfare and sharing were added), describes a bottom console (removed), lists an outdated level JSON shape (`disabled`, plain-list `startDialog`), lists 7 MVP sequences (now 14), and says "not Duolingo pastel" while the app now celebrates with confetti.
- [x] **I2** Update `README.md`: remove "Persian locale" from the roadmap, document FA/EN/DE, add `i18n/`, `styles/` and `types/` to the architecture block, and fix the Level format example (localized fields, `diagram`). — Done in the content-audit pass (R1): "18 sequences"→21, shipped items removed from the roadmap (pointer to `docs/CONTENT-ROADMAP.md`), level-format example rewritten to the trilingual shape with `difficulty`/`altSolutions`.
- [ ] **I3** Bring `CHANGELOG.md` up to date (it lists only issues #1 to #4; trilingual support, UI guide, syntax highlighting, celebration modal and more are missing) and tag `0.2.0`.
- [ ] **I4** Check the licence and attribution of the "RStudio-style" cheat-sheet diagrams. The brand label was removed, but the derivation question remains.
- [ ] **I5** Document the source and licence of the "official SQL logo" added in the branding commit.
- [x] **I6** Self-host fonts. — IBM Plex Sans/Mono, Vazirmatn, and Cookie are bundled via `@fontsource/*`; the Google Fonts `<link>` + preconnects are gone from `index.html`. No network request for type; supports the "works offline once assets load" claim.
- [x] **I7** Add an `engines` field to `package.json`. — `"engines": { "node": ">=22" }`, matching CI.
- [ ] **I8** (Later) Extract the shared shell (toolbar, language menu, UI guide) used by learn-dvc, learn-powershell and learn-sql into a shared package so a fix lands once.

---

## Open decisions (owner)

- Who is the "absolute beginner" persona (E1)? It drives tone, examples and the sample schema.
- Transaction levels (C1): parse statements up front, or execute one at a time with a statement splitter?
- Visitor counter (A6): delete, or keep with disclosure and consent?
- Execution-order explanation (F4): standalone level, or merged into the GROUP BY / HAVING level?

## Not yet reviewed

The review did not cover: `src/components/*` (except `PipelineBar`), `.gitignore`, `public/`, `src/styles/`, `src/commands/`, `src/levels/*` other than `intro/selectBasics.ts` and `transactions.ts`, and the code on `feat/visitor-counter`. Expect the same patterns (translation quality, jargon, hint equals solution) to repeat in the unreviewed level files.
