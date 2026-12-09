/**
 * Guidance layer on top of raw SQLite errors (#61/#62).
 */
import { describe, expect, it } from 'vitest';
import { explainSqlError } from './syntaxHelp';

describe('explainSqlError', () => {
  it('keeps the raw engine message verbatim', () => {
    const out = explainSqlError('SELECT 1;', 'near "WHERE": syntax error', 'en');
    expect(out.message).toBe('near "WHERE": syntax error');
  });

  it('explains clause order (WHERE after ORDER BY)', () => {
    const sql = "SELECT * FROM customers ORDER BY name WHERE city = 'Tehran';";
    const out = explainSqlError(sql, 'near "WHERE": syntax error', 'en');
    expect(out.hint).toContain('WHERE must come before ORDER BY');
  });

  it('explains GROUP BY after HAVING (multi-word clause, short token)', () => {
    const sql = 'SELECT dept FROM customers HAVING COUNT(*) > 1 GROUP BY dept;';
    const out = explainSqlError(sql, 'near "GROUP": syntax error', 'en');
    expect(out.hint).toContain('GROUP BY must come before HAVING');
  });

  it('stays quiet when top-level clauses are in order (subquery case)', () => {
    const sql =
      'SELECT * FROM (SELECT name FROM customers ORDER BY name) c WHERE 1 = 1 WHERE 2 = 2;';
    const out = explainSqlError(sql, 'near "WHERE": syntax error', 'en');
    // The subquery's ORDER BY must not leak in; the repeated WHERE is a
    // different problem, so no clause-order rule is offered.
    expect(out.hint).toBeNull();
  });

  it('suggests the intended keyword for a typo', () => {
    const out = explainSqlError(
      'SELEC * FROM customers;',
      'near "SELEC": syntax error',
      'en',
    );
    expect(out.hint).toBe('Did you mean "SELECT"?');
  });

  it('points unknown tables at the Schema panel', () => {
    const out = explainSqlError(
      'SELECT * FROM employies;',
      'no such table: employies',
      'en',
    );
    expect(out.hint).toContain('employies');
    expect(out.hint).toContain('Schema panel');
  });

  it('points unknown columns at the Schema panel', () => {
    const out = explainSqlError(
      'SELECT salry FROM customers;',
      'no such column: salry',
      'en',
    );
    expect(out.hint).toContain('salry');
  });

  it('leaves unrecognized errors without a hint', () => {
    const out = explainSqlError('SELECT 1 +; ', 'near ")": syntax error', 'en');
    expect(out.hint).toBeNull();
  });

  it('checks every statement of a script', () => {
    const sql = 'SELECT 1; SELECT * FROM customers ORDER BY name WHERE x = 1;';
    const out = explainSqlError(sql, 'near "WHERE": syntax error', 'en');
    expect(out.hint).toContain('WHERE must come before ORDER BY');
  });

  it('localizes the guidance (fa)', () => {
    const sql = "SELECT * FROM customers ORDER BY name WHERE city = 'Tehran';";
    const out = explainSqlError(sql, 'near "WHERE": syntax error', 'fa');
    expect(out.hint).toContain('ORDER BY');
    expect(out.hint).toMatch(/باید قبل از/);
  });
});