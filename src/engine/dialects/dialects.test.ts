/**
 * Dialect transpiler tests (roadmap R16).
 *
 * Two layers:
 * 1. Per-rule unit tests with realistic dialect input.
 * 2. The safety property: every registered level's reference solution is
 *    pure SQLite, so transpiling it under any dialect must be the identity
 *    (rules never rewrite or mistranslate plain SQLite). The only blocks a
 *    SQLite solution may raise are the foreign-row-limiting diagnostics
 *    (LIMIT under T-SQL/Oracle, TOP under PG/MySQL/Oracle, …) — the
 *    dialect-fidelity contract from the owner audit.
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

  it('masks double-quoted identifiers so their words are never syntax', () => {
    // `"LIMIT"` here is a column identifier, not the SQLite LIMIT clause:
    // under SQL Server it must not trigger the foreign-syntax block.
    const r = transpile('SELECT "LIMIT" FROM t;', 'sqlserver');
    expect(r.blocked).toBeNull();
    expect(r.sql).toBe('SELECT "LIMIT" FROM t;');
    // Doubled inner quotes are escapes and survive the round trip.
    const esc = transpile('SELECT "a""b" FROM t;', 'sqlserver');
    expect(esc.blocked).toBeNull();
    expect(esc.sql).toBe('SELECT "a""b" FROM t;');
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

describe('transpiler: foreign row-limiting syntax is diagnosed (owner audit)', () => {
  /**
   * The audit matrix: every row-limiting shape × dialect that matters.
   * token = null means "must not block" (native, or converted by a rule).
   * An engine probe against sql.js confirmed which shapes SQLite silently
   * executes (LIMIT n, LIMIT m, n) — those were the silent holes; the rest
   * surfaced raw engine errors and are upgraded to teaching diagnostics.
   */
  const cases: Array<
    [string, string, 'postgres' | 'mysql' | 'sqlserver' | 'oracle', string | null, string]
  > = [
    ['LIMIT under T-SQL (owner-reported)', 'SELECT * FROM customers LIMIT 10;', 'sqlserver', 'LIMIT', 'TOP 5'],
    ['LIMIT under Oracle', 'SELECT * FROM customers LIMIT 10;', 'oracle', 'LIMIT', 'FETCH FIRST'],
    ['LIMIT … OFFSET under T-SQL', 'SELECT * FROM customers ORDER BY id LIMIT 10 OFFSET 2;', 'sqlserver', 'LIMIT', 'TOP 5'],
    ['comma LIMIT under T-SQL', 'SELECT * FROM customers LIMIT 10, 20;', 'sqlserver', 'LIMIT', 'TOP 5'],
    ['comma LIMIT under Oracle', 'SELECT * FROM customers LIMIT 10, 20;', 'oracle', 'LIMIT', 'FETCH FIRST'],
    ['comma LIMIT under PostgreSQL (MySQL form)', 'SELECT * FROM customers LIMIT 10, 20;', 'postgres', 'LIMIT m,n', 'OFFSET'],
    ['TOP n under PostgreSQL', 'SELECT TOP 5 * FROM customers;', 'postgres', 'TOP', 'LIMIT 5'],
    ['TOP n under MySQL', 'SELECT TOP 5 * FROM customers;', 'mysql', 'TOP', 'LIMIT 5'],
    ['TOP (n) under MySQL', 'SELECT TOP (5) * FROM customers;', 'mysql', 'TOP', 'LIMIT 5'],
    ['TOP n under Oracle', 'SELECT TOP 5 * FROM customers;', 'oracle', 'TOP', 'FETCH FIRST'],
    ['FETCH FIRST under MySQL', 'SELECT * FROM customers FETCH FIRST 5 ROWS ONLY;', 'mysql', 'FETCH FIRST', 'LIMIT'],
    ['OFFSET…FETCH under MySQL', 'SELECT * FROM customers ORDER BY id OFFSET 2 ROWS FETCH NEXT 5 ROWS ONLY;', 'mysql', 'FETCH FIRST', 'LIMIT'],
    // Native or converted shapes — never blocked:
    ['native LIMIT under PostgreSQL', 'SELECT * FROM customers LIMIT 10;', 'postgres', null, ''],
    ['native LIMIT under MySQL', 'SELECT * FROM customers LIMIT 10;', 'mysql', null, ''],
    ['converted comma LIMIT under MySQL', 'SELECT * FROM customers LIMIT 10, 20;', 'mysql', null, ''],
    ['converted TOP under T-SQL', 'SELECT TOP 5 * FROM customers;', 'sqlserver', null, ''],
    ['converted FETCH FIRST under T-SQL', 'SELECT * FROM customers FETCH FIRST 5 ROWS ONLY;', 'sqlserver', null, ''],
    ['converted FETCH FIRST under PostgreSQL', 'SELECT * FROM customers FETCH FIRST 5 ROWS ONLY;', 'postgres', null, ''],
    ['recommended OFFSET…FETCH under T-SQL', 'SELECT * FROM customers ORDER BY id OFFSET 0 ROWS FETCH NEXT 5 ROWS ONLY;', 'sqlserver', null, ''],
    ['LIMIT inside a string literal (data)', "SELECT 'LIMIT 10' AS s FROM customers;", 'sqlserver', null, ''],
    ['bare top identifier under PostgreSQL (not reserved)', 'SELECT top FROM customers;', 'postgres', null, ''],
  ];

  it.each(cases)('%s', (_label, sql, dialect, token, diag) => {
    const r = transpile(sql, dialect);
    if (token === null) {
      expect(r.blocked, `unexpected block: ${JSON.stringify(r.blocked?.message.en)}`).toBeNull();
    } else {
      expect(r.blocked?.token, `expected block ${token}`).toBe(token);
      expect(r.blocked?.message.en).toContain(diag);
    }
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
  const dialects = ['postgres', 'mysql', 'sqlserver', 'oracle'] as const;

  /** Token → the shape its diagnostic claims the solution must contain. */
  const TOKEN_PROBE: Record<string, RegExp> = {
    LIMIT: /\bLIMIT\b/i,
    TOP: /\bTOP\s*(?:\(\s*)?\d/i,
    'LIMIT m,n': /\bLIMIT\s+\d+\s*,/i,
    'FETCH FIRST': /\bFETCH\s+(?:FIRST|NEXT)\s+\d+\s+ROWS?\s+ONLY\b/i,
  };

  it('every level solution is pure SQLite: byte-identity under all dialects', () => {
    for (const level of getAllLevels()) {
      for (const dialect of dialects) {
        const r = transpile(level.solution, dialect);
        expect(r.sql, `${level.id} not identity under ${dialect}`).toBe(level.solution);
      }
    }
  });

  it('the only blocks a SQLite solution can raise are honest foreign-syntax diagnostics', () => {
    const blocked: string[] = [];
    for (const level of getAllLevels()) {
      for (const dialect of dialects) {
        const r = transpile(level.solution, dialect);
        if (!r.blocked) continue;
        blocked.push(`${level.id}/${dialect}`);
        const probe = TOKEN_PROBE[r.blocked.token];
        expect(probe, `${level.id} blocked with unknown token ${r.blocked.token}`).toBeTruthy();
        // The diagnostic must be honest: the solution really contains the
        // syntax it is told about.
        expect(
          probe!.test(level.solution),
          `${level.id} blocked as ${r.blocked.token} under ${dialect} but does not contain it`,
        ).toBe(true);
      }
    }
    // Pin the blast radius: only the row-limit lessons, only under the
    // dialects that do not speak SQLite row limiting (LIMIT → T-SQL/Oracle).
    const limitLevels = getAllLevels().filter((l) => /\bLIMIT\b/i.test(l.solution)).length;
    expect(limitLevels).toBeGreaterThan(0);
    expect(blocked).toHaveLength(limitLevels * 2);
  });
});
