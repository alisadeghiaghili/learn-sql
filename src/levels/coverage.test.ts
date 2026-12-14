/**
 * Coverage guard: asserts the tutorial now spans the full SQL syllabus.
 *
 * Each topic from the coverage table maps to at least one level. If a topic
 * loses its levels (deleted or unregistered), this fails so coverage cannot
 * silently regress below full-topic coverage.
 */
import { describe, expect, it } from 'vitest';
import { ensureLevelsLoaded, getAllLevels, getSequences, LEVEL_COUNT } from './index';

await ensureLevelsLoaded();

/** topic → level ids that teach it. */
const TOPICS: Record<string, string[]> = {
  'SELECT / projection': ['intro-select-all', 'intro-select-columns'],
  'WHERE / comparison': ['intro-where'],
  'Logical operators (AND/OR/NOT)': ['filters-and-or'],
  'IN / BETWEEN / LIKE / IS NULL': ['filters-in-between', 'filters-like-null'],
  'NOT LIKE (negated patterns)': ['filters-not-like'],
  'DISTINCT (deduplication)': ['filters-distinct'],
  'ORDER BY / LIMIT': ['intro-order-limit'],
  'OFFSET / pagination': ['intro-offset'],
  'Aggregate functions': ['groups-count'],
  'COUNT(*) vs COUNT(col) vs COUNT(DISTINCT col)': ['groups-count-null'],
  'Multi-column GROUP BY': ['groups-multi'],
  'GROUP BY': ['groups-count'],
  HAVING: ['groups-having'],
  'Primary & foreign keys (PK/FK, manual link via WHERE)': ['joins-keys'],
  'JOINs (INNER/LEFT) + CROSS/SELF/RIGHT/FULL': [
    'joins-inner',
    'joins-left',
    'joins-fanout',
    'aj-cross',
    'aj-self',
    'aj-right',
    'aj-full',
  ],
  'Anti-join (LEFT JOIN + IS NULL)': ['joins-antijoin'],
  'Cardinality & junction tables (N:M)': ['joins-cardinality'],
  'Subqueries (scalar/IN/EXISTS/derived)': [
    'subq-scalar',
    'subq-in',
    'subq-exists',
    'subq-derived',
  ],
  'CTEs (incl. recursive)': ['subq-cte', 'subq-recursive'],
  'Window functions': ['win-rank', 'win-running', 'win-partition', 'win-laglead'],
  'Window frames, NTILE, FIRST_VALUE': ['win-movavg', 'win-ntile', 'win-firstvalue'],
  'Percentile position (PERCENT_RANK / CUME_DIST)': ['win-percentile'],
  'Frame EXCLUDE (neighbor-only aggregation)': ['win-frame-exclude'],
  'FILTER clause (conditional aggregation)': ['win-filter-clause'],
  'DDL (CREATE/ALTER/DROP)': ['ddl-create', 'ddl-alter', 'ddl-drop'],
  'Data types & casting': ['ddl-types', 'fn-cast'],
  Constraints: ['ddl-constraints'],
  'DML (INSERT/UPDATE/DELETE)': [
    'dml-insert',
    'dml-insert-many',
    'dml-update',
    'dml-delete',
    'dml-upsert',
  ],
  'RETURNING clause': ['dml-returning'],
  'Foreign keys, PRAGMA enforcement, CASCADE': ['dml-fk-cascade'],
  'SELECT-before-mutation habit': ['dml-select-first'],
  'Set operations': ['set-union', 'set-union-all', 'set-intersect', 'set-except'],
  Views: ['view-basic', 'view-join', 'view-materialized'],
  'Indexes & performance': ['perf-index', 'perf-explain', 'perf-composite', 'perf-nostar'],
  'Sargability (range predicates vs functions on columns)': ['perf-sargable'],
  'Optimizer statistics & covering indexes (ANALYZE, EQP readout)': ['perf-analyze'],
  'Transactions & ACID': ['tx-commit', 'tx-atomic', 'tx-rollback', 'tx-acid'],
  'Isolation anomalies (lost update, dirty read, phantom)': ['tx-lost-update'],
  'Debugging broken queries (initialSql prefill)': [
    'debug-null-equality',
    'debug-left-join-where',
    'debug-not-in-null',
    'debug-fanout-sum',
    'debug-order-missing',
  ],
  'Predict the result (predict goal)': [
    'predict-leftjoin-rows',
    'predict-group-rows',
    'predict-join-filter-rows',
  ],
  'Capstone: schema design from spec + junction reporting': [
    'capstone-schema',
    'capstone-report',
    'capstone-tags',
  ],
  'Dialect tour (concat, date format, auto-increment)': [
    'dialect-strings',
    'dialect-dates',
    'dialect-autoinc',
  ],
  'Reporting: conditional-aggregation pivot': ['rep-pivot'],
  'Reporting: GROUP_CONCAT string aggregation': ['rep-group-concat'],
  'Reporting: keep-latest-per-group dedup (window + DELETE)': ['rep-dedup'],
  'Reporting: LAG growth over an aggregate (CTE + window)': ['rep-growth'],
  'Triggers: AFTER INSERT audit log (CREATE TRIGGER, NEW.*)': ['trig-audit'],
  'Triggers: derived counter maintained by a trigger': ['trig-stock'],
  'Triggers: AFTER UPDATE with OLD/NEW (UPDATE OF column)': ['trig-status-audit'],
  'Triggers: WHEN guard + AFTER DELETE (OLD only)': ['trig-when-clause'],
  'Modeling: 3NF decomposition of a denormalized table': ['mod-anomaly'],
  'Modeling: data migration with INSERT ... SELECT lookups': ['mod-migrate'],
  'Modeling: BCNF decomposition + denormalization trade-off': ['mod-bcnf'],
  'Portable SQL toolkit (dialect comparison of common differences)': ['dialect-portable'],
  'JSON documents in a column (json_extract, missing key = NULL)': ['json-extract'],
  'JSON arrays exploded into rows (json_each, table-valued function)': ['json-arrays'],
  'SQL injection: UNION exfiltration via concatenated input': ['sec-union-injection'],
  'SQL injection: login bypass via always-true condition': ['sec-auth-bypass'],
  'Functions & CASE': [
    'fn-string',
    'fn-concat',
    'fn-math',
    'fn-date',
    'fn-datetime',
    'fn-julianday',
    'fn-case',
    'fn-nullfns',
    'fn-ifnull',
    'fn-cast',
  ],
};

