<div align="center">

# LearnSQL

**Learn SQL the way learnGitBranching teaches Git** — type SQL, watch the query
pipeline light up, diff your result against a goal, and clear levels.

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](./LICENSE)
[![React](https://img.shields.io/badge/React-18-61dafb.svg)](https://react.dev)
[![SQLite](https://img.shields.io/badge/SQLite-sql.js-003b57.svg)](https://sql.js.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6.svg)](https://www.typescriptlang.org)

[▶ Try the live demo](https://alisadeghiaghili.github.io/learn-sql/)

</div>

---

Everything runs in the browser (SQLite via [sql.js](https://sql.js.org)). No
backend, no setup beyond `npm install`. The only network call the app makes is
the optional unique-visitor counter described below; the tutorial itself works
fully offline once the assets have loaded.

> **Privacy note — unique-visitor counter.** The toolbar shows a course visitor
> count backed by the third-party [abacus.jasoncameron.dev](https://abacus.jasoncameron.dev)
> service (`alisadeghiaghili.github.io/learn-sql-unique-visitors`). On the first
> visit from a browser each day, the app bumps the counter once with a `HIT`;
> subsequent loads on the same day read the shared number with a read-only
> `GET`. No personal data is collected or stored by LearnSQL, and if the live
> service is blocked or unreachable (e.g. by an ad-blocker or when offline),
> the counter degrades gracefully to a build-time snapshot (`counter.json`) and
> the locally cached count.

## Why this exists

Git tutorials usually fail because you can't *see* the commit graph. SQL
tutorials fail for the same reason: you run a query and only see a flat table —
never the pipeline that produced it or the goal you're aiming at.

LearnSQL makes both visible: a **schema rail**, a **clause pipeline**, a live
**result grid**, and a side-by-side **goal**. Then it challenges you to close
the gap.

## How it works

```
   ┌──────────────────────────── query pipeline ────────────────────────────┐
   │  FROM ──► JOIN ──► WHERE ──► GROUP ──► HAVING ──► SELECT ──► ORDER ──► LIMIT │
   └────────────────────────────────────────────────────────────────────────┘
                              ▲ each stage lights as you run
   ┌──────────┐   ┌───────────────────┐   ┌───────────────────────────────┐
   │ schema   │   │   your query      │   │   result grid  ⟷  goal grid   │
   │ rail     │   │   (editor)        │   │   (green cells = match)       │
   └──────────┘   └───────────────────┘   └───────────────────────────────┘
```

Win conditions are `result` (columns + rows, order optional), `table`, or
`schema` — so the same engine checks SELECTs, mutations, and DDL.

## The curriculum

Twenty-three guided sequences, **111 levels**, spanning the full SQL syllabus:

| # | Sequence | Covers | Levels |
|:-:|---|---|:-:|
| 1 | Introduction | `SELECT`, projection, `WHERE`, `ORDER BY`, `LIMIT`, `OFFSET`/pagination | 5 |
| 2 | Filtering Rows | `AND`/`OR`, `IN`, `BETWEEN`, `LIKE`, `NOT LIKE`, `IS NULL`, `DISTINCT` | 5 |
| 3 | Joining Tables | PK/FK keys, `INNER JOIN`, `LEFT JOIN`, fan-out counting, anti-join, cardinality & junction tables | 6 |
| 4 | Aggregation | `COUNT`/`SUM`/`AVG`, `GROUP BY`, `HAVING`, `COUNT(*)` vs `COUNT(col)`, multi-column grouping | 4 |
| 5 | Functions & CASE | string / math / date functions, `CASE`, `COALESCE`/`IFNULL`, `CAST` | 10 |
| 6 | Advanced Joins | `CROSS`, `SELF`, `RIGHT`, `FULL OUTER` | 4 |
| 7 | Subqueries & CTEs | scalar / `IN` / `EXISTS`, derived tables, `WITH`, recursive CTEs | 6 |
| 8 | Window Functions | `RANK`, running totals, `PARTITION BY`, `LAG`/`LEAD`, framed moving averages, `NTILE`, `FIRST_VALUE`, `PERCENT_RANK`/`CUME_DIST`, frame `EXCLUDE`, `FILTER` clause | 10 |
| 9 | DDL & Schema Design | `CREATE`/`ALTER`/`DROP`, data types, constraints | 5 |
| 10 | Modifying Data (DML) | `INSERT`, `UPDATE`, `DELETE`, upserts, `RETURNING`, foreign keys & `CASCADE`, SELECT-first habit | 8 |
| 11 | Set Operations | `UNION`, `UNION ALL`, `INTERSECT`, `EXCEPT` | 4 |
| 12 | Views | `CREATE VIEW`, complex views, materialized-view pattern | 3 |
| 13 | Indexes & Performance | `CREATE INDEX`, `EXPLAIN QUERY PLAN`, composite indexes, sargable predicates, tuning, `ANALYZE` statistics, covering indexes | 6 |
| 14 | Transactions & ACID | `BEGIN`/`COMMIT`/`ROLLBACK`, atomic ops, isolation anomalies (lost update) | 5 |
| 15 | Debugging | broken-query repair: `= NULL`, LEFT JOIN + WHERE trap, `NOT IN` + NULL, fan-out SUM, missing `ORDER BY` | 5 |
| 16 | Predict the Result | predict the row count of a given query before running it (`-- predict:`) | 3 |
| 17 | Capstone | design a blog schema from spec, author/comment report, N:M tag counts | 3 |
| 18 | Dialect Tour | concatenation, date formatting, auto-increment keys across dialects, and the portable toolkit + common-differences list | 4 |
| 19 | Reporting Patterns | conditional-aggregation pivots, `GROUP_CONCAT`, keep-latest-per-group dedup, `LAG` month-over-month growth | 4 |
| 20 | Trigger Automation | `CREATE TRIGGER`, `NEW.*`/`OLD.*`, `UPDATE OF`, `WHEN` guards, audit logs, derived counters maintained by the database | 4 |
| 21 | Data Modeling & Normalization | 3NF decomposition, update/insert/delete anomalies, `INSERT ... SELECT` migration, BCNF, denormalization trade-offs | 3 |
| 22 | JSON in the Database | JSON documents in a column, `json_extract` (missing key = NULL), arrays exploded with `json_each` | 2 |
| 23 | SQL Security | UNION injection exfiltration, login bypass via always-true condition, and the parameter-binding defense (read-only demos) | 2 |

## Features

- **Sandbox** — free SQL against a small in-browser shop schema (customers, products, orders).
- **Leveled challenges** — the 23 sequences above, each with a hint, a goal, and a reference solution.
- **Goal compare** — result sets diffed cell-by-cell; matching cells highlight green.
- **Query pipeline** — clause stages (FROM, JOIN, WHERE, GROUP, HAVING, SELECT, DISTINCT, ORDER, LIMIT, plus WITH/UNION) light from your actual SQL; comments and string literals are ignored, and a failed run clears the bar.
- **Stage row counts** — after a successful run, each row-changing pipeline stage (FROM, JOIN, WHERE, GROUP, HAVING, DISTINCT) shows a badge with the number of rows flowing out of it, so fan-out, filtering, and grouping become visible numbers.
- **Alternative solutions** — clearing a level can reveal 1–2 other valid solutions with a short note on how they differ (e.g. `FILTER` vs `CASE`, correlated subquery vs window function). Every alternative is engine-verified against the goal by the test suite.
- **Meta commands** — `levels`, `hint`, `show goal`, `show solution`, `reset`, `sandbox`, `undo`, `help`.
- **Real undo** — each Run snapshots the database; Undo pops the last run (Reset returns to the seed).
- **Query golf** — counts executed *statements* (not Run-button clicks) vs par, tracked in `localStorage`.
- **Schema rail** — live tables, views, indexes, and column constraints (PK / NOT NULL / DEFAULT).
- **Open-transaction banner** — a `BEGIN` left open after an error is flagged, with the `ROLLBACK`/`COMMIT` escape shown.

## Quick start

```bash
npm install
npm run dev
```

Open the printed local URL. For a production build:

```bash
npm run build
npm run preview
```

### Tests & typecheck

```bash
npm run typecheck
npm test
```

The test suite runs **every level's solution** through the engine and asserts it
satisfies its goal, so the curriculum can't silently regress. It also replays
every SQL hint, checks i18n key/placeholder parity across fa/en/de, guards
`detectStages` against comments/strings, and proves the `requires` statement
gate blocks hardcoded-constant shortcuts.

## Architecture

```
src/
  engine/     sql.js wrapper, statement-aware runner, result compare, types
  levels/     level definitions, sequences, shared schemas
  commands/   console meta-command parser
  components/ schema rail (tables/views/indexes), editor, pipeline, result, goal
  i18n/       fa / en / de strings with a key+placeholder parity test
  App.tsx     modes (sandbox / level), win check, real undo, golf
```

See [DESIGN.md](./DESIGN.md) for the learnGitBranching → LearnSQL mapping and the
visual system.

### Level format

Prose fields (`name`, `hint`, dialog text) are trilingual `{ fa, en, de }`; SQL
fields (`schema`, `seed`, `solution`) are plain strings shared by all locales.

```ts
{
  id: 'intro-where',
  name: { fa: '…', en: 'Filter Rows', de: '…' },
  hint: { fa: '…', en: '…', de: '…' },   // points to the idea, not the answer
  schema: 'CREATE TABLE ...',
  seed: 'INSERT INTO ...',
  solution: "SELECT name FROM customers WHERE city = 'London';",
  goal: {
    type: 'result',
    columns: ['name'],
    rows: [['Ada Lovelace']],
    orderMatters: false,
    // requires: ['select'],  // optional: statement kinds that must appear
  },
  startDialog: [{ type: 'modal', markdowns: { fa: ['…'], en: ['…'], de: ['…'] } }],
  golfPar: 1,
  difficulty: 1, // 1–5 dots shown in the UI
  // altSolutions: [{ note: { fa, en, de }, sql: '…' }], // engine-verified by tests
}
```

## Deployment

Pushing to `main` runs [.github/workflows/deploy-pages.yml](./.github/workflows/deploy-pages.yml)
(typecheck → test → build → GitHub Pages).

## Roadmap

- Level builder + import/export (like LGB `build level` / `import level`)
- Shareable permalinks (`?level=...&sql=...`)
- Deeper advanced tier and a practice problem bank — see
  [docs/CONTENT-ROADMAP.md](./docs/CONTENT-ROADMAP.md) for the tracked plan

## Acknowledgments

A big thank you to everyone who opened issues and helped make LearnSQL better:

- [**Melika Bahmanabadi**](https://github.com/MelikaBahmanabadi) for carefully
  reviewing the application and helping resolve its issues with great attention
  to detail. Her thoroughness made a real difference in polishing LearnSQL.
- [**Akram Emrahnejad**](https://github.com/akramemrahnejad1992) for an
  extraordinary batch of deep, reproducible bug reports — from engine behavior
  and level design to the Persian RTL editor experience — each one written up
  with steps to reproduce and a suggested fix.
- [**Mohammad Salehi**](https://github.com/MSN68) for proposals that improved
  the learner's day-to-day workflow — keeping editor drafts and query history
  across reloads, and surfacing syntax mistakes before the Run button is ever
  pressed, so errors appear while typing instead of after a failed query.

Every report is read, and the ones fixed are acknowledged in the
[CHANGELOG](./CHANGELOG.md). Thank you!

## License

Released under the [Apache License 2.0](./LICENSE).

Copyright © 2026 Ali Sadeghi Aghili.
