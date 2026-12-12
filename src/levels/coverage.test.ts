/**
 * Coverage guard: asserts the tutorial now spans the full SQL syllabus.
 *
 * Each topic from the coverage table maps to at least one level. If a topic
 * loses its levels (deleted or unregistered), this fails so coverage cannot
 * silently regress below full-topic coverage.
 */
import { describe, expect, it } from 'vitest';
import { allLevels, sequences } from './index';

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
  'HAVING': ['groups-having'],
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
  'DDL (CREATE/ALTER/DROP)': ['ddl-create', 'ddl-alter', 'ddl-drop'],
  'Data types & casting': ['ddl-types', 'fn-cast'],
  'Constraints': ['ddl-constraints'],
  'DML (INSERT/UPDATE/DELETE)': ['dml-insert', 'dml-insert-many', 'dml-update', 'dml-delete', 'dml-upsert'],
  'RETURNING clause': ['dml-returning'],
  'Foreign keys, PRAGMA enforcement, CASCADE': ['dml-fk-cascade'],
  'SELECT-before-mutation habit': ['dml-select-first'],
  'Set operations': ['set-union', 'set-union-all', 'set-intersect', 'set-except'],
  'Views': ['view-basic', 'view-join', 'view-materialized'],
  'Indexes & performance': ['perf-index', 'perf-explain', 'perf-composite', 'perf-nostar'],
  'Sargability (range predicates vs functions on columns)': ['perf-sargable'],
  'Transactions & ACID': ['tx-commit', 'tx-atomic', 'tx-rollback', 'tx-acid'],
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
  'Modeling: 3NF decomposition of a denormalized table': ['mod-anomaly'],
  'Modeling: data migration with INSERT ... SELECT lookups': ['mod-migrate'],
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
    const ids = allLevels.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every registered sequence appears in the registry', () => {
    const seqIds = sequences.map((s) => s.id);
    expect(new Set(seqIds).size).toBe(seqIds.length);
  });

  it('every topic is covered by at least one real, registered level', () => {
    const ids = new Set(allLevels.map((l) => l.id));
    const missing: string[] = [];
    for (const [topic, levelIds] of Object.entries(TOPICS)) {
      for (const id of levelIds) {
        if (!ids.has(id)) missing.push(`${topic} → ${id}`);
      }
      if (levelIds.length === 0) missing.push(`${topic} → (no levels)`);
    }
    expect(missing, `Uncovered/unknown: ${missing.join(', ')}`).toEqual([]);
  });

  it('teaches exactly 98 levels across the full syllabus', () => {
    // B3: pin the exact count so the README number cannot silently drift.
    // 21 sequences: intro 5, filters 5, joins 6, groups 4, functions 10,
    // advanced-joins 4, subqueries 6, window 7, ddl 5, dml 8, set-ops 4,
    // views 3, performance 5, transactions 4, debug 5, predict 3,
    // capstone 3, dialects 3, reporting 4, triggers 2, modeling 2 = 98.
    expect(allLevels.length).toBe(98);
  });
});
