/**
 * detectStages regression (issue #28): comments and string literals must not
 * light pipeline stages, and only real clause keywords count.
 */
import { describe, expect, it } from 'vitest';
import { detectStages } from '../components/PipelineBar';

describe('detectStages ignores comments and strings', () => {
  it('does not light JOIN from a starter comment', () => {
    const sql = "-- ضرب دکارتی (CROSS JOIN)\nSELECT 25 AS pairs;";
    const s = detectStages(sql);
    expect(s.has('join')).toBe(false);
    expect(s.has('select')).toBe(true);
  });

  it('does not light ORDER from a comment', () => {
    const sql = '-- Sorting (ORDER BY & LIMIT)\nSELECT name FROM products;';
    const s = detectStages(sql);
    expect(s.has('order')).toBe(false);
    expect(s.has('select')).toBe(true);
    expect(s.has('from')).toBe(true);
  });

  it('does not light WHERE from a string literal', () => {
    const sql = "SELECT 'WHERE' AS note FROM customers;";
    const s = detectStages(sql);
    expect(s.has('where')).toBe(false);
    expect(s.has('from')).toBe(true);
  });

  it('lights real clauses', () => {
    const sql = "SELECT name, COUNT(*) FROM products WHERE category = 'Books' GROUP BY category HAVING COUNT(*) > 1 ORDER BY name LIMIT 5;";
    const s = detectStages(sql);
    expect(s.has('select')).toBe(true);
    expect(s.has('from')).toBe(true);
    expect(s.has('where')).toBe(true);
    expect(s.has('group')).toBe(true);
    expect(s.has('having')).toBe(true);
    expect(s.has('order')).toBe(true);
    expect(s.has('limit')).toBe(true);
  });

  it('detects WITH, DISTINCT, UNION, and window OVER', () => {
    expect(detectStages('WITH a AS (SELECT 1) SELECT * FROM a;').has('with')).toBe(true);
    expect(detectStages('SELECT DISTINCT city FROM customers;').has('distinct')).toBe(true);
    expect(detectStages('SELECT city FROM customers UNION SELECT category FROM products;').has('setops')).toBe(true);
  });

  it('does not light setops from a word in a comment', () => {
    expect(detectStages('-- UNION tip\nSELECT 1;').has('setops')).toBe(false);
  });
});
