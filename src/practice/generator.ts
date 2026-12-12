/**
 * Shop data generator for the practice section (roadmap R10b).
 *
 * Given a seed, produces a deterministic shop: customers, products and
 * orders in the exact shape of the tutorial's shopSchema, so the existing
 * engine and UI understand it without changes. Two guarantees the challenge
 * templates rely on:
 *
 * 1. Same seed ⇒ byte-identical SQL (testable determinism).
 * 2. At least two customers never order (the anti-join template always has
 *    something to find).
 */
import { mulberry32, pick, randInt, sample } from './prng';

/** Identical column shape to the tutorial shop schema. */
export const practiceSchema = `
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT,
  signup_year INTEGER
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  category TEXT
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  order_date TEXT NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);
`;

const FIRST_NAMES = [
  'Sara', 'Omid', 'Leila', 'Kian', 'Nima', 'Roya',
  'Arash', 'Parisa', 'Behrooz', 'Shirin', 'Farhad', 'Azar',
] as const;
const LAST_NAMES = [
  'Tehrani', 'Shirazi', 'Isfahani', 'Tabrizi', 'Mashhadi',
  'Ravi', 'Karimi', 'Ahmadi', 'Mousavi', 'Haddad',
] as const;
const CITIES = ['Tehran', 'Shiraz', 'Isfahan', 'Tabriz', 'Mashhad', 'Yazd'] as const;
const PRODUCT_NAMES = [
  'Keyboard', 'Mouse', 'Monitor', 'Laptop Stand', 'Webcam', 'USB Hub',
  'Desk Lamp', 'Headset', 'Microphone', 'SSD 1TB', 'Router', 'Cable Organizer',
] as const;
const CATEGORIES = ['Hardware', 'Peripherals', 'Accessories'] as const;

const DATE_BASE_UTC = Date.UTC(2024, 0, 1);
const DAY_MS = 86_400_000;

export interface GeneratedShop {
  /** The schema DDL (constant). */
  schema: string;
  /** Deterministic INSERT statements for this seed. */
  seedSql: string;
}

/**
 * Build one shop for `seed`. Pure function: the seed is the only input and
 * the output SQL is fully determined by it.
 */
export function generateShop(seed: number): GeneratedShop {
  const rng = mulberry32(seed);

  // --- customers: 5-7, unique names, last two never order ---------------
  const customerCount = randInt(rng, 5, 7);
  const usedNames = new Set<string>();
  const customers: Array<{ id: number; name: string; city: string; year: number }> = [];
  while (customers.length < customerCount) {
    const name = `${pick(rng, FIRST_NAMES)} ${pick(rng, LAST_NAMES)}`;
    if (usedNames.has(name)) continue; // deterministic retry
    usedNames.add(name);
    customers.push({
      id: customers.length + 1,
      name,
      city: pick(rng, CITIES),
      year: randInt(rng, 2018, 2023),
    });
  }
  const orderingPool = customers.slice(0, customerCount - 2).map((c) => c.id);

  // --- products: 5-8 distinct names, one-decimal prices ------------------
  const productCount = randInt(rng, 5, 8);
  const products = sample(rng, PRODUCT_NAMES, productCount).map((name, i) => ({
    id: i + 1,
    name,
    price: Math.round((10 + rng() * 240) * 10) / 10,
    category: pick(rng, CATEGORIES),
  }));

  // --- orders: 10-20, only from the ordering pool ------------------------
  const orderCount = randInt(rng, 10, 20);
  const orders: Array<{ id: number; customerId: number; productId: number; qty: number; date: string }> = [];
  for (let i = 0; i < orderCount; i += 1) {
    const day = randInt(rng, 0, 179);
    orders.push({
      id: i + 1,
      customerId: pick(rng, orderingPool),
      productId: randInt(rng, 1, productCount),
      qty: randInt(rng, 1, 5),
      date: new Date(DATE_BASE_UTC + day * DAY_MS).toISOString().slice(0, 10),
    });
  }

  // --- serialize ----------------------------------------------------------
  const custSql = customers
    .map((c) => `  (${c.id}, '${c.name}', '${c.city}', ${c.year})`)
    .join(',\n');
  const prodSql = products
    .map((p) => `  (${p.id}, '${p.name}', ${p.price}, '${p.category}')`)
    .join(',\n');
  const orderSql = orders
    .map((o) => `  (${o.id}, ${o.customerId}, ${o.productId}, ${o.qty}, '${o.date}')`)
    .join(',\n');

  const seedSql = `
INSERT INTO customers (id, name, city, signup_year) VALUES
${custSql};

INSERT INTO products (id, name, price, category) VALUES
${prodSql};

INSERT INTO orders (id, customer_id, product_id, quantity, order_date) VALUES
${orderSql};
`;

  return { schema: practiceSchema, seedSql };
}
