/**
 * End-to-end engine tests against the shop schema and level solutions.
 */

import { describe, expect, it } from 'vitest';
import { createDatabase } from './db';
import { compareResults, extractPrediction } from './compare';
import { SqlError } from './types';
import { ensureLevelsLoaded, getAllLevels, shopSchema, shopSeed } from '../levels';

await ensureLevelsLoaded();

describe('LearnSqlDb', () => {
  it('seeds the shop schema and runs SELECT', async () => {
    const db = await createDatabase(shopSchema, shopSeed);
    const res = db.run('SELECT COUNT(*) AS n FROM customers');
    expect(res.result.rows[0][0]).toBe(5);
    const tables = db
      .listTables()
      .map((t) => t.name)
      .sort();
    expect(tables).toEqual(['customers', 'orders', 'products']);
    db.close();
  });

  it('throws SqlError on bad SQL', async () => {
    const db = await createDatabase(shopSchema, shopSeed);
    expect(() => db.run('SELEC * FROM nope')).toThrow();
    db.close();
  });
});

describe('validate (pre-execution syntax check, #61)', () => {
  it('returns null for valid SQL, empty input, and half-typed queries', async () => {
    const db = await createDatabase(shopSchema, shopSeed);
    expect(db.validate('SELECT * FROM customers;')).toBeNull();
    expect(db.validate('   ')).toBeNull();
    // "incomplete input" is mid-typing, not an error.
    expect(db.validate('SELECT * FROM')).toBeNull();
    db.close();
  });

  it('flags wrong clause order before execution', async () => {
    const db = await createDatabase(shopSchema, shopSeed);
    const err = db.validate("SELECT * FROM customers ORDER BY name WHERE city = 'Tehran';");
    expect(err).toMatch(/syntax error/i);
    // The raw format explainSqlError patterns on: near "TOKEN": syntax error.
    expect(err).toContain('near "WHERE"');
    db.close();
  });

  it('checks every statement of a multi-statement script', async () => {
    const db = await createDatabase(shopSchema, shopSeed);
    expect(db.validate('SELECT 1; SELEC 2')).toMatch(/syntax error/i);
    expect(db.validate('SELECT 1; SELECT 2;')).toBeNull();
    db.close();
  });
});

describe('multi-statement run reports (#77)', () => {
  it('collects one result per successful statement', async () => {
    const db = await createDatabase(shopSchema, shopSeed);
    const report = db.run('SELECT 1 AS a; SELECT 2 AS b;');
    expect(report.results).toHaveLength(2);
    expect(report.results[0].rows[0][0]).toBe(1);
    expect(report.results[1].rows[0][0]).toBe(2);
    // The single-result view keeps using the last one (win-check contract).
    expect(report.result.rows[0][0]).toBe(2);
    db.close();
  });

  it('attaches the successful results to SqlError when a statement fails', async () => {
    const db = await createDatabase(shopSchema, shopSeed);
    try {
      db.run('SELECT 1 AS a; SELEC 2');
      expect.unreachable('should have thrown');
    } catch (err) {
      expect(err).toBeInstanceOf(SqlError);
      const e = err as SqlError;
      expect(e.results).toHaveLength(1);
      expect(e.results?.[0].rows[0][0]).toBe(1);
      expect(e.failedAt).toBe(2);
    }
    db.close();
  });
});

describe('level solutions satisfy goals', () => {
  for (const level of getAllLevels()) {
    it(level.id, async () => {
      const db = await createDatabase(level.schema, level.seed);
      const res = db.run(level.solution).result;
      // Pure-DDL solutions (schema goals) return no result set.
      if (level.goal.type !== 'schema') {
        expect(res.columns.length).toBeGreaterThan(0);
      }

      if (level.goal.type === 'result') {
        const check = compareResults(res, level.goal);
        expect(check.solved, `${level.id}: ${check.reason}`).toBe(true);
      } else if (level.goal.type === 'table') {
        const dump = db.dumpTable(level.goal.table);
        const check = compareResults(dump, level.goal);
        expect(check.solved, `${level.id}: ${check.reason}`).toBe(true);
      } else if (level.goal.type === 'schema') {
        const missing = level.goal.tables.filter((name) => !db.hasTable(name));
        expect(missing, `${level.id}: missing tables`).toEqual([]);
      } else if (level.goal.type === 'predict') {
        expect(extractPrediction(level.solution), `${level.id}: prediction`).toBe(level.goal.rows);
        expect(res.rows.length, `${level.id}: predicted != actual`).toBe(level.goal.rows);
      }
      db.close();
    });
  }
});
