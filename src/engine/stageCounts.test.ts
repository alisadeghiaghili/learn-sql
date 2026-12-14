/**
 * Stage row-count tests: pure scanner/builder cases plus real-database
 * integration on the shop schema, and a no-throw guard that replays every
 * level's reference solution through the counter.
 */
import { describe, expect, it } from 'vitest';
import {
  buildStageCounts,
  computeStageRowCounts,
  findClausePositions,
  toPositionalClean,
  type StageCount,
} from './stageCounts';
import { createDatabase } from './db';
import { ensureLevelsLoaded, getAllLevels, shopSchema, shopSeed } from '../levels';

await ensureLevelsLoaded();

const stagesOf = (built: StageCount[] | null) => (built ?? []).map((c) => c.stage);

describe('toPositionalClean', () => {
  it('preserves length and blanks comments and string content', () => {
    const src = "SELECT 'a;b' /* c */ AS x FROM t -- tail\nWHERE y = 1";
    const clean = toPositionalClean(src);
    expect(clean.length).toBe(src.length);
    // String content and comment text are gone (blanked), code stays.
    expect(clean).not.toContain('a;b');
    expect(clean).not.toContain('c ');
    expect(clean).toContain('SELECT');
    expect(clean).toContain('FROM t');
    expect(clean).toContain('WHERE y = 1');
  });
});

describe('findClausePositions', () => {
  it('ignores clauses inside subqueries (depth > 0)', () => {
    const clean = toPositionalClean(
      'SELECT * FROM (SELECT a FROM inner_t WHERE x = 1) s WHERE s.a > 2',
    );
    const lower = clean.toLowerCase();
    const pos = findClausePositions(clean);
    // The outer FROM (textually first, depth 0) wins.
    expect(pos.from).toBe(lower.indexOf('from (select'));
    // The inner WHERE is at depth 1 and skipped; the reported WHERE is the
    // outer one (textually last here).
    expect(lower.indexOf('where x = 1')).toBeGreaterThan(-1); // inner exists
    expect(pos.where).toBe(lower.lastIndexOf('where'));
    expect(pos.where).not.toBe(lower.indexOf('where x = 1'));
  });

  it('requires BY after GROUP/ORDER and derives DISTINCT from SELECT', () => {
    const clean = toPositionalClean('SELECT DISTINCT a, COUNT(*) FROM t GROUP BY a ORDER BY a');
    const pos = findClausePositions(clean);
    expect(pos.select).toBe(0);
    expect(pos.distinct).toBe('SELECT '.length);
    expect(pos.group).toBe(clean.toLowerCase().indexOf('group by'));
    expect(pos.order).toBe(clean.toLowerCase().indexOf('order by'));
  });

  it('flags top-level set operations', () => {
    const clean = toPositionalClean('SELECT 1 UNION SELECT 2');
    const pos = findClausePositions(clean);
    expect(pos.setops).toBe(clean.toLowerCase().indexOf('union'));
  });
});

