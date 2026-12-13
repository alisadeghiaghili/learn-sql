# Contributing to LearnSQL

Thanks for your interest in improving LearnSQL! This guide covers how to report
problems, set up the project, and the conventions a change must follow to land.

## Reporting problems

Use one of the issue templates — they ask for exactly what we need:

- **Bug report** — something is broken (engine, UI, or a level that will not solve).
- **Level feedback** — a specific level, hint, goal, or lesson text is wrong.
- **Translation / wording** — a Persian, English, or German string reads badly.

Before opening an issue, please **search the existing issues** to avoid duplicates.

## Development setup

```bash
npm install
npm run dev        # start the dev server
```

Open the printed local URL. Everything runs in the browser (SQLite via sql.js);
there is no backend.

### Checks

Run these before opening a pull request — CI runs the same commands:

```bash
npm run typecheck   # tsc
npm test            # vitest (engine, levels, i18n, components)
npm run build       # production build
npm run lint        # eslint (runs in CI)
```

`npm run format` applies Prettier locally; formatting is advisory and not gated
in CI, so existing files are not reformatted wholesale.

## Project layout

```
src/
  engine/     sql.js wrapper, statement-aware runner, result compare, error mapping
  levels/     level definitions (one file per sequence), shared schemas
  commands/   console meta-command parser
  components/ schema rail, editor, pipeline, result grid, goal panel, modals
  i18n/       fa / en / de UI strings + a parity test
  App.tsx     modes (sandbox / level), win check, undo, golf
```

## Conventions

### Commits and branches

- Use **Conventional Commits**: `feat:`, `fix:`, `docs:`, `test:`, `ci:`, `refactor:`.
- Branch names start with `br_` (e.g. `br_fix-undo`).
- `main` is protected — changes land through a **pull request**.

### Trilingual content (fa / en / de)

LearnSQL ships Persian, English, and German. **Every user-facing string must
exist in all three.** The `i18n/parity.test.ts` test fails if a key or a
`{placeholder}` is missing in any locale.

- English is the **default** locale — every session opens in English (learners
  switch languages from the toolbar); the app is RTL in Persian.
- Write Persian for meaning and naturalness, not word-for-word from English.
- Keep the German register consistent (the UI uses the informal *du*).

### Levels

A level is a TypeScript object in `src/levels/`. Rules that the test suite
enforces:

- **`solution` must reach `goal`.** `db.test.ts` and `hints.test.ts` replay every
  reference solution (and every SQL-shaped hint) through the engine and assert it
  satisfies the goal. If you change a level, the tests must stay green.
- **Use `requires`.** For DML/DDL/view/index/transaction levels, add a
  `requires: ['insert']`-style list so a hardcoded constant `SELECT` cannot clear
  the level. Read-only `SELECT` levels may omit it.
- **Hints point to the idea, not the code.** The full answer lives behind the
  Solution button; a hint that pastes the solution defeats the exercise.
- **State required column names** in the challenge text if the goal depends on them.
- **Verify engine behaviour** in sql.js before writing a level that relies on an
  error message or a dialect quirk — record the exact text.

### Challenges (extra challenges inside a level)

A level may carry `challenges: LevelChallenge[]` — extra missions that run
**after** the main goal, in order. Each challenge has its own `goal`,
`solution`, `hint` and `name`, plus optional `task` (the one-line mission shown
as the editor comment), `initialSql` and `golfPar`. Rules:

- **Each challenge starts from a fresh copy of the level's schema+seed.** Never
  write a challenge that depends on an earlier challenge having mutated data.
- **A level counts as solved only when every challenge is solved.** Progress is
  stored per level (`learnsql.challenges` in localStorage); re-opening the level
  resumes at the first unsolved challenge.
- **Goal types are `result` / `table` / `schema`** — the `predict` mechanic
  stays level-level.
- **Keep challenges on the level's own skill.** They are drills on the same
  concept with a new twist, not new lessons; a new concept belongs in a new
  level or sequence.
- `challenges.test.ts` replays every challenge solution against its goal on the
  live engine and pins the starter pack size — bump the pin when you add packs.

### Dialogs (startDialog)

Level dialogs follow the learnGitBranching philosophy — show, don't lecture:

- **At most two modals per level.** A level's dialogs teach one idea
  (orientation) and then state the mission. Multi-modal lectures make
  beginners bounce before they type anything.
- **Tie every concept to the screen.** Name the exact UI element (the
  "Database Schema" panel, the goal grid) instead of describing it
  abstractly. Concepts with a visual shape get a `CheatSheetDiagram`
  (`diagram: '…'` on the step, or an inline `::diagram` line) — add new
  diagram types to `CheatSheetDiagram.tsx` with fa/en/de rule text.
- **The mission modal comes last** and carries a `##` heading matching
  «مأموریت این مرحله» / «Challenge Objective» / «Ziel der Übung»:
  `getLevelTask` lifts it into the editor comment, and `types.test.ts`
  fails when any level lacks one in any locale.
- **Every level still ends in a verifiable query.** The engine has no
  "explore" goal type; orientation content lives in the dialogs, and the
  mission must be a runnable statement that satisfies `goal`.

### Testing

- New engine behaviour → add a unit test next to it.
- New level → the existing replay tests cover it automatically.
- New challenge → `challenges.test.ts` covers it automatically.
- i18n changes → `parity.test.ts` guards key/placeholder parity.

## Questions?

Open an issue, or reach the maintainer via the links in the README.
