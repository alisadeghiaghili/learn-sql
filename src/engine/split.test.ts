import { describe, it, expect } from 'vitest';
import { splitStatements } from './db';
import { statementKinds } from './compare';

describe('splitStatements correctness', () => {
  it('splits a full transaction with negative numbers', () => {
    const sol = "BEGIN; UPDATE accounts SET balance = balance - 100 WHERE owner = 'Ada'; UPDATE accounts SET balance = balance + 100 WHERE owner = 'Alan'; COMMIT; SELECT owner, balance FROM accounts ORDER BY id;";
    const r = splitStatements(sol);
    expect(r).toEqual([
      'BEGIN',
      "UPDATE accounts SET balance = balance - 100 WHERE owner = 'Ada'",
      "UPDATE accounts SET balance = balance + 100 WHERE owner = 'Alan'",
      'COMMIT',
      'SELECT owner, balance FROM accounts ORDER BY id',
    ]);
    expect(statementKinds(sol)).toEqual(['begin', 'update', 'update', 'commit', 'select']);
  });

  it('keeps semicolons inside strings', () => {
    const r = splitStatements("SELECT 'a;b' AS x FROM t; SELECT 1;");
    expect(r).toEqual(["SELECT 'a;b' AS x FROM t", 'SELECT 1']);
  });

  it('ignores semicolons in line comments', () => {
    const r = splitStatements('SELECT 1; -- note; here\nSELECT 2;');
    expect(r).toEqual(['SELECT 1', '-- note; here\nSELECT 2']);
  });

  it('ignores semicolons in block comments', () => {
    const r = splitStatements('SELECT 1; /* a; b */ SELECT 2;');
    // The comment text is preserved (harmless: db.exec strips it), but the
    // `;` inside it must not split the statement.
    expect(r).toEqual(['SELECT 1', '/* a; b */ SELECT 2']);
  });

  it('does not treat a minus after a digit as a comment', () => {
    const r = splitStatements('SELECT 5 - 10; SELECT 2;');
    expect(r).toEqual(['SELECT 5 - 10', 'SELECT 2']);
  });
});
