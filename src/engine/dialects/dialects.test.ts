/**
 * Dialect transpiler tests (roadmap R16).
 *
 * Two layers:
 * 1. Per-rule unit tests with realistic dialect input.
 * 2. The safety property: every registered level's reference solution is
 *    pure SQLite, so transpiling it under any dialect must be the identity
 *    and must never be blocked — that proves the rules never misfire on
 *    plain SQLite (the guarantee the UI layer relies on).
 */
import { describe, expect, it } from 'vitest';
import { transpile } from './index';
import { ensureLevelsLoaded, getAllLevels } from '../../levels';

await ensureLevelsLoaded();

/** Run the rules and return the final SQL (throws on blocked for convenience). */
function x(sql: string, dialect: 'postgres' | 'mysql' | 'sqlserver' | 'oracle'): string {
  const r = transpile(sql, dialect);
  expect(r.blocked, `unexpected block: ${r.blocked?.message ?? ''}`).toBeNull();
  return r.sql;
}

describe('transpiler: identifiers', () => {
  it('converts MySQL backticks and SQL Server brackets to quoted identifiers', () => {
    expect(x('SELECT `name` FROM `users`;', 'mysql')).toBe('SELECT "name" FROM "users";');
    expect(x('SELECT [name] FROM [dbo].[users];', 'sqlserver')).toBe(
      'SELECT "name" FROM "dbo"."users";',
    );
  });

  it('never touches identifiers-looking text inside string literals', () => {
    const out = x("SELECT '`not an ident`' AS s FROM `t`;", 'mysql');
    expect(out).toContain("'`not an ident`'");
    expect(out).toContain('FROM "t"');
  });
});

describe('transpiler: the seven families', () => {
  it('CONCAT → || (nested and multi-arg)', () => {
    expect(x("SELECT CONCAT(name, ' (', city, ')') FROM t;", 'mysql')).toBe(
      "SELECT (name || ' (' || city || ')') FROM t;",
    );
    expect(x('SELECT CONCAT(a, CONCAT(b, c)) FROM t;', 'sqlserver')).toBe(
      'SELECT (a || (b || c)) FROM t;',
    );
  });

  it('ISNULL/NVL → COALESCE', () => {
    expect(x('SELECT ISNULL(a, b) FROM t;', 'sqlserver')).toBe('SELECT COALESCE(a, b) FROM t;');
    expect(x('SELECT NVL(a, b) FROM t;', 'oracle')).toBe('SELECT COALESCE(a, b) FROM t;');
  });

  it('STRING_AGG → group_concat; GROUP_CONCAT SEPARATOR → group_concat', () => {
    expect(x("SELECT STRING_AGG(name, ', ') FROM t;", 'postgres')).toBe(
      "SELECT group_concat(name, ', ') FROM t;",
    );
    expect(x("SELECT GROUP_CONCAT(name SEPARATOR ', ') FROM t;", 'mysql')).toBe(
      "SELECT group_concat(name, ', ') FROM t;",
    );
  });

  it('TOP / FETCH / OFFSET pagination → LIMIT', () => {
    expect(x('SELECT TOP 5 name FROM t ORDER BY name;', 'sqlserver')).toBe(
      'SELECT name FROM t ORDER BY name LIMIT 5;',
    );
    expect(x('SELECT TOP (3) name FROM t;', 'sqlserver')).toBe('SELECT name FROM t LIMIT 3;');
    expect(x('SELECT name FROM t FETCH FIRST 5 ROWS ONLY;', 'postgres')).toBe(
      'SELECT name FROM t LIMIT 5;',
    );
    expect(
      x('SELECT name FROM t ORDER BY name OFFSET 10 ROWS FETCH NEXT 5 ROWS ONLY;', 'sqlserver'),
    ).toBe('SELECT name FROM t ORDER BY name LIMIT 5 OFFSET 10;');
    expect(x('SELECT name FROM t OFFSET 10 ROWS;', 'postgres')).toBe(
      'SELECT name FROM t LIMIT -1 OFFSET 10;',
    );
    expect(x('SELECT name FROM t LIMIT 2, 5;', 'mysql')).toBe(
      'SELECT name FROM t LIMIT 5 OFFSET 2;',
    );
  });

  it('NULL fallback: IFNULL passes through (SQLite has it)', () => {
    expect(x('SELECT IFNULL(a, b) FROM t;', 'mysql')).toBe('SELECT IFNULL(a, b) FROM t;');
  });

  it('date formatting: DATE_FORMAT / to_char / FORMAT → strftime', () => {
    expect(x("SELECT DATE_FORMAT(order_date, '%Y-%m') FROM t;", 'mysql')).toBe(
      "SELECT strftime('%Y-%m', order_date) FROM t;",
    );
    expect(x("SELECT to_char(order_date, 'YYYY-MM-DD') FROM t;", 'postgres')).toBe(
      "SELECT strftime('%Y-%m-%d', order_date) FROM t;",
    );
    expect(x("SELECT TO_CHAR(order_date, 'YYYY-MM') FROM t;", 'oracle')).toBe(
      "SELECT strftime('%Y-%m', order_date) FROM t;",
    );
    expect(x("SELECT FORMAT(order_date, 'yyyy-MM-dd') FROM t;", 'sqlserver')).toBe(
      "SELECT strftime('%Y-%m-%d', order_date) FROM t;",
    );
  });

  it('auto-increment DDL', () => {
    expect(x('CREATE TABLE t (id INT AUTO_INCREMENT PRIMARY KEY, v TEXT);', 'mysql')).toBe(
      'CREATE TABLE t (id INTEGER PRIMARY KEY AUTOINCREMENT, v TEXT);',
    );
    expect(x('CREATE TABLE t (id SERIAL PRIMARY KEY, v TEXT);', 'postgres')).toBe(
      'CREATE TABLE t (id INTEGER PRIMARY KEY, v TEXT);',
    );
    expect(x('CREATE TABLE t (id INT IDENTITY(1,1) PRIMARY KEY, v TEXT);', 'sqlserver')).toBe(
      'CREATE TABLE t (id INTEGER PRIMARY KEY, v TEXT);',
    );
  });

  it('PG ::cast → CAST', () => {
    expect(x('SELECT price::int FROM t;', 'postgres')).toBe('SELECT CAST(price AS int) FROM t;');
  });

  it('NOW()/GETDATE()/SYSDATE → CURRENT_TIMESTAMP', () => {
    expect(x('SELECT NOW();', 'mysql')).toBe('SELECT CURRENT_TIMESTAMP;');
    expect(x('SELECT GETDATE();', 'sqlserver')).toBe('SELECT CURRENT_TIMESTAMP;');
    expect(x('SELECT SYSDATE FROM dual;', 'oracle')).toBe('SELECT CURRENT_TIMESTAMP FROM dual;');
  });
});

