# LearnSQL Design Notes

Internal product and visual design for LearnSQL — an interactive SQL tutorial
in the spirit of [learnGitBranching](https://github.com/pcottle/learnGitBranching).

## Product mapping (LGB → LearnSQL)

| LGB | LearnSQL |
| --- | --- |
| Commit tree canvas | Schema map + query pipeline + result grid |
| Git commands in terminal | SQL statements + meta commands |
| `startTree` / `goalTreeString` | Seed schema/data / expected result or table state |
| `solutionCommand` | Solution SQL |
| Sequences (intro, rampup, …) | Topic sequences (intro, filters, joins, …) |
| Sandbox mode | Sandbox mode |
| Level builder / import level | Level builder / import level (planned) |
| Git golf (command count) | Query golf (statement count) |
| Goal tree compare | Result-set / table-state compare |

## Style anchor

LGB's terminal-game shell (command console + live canvas) crossed with a
query workbench (TablePlus / Postico density) and a coding-dojo progression
loop. Not Duolingo pastel, not SaaS card kits, not cream/serif editorial.

## Palette

| Token | Hex | Role |
| --- | --- | --- |
| base | `#0B0F14` | App background (cool near-black) |
| panel | `#121820` | Primary panels |
| raised | `#1A2330` | Elevated surfaces, inputs |
| ink | `#D7E0EA` | Primary text |
| muted | `#7A8794` | Secondary text, headers |
| accent | `#2EC4B6` | Active query, primary actions (teal) |
| goal | `#F4A261` | Goal / solved (warm amber) |
| danger | `#E76F51` | Errors |
| border | `#243041` | Hairlines |

## Typography

- UI chrome: **IBM Plex Sans** (11 / 13 / 15 / 20 / 28)
- SQL, console, tabular data: **IBM Plex Mono**
- Persian (the default locale): **Vazirmatn**, layered after the Plex faces in
  the `--sans` / `--mono` stacks — Plex has no Arabic-script glyphs, so Persian
  text falls through to Vazirmatn per glyph.
- All fonts are **self-hosted** via `@fontsource/*` (no Google Fonts, no runtime
  network for type), which keeps the "works offline once assets load" promise honest.
- Dense workbench scale; letter-spacing default; no all-caps eyebrows

## Layout system

Full-viewport three-zone shell:

```
┌──────────────────────────────────────────────────────┐
│ toolbar: brand · level · goal · hint · levels · reset │
├───────────┬──────────────────────────────┬───────────┤
│ schema    │ pipeline → editor → result   │ goal      │
│ rail      │                              │ panel     │
├───────────┴──────────────────────────────┴───────────┤
│ console (meta commands + log)                        │
└──────────────────────────────────────────────────────┘
```

Spacing rhythm: 4 / 8 / 12 / 16 / 24. Borders 1px hairline. Radius 4–6px
on inputs only; panels stay mostly square to feel like a workbench.

## Signature moments

1. **Query pipeline** lights the clause stages the query actually uses (comments
   and string literals are ignored, a failed run clears the bar) and badges each
   row-changing stage with the number of rows flowing out of it (stage row
   counts), so fan-out and filtering become visible numbers.
2. **Goal lock**: matching result cells dim to goal color; mismatches stay ink.
3. **Solved celebration**: confetti + fanfare + a "Level cleared" modal that
   offers the next level.
4. **Open-transaction banner**: a `BEGIN` left open after an error is flagged
   with the `ROLLBACK`/`COMMIT` escape.
5. **Boot splash**: a self-contained terminal-style boot sequence in
   `index.html` (staggered log lines, shimmer progress bar, blinking cursor)
   that paints before the bundle/wasm arrive and fades out once the SQL
   engine is live (`src/boot.ts`); localized fa/en/de before first paint.

## Boot & bundle architecture

Client-only means boot time is bundle time, so the entry chunk stays lean
(~353 KB raw, 122 KB gzipped): React, the editor, the engine wrapper, and
the shell. Everything heavy loads on demand:

- **Level registry** (`src/levels/all.ts`, ~470 KB minified) — the trilingual
  content of all 111 levels. Dynamic-imported through the
  `ensureLevelsLoaded()` facade (`src/levels/index.ts`); the fetch starts
  only after the SQL engine is live so it never competes with the boot
  critical path. The sync accessors (`getLevel`, `getSequences`,
  `getNextLevel`, …) throw until the registry lands, so a missed gate fails
  loudly instead of rendering an empty list. `LEVEL_COUNT` is a static
  export (pinned by `coverage.test.ts`) for the boot-time dialogs.
- **DialogModal + cheat-sheet diagrams** and **PracticeModal + template
  library** — `React.lazy`, gated on the state that opens them.
- **sql-wasm.wasm** (~672 KB) — preloaded from `index.html` by the
  `preload-wasm` Vite plugin, which injects the hashed asset URL at build
  time with `as="fetch" crossorigin="anonymous"`. The crossorigin attribute
  is load-bearing: sql.js loads through `WebAssembly.instantiateStreaming`,
  and a preload without it does not match that request — the engine would
  download twice. The shipped asset and its loader chunk build under opaque
  content-hashed names (`assets/e-<hash>.*`), and the splash copy is
  stack-neutral ("learning engine ready", `--mode interactive`), so
  view-source and the network tab no longer advertise the engine.

The sandbox is fully usable without the level registry; the splash lifts
when the engine is live (above).

## Level shape (TypeScript)

Text fields are trilingual (`{ fa, en, de }`); SQL fields are plain strings.
`startDialog` is an array of steps, each `{ type: 'modal' | 'demo', markdowns,
diagram?, command?, beforeMarkdowns?, afterMarkdowns? }`.

```ts
{
  id: 'intro-select-all',
  name: { fa: '…', en: '…', de: '…' },
  hint: { fa: '…', en: '…', de: '…' },
  schema: 'CREATE TABLE …',
  seed: 'INSERT INTO …',
  solution: 'SELECT * FROM customers;',
  goal: {
    type: 'result',
    columns: ['id', 'name'],
    rows: [[1, 'Ada']],
    orderMatters: false,
    requires: ['select'],          // optional: statement kinds that must appear
  },
  startDialog: [{ type: 'modal', markdowns: { fa: ['…'], en: ['…'], de: ['…'] } }],
  golfPar: 1,
  difficulty: 1,
}
```

Win conditions:

- `result` — last statement's result set matches columns + rows (column names
  are flexible for expression columns; `requires` guards against constants)
