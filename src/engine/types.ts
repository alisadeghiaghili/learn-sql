/**
 * Core engine types for LearnSQL.
 */

/** A single SQL statement result. */
export interface QueryResult {
  /** Column names in result order. */
  columns: string[];
  /** Row values aligned with `columns`. */
  rows: unknown[][];
  /** Rows affected for DML/DDL (0 for pure SELECT). */
  changes: number;
  /** Optional human summary (e.g. "3 rows"). */
  message?: string;
}

/**
 * Report of a whole script run: the last statement's result plus how many
 * statements executed and how many succeeded before a failure. A multi-
 * statement script applies every statement that ran before the failing one.
 */
export interface RunReport {
  result: QueryResult;
  /**
   * One result per successful statement, in script order (length ===
   * `succeeded`). The sandbox shows these as labelled panels (#77); level
   * mode keeps using `result` (the last one) for the win check.
   */
  results: QueryResult[];
  /** Statements executed (0-based index of the failing statement, or total on success). */
  executed: number;
  /** Statements that succeeded. */
  succeeded: number;
}

/** Schema snapshot for the UI. */
export interface ColumnInfo {
  name: string;
  type: string;
  pk: boolean;
  notnull: boolean;
  dflt?: string;
}

export interface IndexInfo {
  name: string;
  unique: boolean;
  columns: string[];
}

export interface TableInfo {
  name: string;
  /** 'table' (default) or 'view'. */
  kind?: 'table' | 'view';
  columns: ColumnInfo[];
  rowCount: number;
  indexes?: IndexInfo[];
}

/** Win condition kinds (see DESIGN.md). */
export type WinCondition =
  | {
      type: 'result';
      columns: string[];
      rows: unknown[][];
      /** When true, row order must match. Default false (bag equality). */
      orderMatters?: boolean;
      /**
       * Statement kinds (lowercase) that must appear in the script that
       * produced the result, e.g. ['begin', 'rollback'] or ['insert'].
       * Guards against hardcoded-result shortcuts.
       */
      requires?: string[];
    }
  | {
      type: 'table';
      table: string;
      columns: string[];
      rows: unknown[][];
      orderMatters?: boolean;
      requires?: string[];
    }
  | {
      type: 'schema';
      tables: string[];
      /**
       * Required column names per table (order-insensitive). When given, the
       * schema goal checks column existence in addition to the table name.
       */
      columns?: Record<string, string[]>;
    }
  | {
      /**
       * Prediction goal: the learner must write `-- predict: <N>` (N = the
       * number of rows the pre-filled query will return) before running it.
       * Solved when the prediction equals the actual row count. The level
       * pairs this with `initialSql` so the query is given, not written.
       */
      type: 'predict';
      /** Actual number of rows the given query returns. */
      rows: number;
    };

/** Outcome of comparing player state to a win condition. */
export interface WinCheck {
  solved: boolean;
  /** Short explanation for the console / goal panel. */
  reason: string;
  /** Cell-level match map for result goals (row-major). */
  cellMatches?: boolean[][];
}

export class SqlError extends Error {
  /** 1-based position of the failing statement inside the script. */
  failedAt?: number;
  /** Statements that succeeded before the failure. */
  succeeded?: number;
  /** Total statements in the script. */
  executed?: number;
  /** Results of the statements that succeeded before the failure (#77). */
  results?: QueryResult[];

  constructor(
    message: string,
    info?: {
      failedAt?: number;
      succeeded?: number;
      executed?: number;
      results?: QueryResult[];
    },
  ) {
    super(message);
    this.name = 'SqlError';
    this.failedAt = info?.failedAt;
    this.succeeded = info?.succeeded;
    this.executed = info?.executed;
    this.results = info?.results;
  }
}