describe('transpiler: blocked constructs', () => {
  it('blocks MERGE / DATEADD / INTERVAL / DECODE / LISTAGG / OUTPUT / SEQUENCE / bare EXPLAIN', () => {
    const cases: Array<[string, 'mysql' | 'postgres' | 'sqlserver' | 'oracle', string]> = [
      [
        'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET v = s.v;',
        'sqlserver',
        'MERGE',
      ],
      ['SELECT DATEADD(day, 1, d) FROM t;', 'sqlserver', 'DATEADD'],
      ['SELECT d + INTERVAL 1 day FROM t;', 'postgres', 'INTERVAL'],
      ["SELECT DECODE(status, 'a', 1, 0) FROM t;", 'oracle', 'DECODE'],
      ["SELECT LISTAGG(name, ', ') WITHIN GROUP (ORDER BY name) FROM t;", 'oracle', 'LISTAGG'],
      ['UPDATE t SET v = 1 OUTPUT INSERTED.id;', 'sqlserver', 'OUTPUT'],
      ['CREATE SEQUENCE s START WITH 1;', 'oracle', 'CREATE SEQUENCE'],
      ['EXPLAIN SELECT 1;', 'postgres', 'EXPLAIN'],
    ];
    for (const [sql, dialect, token] of cases) {
      const r = transpile(sql, dialect);
      expect(r.blocked, `${dialect}: ${sql.slice(0, 40)}`).not.toBeNull();
      expect(r.blocked?.token).toContain(token);
    }
  });

  it('allows SQLite-style EXPLAIN QUERY PLAN through', () => {
    const r = transpile('EXPLAIN QUERY PLAN SELECT 1;', 'postgres');
    expect(r.blocked).toBeNull();
  });

  it('blocks unmappable date format tokens instead of guessing', () => {
    const r = transpile("SELECT DATE_FORMAT(d, '%W %M') FROM t;", 'mysql');
    expect(r.blocked).not.toBeNull();
    expect(r.blocked?.token).toBe('DATE_FORMAT');
  });
});

describe('transpiler: TOP diagnostics (owner-reported case)', () => {
  it('blocks TOP without a count in SQL Server with a teaching message', () => {
    const r = transpile('SELECT TOP * FROM customers;', 'sqlserver');
    expect(r.blocked).not.toBeNull();
    expect(r.blocked?.token).toBe('TOP');
    expect(r.blocked?.message.en).toContain('TOP 5');
  });

  it('still converts well-formed TOP n', () => {
    const r = transpile('SELECT TOP 5 * FROM customers;', 'sqlserver');
    expect(r.blocked).toBeNull();
    expect(r.sql).toBe('SELECT * FROM customers LIMIT 5;');
  });

  it('blocks a bare top column in SQL Server (reserved word — needs [top])', () => {
    const r = transpile('SELECT top FROM customers;', 'sqlserver');
    expect(r.blocked?.token).toBe('TOP');
  });

  it('leaves a top column alone in dialects where it is not reserved', () => {
    const r = transpile('SELECT top FROM customers;', 'postgres');
    expect(r.blocked).toBeNull();
  });
});

describe('transpiler: data safety and SQLite passthrough', () => {
  it('is the identity for sqlite', () => {
    const sql = "SELECT CONCAT(`a`, 'x') FROM [t];";
    expect(transpile(sql, 'sqlite').sql).toBe(sql);
  });

  it('never rewrites text inside string literals or comments', () => {
    const sql =
      "-- CONCAT(a, b) IS NOT syntax here\nSELECT 'CONCAT(x, y)' AS s, 'TOP 5' AS t FROM tbl;";
    const out = x(sql, 'mysql');
    expect(out).toContain("'CONCAT(x, y)' AS s, 'TOP 5' AS t");
    expect(out).toContain('-- CONCAT(a, b) IS NOT syntax here');
  });
});

describe('transpiler: safety property over the whole curriculum', () => {
  it('every level solution is pure SQLite: identity under all dialects, never blocked', () => {
    const dialects = ['postgres', 'mysql', 'sqlserver', 'oracle'] as const;
    for (const level of getAllLevels()) {
      for (const dialect of dialects) {
        const r = transpile(level.solution, dialect);
        expect(r.blocked, `${level.id} blocked under ${dialect}: ${r.blocked?.message}`).toBeNull();
        expect(r.sql, `${level.id} not identity under ${dialect}`).toBe(level.solution);
      }
    }
  });
});