describe('buildStageCounts', () => {
  it('returns null for set operations and non-SELECT statements', () => {
    expect(buildStageCounts('SELECT 1 UNION SELECT 2')).toBeNull();
    expect(buildStageCounts('INSERT INTO t SELECT * FROM u')).toBeNull();
    expect(buildStageCounts('CREATE TABLE t (a INTEGER)')).toBeNull();
    expect(buildStageCounts('   ')).toBeNull();
  });

  it('builds from/join/where/group/having counts for a full pipeline query', () => {
    const sql =
      'SELECT c.name, COUNT(*) FROM customers c JOIN orders o ON o.customer_id = c.id ' +
      'WHERE o.quantity > 1 GROUP BY c.name HAVING COUNT(*) >= 1 ORDER BY c.name';
    const built = buildStageCounts(sql);
    expect(stagesOf(built)).toEqual(['join', 'from', 'where', 'group', 'having']);
    // The JOIN prefix stops before WHERE; the WHERE prefix keeps the join.
    const joinQ = built!.find((c) => c.stage === 'join')!.sql;
    expect(joinQ).toContain('JOIN orders');
    expect(joinQ).not.toContain('WHERE');
    const whereQ = built!.find((c) => c.stage === 'where')!.sql;
    expect(whereQ).toContain('WHERE o.quantity > 1');
    expect(whereQ).not.toContain('GROUP BY');
    // The FROM badge counts the first table alone.
    expect(built!.find((c) => c.stage === 'from')!.sql).toBe('SELECT COUNT(*) AS n FROM customers');
  });

  it('strips DISTINCT from upstream prefixes but keeps it for the DISTINCT badge', () => {
    const sql = 'SELECT DISTINCT customer_id FROM orders WHERE quantity > 1';
    const built = buildStageCounts(sql);
    expect(stagesOf(built)).toEqual(['from', 'where', 'distinct']);
    const whereQ = built!.find((c) => c.stage === 'where')!.sql;
    expect(whereQ).not.toContain('DISTINCT');
    const distinctQ = built!.find((c) => c.stage === 'distinct')!.sql;
    expect(distinctQ).toContain('DISTINCT');
  });

  it('tolerates a leading mission comment', () => {
    const sql = '-- Find the paid orders\nSELECT * FROM orders WHERE quantity > 1;';
    const built = buildStageCounts(sql);
    expect(stagesOf(built)).toEqual(['from', 'where']);
  });

  it('uses only the last statement of a script', () => {
    const sql = 'SELECT * FROM customers; SELECT * FROM orders WHERE quantity > 1;';
    const built = buildStageCounts(sql);
    expect(stagesOf(built)).toEqual(['from', 'where']);
    expect(built!.find((c) => c.stage === 'where')!.sql).toContain('quantity > 1');
  });
});

describe('computeStageRowCounts on the shop schema', () => {
  it('counts rows flowing out of join, where, group, and having', async () => {
    const db = await createDatabase(shopSchema, shopSeed);
    try {
      const counts = computeStageRowCounts(
        db,
        'SELECT c.name, COUNT(*) AS n FROM customers c ' +
          'JOIN orders o ON o.customer_id = c.id ' +
          'WHERE o.quantity > 1 GROUP BY c.name HAVING COUNT(*) >= 1;',
      );
      // 5 customers; every order joins (10 rows); quantity > 1 keeps orders
      // 2, 4, 6, 8 (4 rows); those form 4 customer groups; HAVING >= 1 keeps
      // all 4.
      expect(counts).toEqual({ from: 5, join: 10, where: 4, group: 4, having: 4 });
    } finally {
      db.close();
    }
  });

  it('counts the deduplicated rows for a DISTINCT query', async () => {
    const db = await createDatabase(shopSchema, shopSeed);
    try {
      const counts = computeStageRowCounts(db, 'SELECT DISTINCT customer_id FROM orders;');
      expect(counts).toEqual({ from: 10, distinct: 5 });
    } finally {
      db.close();
    }
  });

  it('counts a CTE query via its outer shape', async () => {
    const db = await createDatabase(shopSchema, shopSeed);
    try {
      const counts = computeStageRowCounts(
        db,
        'WITH big AS (SELECT * FROM orders WHERE quantity >= 2) SELECT COUNT(*) AS n FROM big;',
      );
      // The outer FROM reads the CTE `big` (4 rows with quantity >= 2); the
      // inner WHERE is depth-1 and contributes no badge.
      expect(counts).toEqual({ from: 4 });
    } finally {
      db.close();
    }
  });

  it('returns null for non-SELECT statements', async () => {
    const db = await createDatabase(shopSchema, shopSeed);
    try {
      expect(computeStageRowCounts(db, 'DELETE FROM orders WHERE id = 1;')).toBeNull();
    } finally {
      db.close();
    }
  });
});

describe('every level solution is count-safe', () => {
  it('never throws on any registered level solution', async () => {
    let withBadges = 0;
    for (const level of getAllLevels()) {
      const db = await createDatabase(level.schema, level.seed);
      try {
        const counts = computeStageRowCounts(db, level.solution);
        if (counts) withBadges += 1;
      } finally {
        db.close();
      }
    }
    // Sanity: the counter is actually exercised by the curriculum, not just
    // silently returning null everywhere.
    expect(withBadges).toBeGreaterThan(50);
  });
});
