/**
 * Employees dataset generator — the practice section's hierarchy/self-join
 * playground (roadmap: practice expansion).
 *
 * A company org chart rooted at a single CEO (`manager_id IS NULL`), with
 * every other employee reporting to an **earlier** row, so the tree is always
 * valid (no cycles, no dangling managers). That shape is what makes the
 * self-join and recursive-CTE templates solvable on any seed.
 *
 * Guarantees the templates rely on (documented so they never regress):
 * 1. Exactly one root: employee id 1 (the CEO), `manager_id` NULL.
 * 2. At least one manager with reports: employee 2 always reports to the CEO.
 * 3. At least two distinct departments: employees 2 and 3 are seeded into two
 *    different departments; the rest are random.
 * 4. Same seed ⇒ byte-identical SQL (deterministic, like the shop generator).
 */
import type { GeneratedDataset } from './datasets';
import { mulberry32, pick, randInt } from './prng';

export const employeesSchema = `
CREATE TABLE employees (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  manager_id INTEGER REFERENCES employees(id),
  department TEXT,
  salary REAL NOT NULL,
  hire_date TEXT NOT NULL
);
`;

const FIRST_NAMES = [
  'Sara', 'Omid', 'Leila', 'Kian', 'Nima', 'Roya', 'Arash', 'Parisa',
  'Behrooz', 'Shirin', 'Farhad', 'Azar', 'Dara', 'Rolina', 'Sia', 'Mahi',
] as const;
const LAST_NAMES = [
  'Tehrani', 'Shirazi', 'Isfahani', 'Tabrizi', 'Mashhadi', 'Ravi', 'Karimi',
  'Ahmadi', 'Mousavi', 'Haddad', 'Nikpour', 'Farahani',
] as const;
const DEPARTMENTS = ['Engineering', 'Sales', 'Support', 'Marketing', 'Finance'] as const;

const HIRE_BASE_UTC = Date.UTC(2015, 0, 1);
const DAY_MS = 86_400_000;
/** 2015-01-01 .. 2023-12-31 ≈ 3286 days. */
const HIRE_MAX_DAY = 3286;

interface EmployeeRow {
  id: number;
  name: string;
  managerId: number | null;
  department: string;
  salary: number;
  hireDate: string;
}

export function generateEmployees(seed: number): GeneratedDataset {
  const rng = mulberry32(seed);

  const count = randInt(rng, 9, 15);
  const usedNames = new Set<string>();
  const rows: EmployeeRow[] = [];

  const nameOf = (): string => {
    for (;;) {
      const n = `${pick(rng, FIRST_NAMES)} ${pick(rng, LAST_NAMES)}`;
      if (!usedNames.has(n)) {
        usedNames.add(n);
        return n;
      }
    }
  };
  const hireOf = (): string => {
    const day = randInt(rng, 0, HIRE_MAX_DAY);
    return new Date(HIRE_BASE_UTC + day * DAY_MS).toISOString().slice(0, 10);
  };
  const salaryOf = (): number => Math.round((40 + rng() * 160) * 2) / 2;

  // id 1 — the CEO: the single root of the tree.
  rows.push({
    id: 1,
    name: nameOf(),
    managerId: null,
    department: 'Executive',
    salary: Math.round((160 + rng() * 90) * 2) / 2,
    hireDate: hireOf(),
  });

  for (let id = 2; id <= count; id += 1) {
    // Guarantee 2: employee 2 reports directly to the CEO (so the CEO is a
    // manager with at least one report on every seed).
    const managerId = id === 2 ? 1 : randInt(rng, 1, id - 1);
    // Guarantee 3: seed employees 2 and 3 into two different departments.
    const department =
      id === 2 ? DEPARTMENTS[0] : id === 3 ? DEPARTMENTS[1] : pick(rng, DEPARTMENTS);
    rows.push({
      id,
      name: nameOf(),
      managerId,
      department,
      salary: salaryOf(),
      hireDate: hireOf(),
    });
  }

  const sql = rows
    .map(
      (e) =>
        `  (${e.id}, '${e.name}', ${e.managerId === null ? 'NULL' : e.managerId}, '${e.department}', ${e.salary}, '${e.hireDate}')`,
    )
    .join(',\n');

  const seedSql = `
INSERT INTO employees (id, name, manager_id, department, salary, hire_date) VALUES
${sql};
`;

  return { schema: employeesSchema, seedSql };
}