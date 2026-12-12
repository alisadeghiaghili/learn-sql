/**
 * Practice section guards (roadmap R10b):
 * 1. Determinism — the same seed always produces the same shop (and so the
 *    same shareable challenge).
 * 2. The anti-join template always has something to find (the generator
 *    guarantees at least two customers never order).
 * 3. Replay — every template's reference solution reaches its computed goal
 *    for many seeds; a broken template fails CI like a broken level would.
 */
import { describe, expect, it } from 'vitest';
import { createDatabase } from '../engine/db';
import { compareResults } from '../engine/compare';
import { generateShop } from './generator';
import { buildChallenge } from './challenge';
import { practiceTemplates } from './templates';

const SEEDS = [1, 7, 13, 42, 99, 2024, 31337];

describe('practice generator determinism', () => {
  it('same seed ⇒ byte-identical SQL; different seeds differ', () => {
    const a = generateShop(42);
    const b = generateShop(42);
    const c = generateShop(43);
    expect(a.seedSql).toBe(b.seedSql);
    expect(a.seedSql).not.toBe(c.seedSql);
  });

  it('at least two customers never order (anti-join always solvable)', async () => {
    for (const seed of SEEDS) {
      const shop = generateShop(seed);
      const db = await createDatabase(shop.schema, shop.seedSql);
      try {
        const never = db.run(
          `SELECT COUNT(*) AS n FROM customers
           WHERE id NOT IN (SELECT customer_id FROM orders)`,
        ).result;
        expect(Number(never.rows[0][0]), `seed=${seed}`).toBeGreaterThanOrEqual(2);
      } finally {
        db.close();
      }
    }
  });

  it('buildChallenge is deterministic for the same (seed, template)', async () => {
    const a = await buildChallenge(42, 'top-product');
    const b = await buildChallenge(42, 'top-product');
    expect(a.seedSql).toBe(b.seedSql);
    expect(a.goal).toEqual(b.goal);
  });
});

describe('practice template replay', () => {
  it('covers a useful set of templates', () => {
    expect(practiceTemplates.length).toBeGreaterThanOrEqual(6);
  });

  for (const template of practiceTemplates) {
    it(`${template.id}: reference solution reaches the computed goal`, async () => {
      for (const seed of SEEDS) {
        const ch = await buildChallenge(seed, template.id);
        const db = await createDatabase(ch.schema, ch.seedSql);
        try {
          const res = db.run(ch.solution).result;
          const check = compareResults(res, ch.goal);
          expect(check.solved, `${template.id} seed=${seed}: ${check.reason}`).toBe(true);
        } finally {
          db.close();
        }
      }
    });
  }
});