describe('syllabus coverage', () => {
  it('has no duplicate level ids', () => {
    const ids = getAllLevels().map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every registered sequence appears in the registry', () => {
    const seqIds = getSequences().map((s) => s.id);
    expect(new Set(seqIds).size).toBe(seqIds.length);
  });

  it('every topic is covered by at least one real, registered level', () => {
    const ids = new Set(getAllLevels().map((l) => l.id));
    const missing: string[] = [];
    for (const [topic, levelIds] of Object.entries(TOPICS)) {
      for (const id of levelIds) {
        if (!ids.has(id)) missing.push(`${topic} → ${id}`);
      }
      if (levelIds.length === 0) missing.push(`${topic} → (no levels)`);
    }
    expect(missing, `Uncovered/unknown: ${missing.join(', ')}`).toEqual([]);
  });

  it('teaches exactly 111 levels across the full syllabus', () => {
    // B3: pin the exact count so the README number cannot silently drift.
    // 23 sequences: intro 5, filters 5, joins 6, groups 4, functions 10,
    // advanced-joins 4, subqueries 6, window 10, ddl 5, dml 8, set-ops 4,
    // views 3, performance 6, transactions 5, debug 5, predict 3,
    // capstone 3, dialects 4, reporting 4, triggers 4, modeling 3,
    // json 2, security 2 = 111.
    // (window 7→10: R4 added percentile, frame-exclude, FILTER.
    //  triggers 2→4: R5; modeling 2→3: R6; performance 5→6: R7;
    //  transactions 4→5: R8; dialects 3→4: R9.
    //  json +2, security +2: R11/R12 — new sequences 22 and 23.)
    expect(getAllLevels().length).toBe(LEVEL_COUNT);
    expect(LEVEL_COUNT).toBe(111);
  });
});