- `table` — named table's contents match after mutations
- `schema` — required tables exist **and** (if `goal.columns` is set) their
  required columns exist

Difficulty: every level carries an explicit `difficulty: 1..5` (judged per
level, guarded by `src/levels/ramp.test.ts`). Sequence registry order is
pedagogical, **not** difficulty-ordered: `ddl`/`dml` intentionally follow
`window`/`subqueries` because learners need query fluency before mutating
data, so the difficulty dots may dip between sequences. That is by design,
not drift.

## Engine

- Client-only (same constraint as LGB)
- SQL: [sql.js](https://github.com/sql-js/sql.js) (SQLite compiled to WASM)
- Dialect: SQLite
- No backend, no network required after asset load

## Sequences (23, 111 levels)

1. `intro` — SELECT, columns, WHERE, ORDER BY, LIMIT, OFFSET/pagination
2. `filters` — AND/OR, IN, BETWEEN, LIKE, NOT LIKE, DISTINCT, NULL (three-valued logic)
3. `joins` — PK/FK keys, INNER, LEFT, fan-out, anti-join, cardinality & junction tables
4. `groups` — aggregates, GROUP BY, HAVING, COUNT variants
5. `functions` — string / math / date, CASE, COALESCE/IFNULL, CAST
6. `advanced-joins` — CROSS, SELF, RIGHT, FULL OUTER
7. `subqueries` — scalar, IN, EXISTS, derived tables, CTEs, recursive
8. `window` — ROW_NUMBER/RANK/DENSE_RANK, running totals, PARTITION BY, LAG/LEAD, frames, NTILE, FIRST_VALUE, PERCENT_RANK/CUME_DIST, frame EXCLUDE, FILTER clause
9. `ddl` — CREATE/ALTER/DROP, storage classes, constraints
10. `dml` — INSERT, UPDATE, DELETE, UPSERT, RETURNING, FK + CASCADE, SELECT-first habit
11. `set-ops` — UNION, UNION ALL, INTERSECT, EXCEPT
12. `views` — CREATE VIEW, complex views, materialized-view pattern
13. `performance` — CREATE INDEX, EXPLAIN QUERY PLAN, composite, sargable, ANALYZE statistics, covering indexes
14. `transactions` — BEGIN/COMMIT/ROLLBACK, atomicity, ACID, isolation anomalies (lost update)
15. `debug` — five broken-but-running queries to repair (`initialSql` prefill)
16. `predict` — predict the row count of a given query (`-- predict:`)
17. `capstone` — design the blog schema, author report, N:M tag counts
18. `dialects` — concat / date format / auto-increment across dialects, portable toolkit + common-differences list
19. `reporting` — conditional-aggregation pivot, GROUP_CONCAT, keep-latest-per-group, LAG growth
20. `triggers` — AFTER INSERT audit log, derived counter, AFTER UPDATE OF with OLD/NEW, WHEN guards
21. `modeling` — 3NF decomposition, anomalies, INSERT ... SELECT migration, BCNF, denormalization trade-offs
22. `json` — json_extract (missing key = NULL + COALESCE), json_each array explosion
23. `security` — UNION injection, login bypass, parameter-binding defense (read-only)

Plus the sandbox (free play on the shop schema) and meta commands.
