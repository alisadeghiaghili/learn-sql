/**
 * Practice section guards (roadmap R10b + practice expansion):
 * 1. Determinism — the same seed always produces the same dataset (and so the
 *    same shareable challenge), for every dataset.
 * 2. Generator guarantees — the anti-join template always has something to
 *    find, and the employees/events datasets keep the shapes their templates
 *    rely on (a root, ≥2 departments, ≥2 users, ≥2 days, …).
 * 3. Replay — every template's reference solution reaches its computed goal
 *    for many seeds; a broken template fails CI like a broken level would.
 * 4. Metadata — unique ids, trilingual title/prompt, valid dataset/skill.
 */
import { describe, expect, it } from 'vitest';
import { createDatabase } from '../engine/db';
import { compareResults } from '../engine/compare';
import { LOCALES } from '../i18n';
import { localize } from '../levels/types';
import { generateShop } from './generator';
import { generateEmployees } from './employees';
import { generateEvents } from './events';
import { buildChallenge } from './challenge';
import { practiceTemplates, type SkillCluster } from './templates';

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

describe('employees dataset generator', () => {
  it('same seed ⇒ byte-identical SQL; different seeds differ', () => {
    const a = generateEmployees(42);
    const b = generateEmployees(42);
    const c = generateEmployees(43);
    expect(a.seedSql).toBe(b.seedSql);
    expect(a.seedSql).not.toBe(c.seedSql);
  });

  it('keeps the shape the hierarchy templates rely on', async () => {
    for (const seed of SEEDS) {
      const data = generateEmployees(seed);
      const db = await createDatabase(data.schema, data.seedSql);
      try {
        const one = (sql: string): number =>
          Number(db.run(sql).result.rows[0][0]);
        // exactly one root (the CEO)
        expect(one(`SELECT COUNT(*) FROM employees WHERE manager_id IS NULL`), `seed=${seed}`).toBe(1);
        // at least one manager with at least one report
        expect(one(`SELECT COUNT(DISTINCT manager_id) FROM employees WHERE manager_id IS NOT NULL`), `seed=${seed}`).toBeGreaterThanOrEqual(1);
        // at least two distinct departments
        expect(one(`SELECT COUNT(DISTINCT department) FROM employees`), `seed=${seed}`).toBeGreaterThanOrEqual(2);
        // every non-root manager_id points at an existing earlier row (valid tree)
        const dangling = one(`SELECT COUNT(*) FROM employees e
                              WHERE e.manager_id IS NOT NULL
                                AND e.manager_id NOT IN (SELECT id FROM employees)`);
        expect(dangling, `seed=${seed}`).toBe(0);
      } finally {
        db.close();
      }
    }
  });
});

describe('events dataset generator', () => {
  it('same seed ⇒ byte-identical SQL; different seeds differ', () => {
    const a = generateEvents(42);
    const b = generateEvents(42);
    const c = generateEvents(43);
    expect(a.seedSql).toBe(b.seedSql);
    expect(a.seedSql).not.toBe(c.seedSql);
  });

  it('keeps the shape the time-series templates rely on', async () => {
    for (const seed of SEEDS) {
      const data = generateEvents(seed);
      const db = await createDatabase(data.schema, data.seedSql);
      try {
        const one = (sql: string): number =>
          Number(db.run(sql).result.rows[0][0]);
        // at least two users, two event types and two days are represented
        expect(one(`SELECT COUNT(DISTINCT user_id) FROM events`), `seed=${seed}`).toBeGreaterThanOrEqual(2);
        expect(one(`SELECT COUNT(DISTINCT event_type) FROM events`), `seed=${seed}`).toBeGreaterThanOrEqual(2);
        expect(one(`SELECT COUNT(DISTINCT strftime('%Y-%m-%d', event_ts)) FROM events`), `seed=${seed}`).toBeGreaterThanOrEqual(2);
      } finally {
        db.close();
      }
    }
  });
});

describe('practice template metadata', () => {
  it('has unique template ids', () => {
    const ids = practiceTemplates.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('carries a trilingual title and prompt', () => {
    for (const tpl of practiceTemplates) {
      for (const { code } of LOCALES) {
        expect(localize(tpl.title, code).trim(), `${tpl.id} title (${code})`).not.toBe('');
        expect(localize(tpl.prompt, code).trim(), `${tpl.id} prompt (${code})`).not.toBe('');
      }
    }
  });

  it('declares a valid dataset, skill and difficulty', () => {
    const skills: SkillCluster[] = [
      'aggregation', 'joins', 'window', 'ctes', 'conditional',
      'strings', 'dates', 'subqueries', 'setops',
    ];
    const datasets = ['shop', 'employees', 'events'];
    for (const tpl of practiceTemplates) {
      expect(datasets, `${tpl.id} dataset`).toContain(tpl.dataset);
      expect(skills, `${tpl.id} skill`).toContain(tpl.skill);
      expect([1, 2, 3, 4, 5], `${tpl.id} difficulty`).toContain(tpl.difficulty);
    }
  });
});

describe('practice template replay', () => {
  it('covers a useful set of templates across every dataset and skill', () => {
    // Bumped by the practice expansion: the library spans all three datasets
    // and every skill cluster. Lower this pin only with a real reason.
    expect(practiceTemplates.length).toBeGreaterThanOrEqual(40);
    const datasets = new Set(practiceTemplates.map((t) => t.dataset));
    expect([...datasets].sort()).toEqual(['employees', 'events', 'shop']);
    const skills = new Set(practiceTemplates.map((t) => t.skill));
    for (const skill of [
      'aggregation', 'joins', 'window', 'ctes', 'conditional',
      'strings', 'dates', 'subqueries', 'setops',
    ] as SkillCluster[]) {
      expect(skills.has(skill), `skill ${skill} missing`).toBe(true);
    }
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
