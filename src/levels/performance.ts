/**
 * Indexes & performance — CREATE INDEX, EXPLAIN QUERY PLAN, and query tuning.
 *
 * The EXPLAIN levels' goals check the `detail` column (which contains
 * `USING INDEX ...`) while ignoring sqlite-internal id/parent/notused values;
 * this also closes the wrong-column shortcut, because a plan only uses
 * `idx_city` when the index really sits on `city`.
 * Fluently localized in Persian (fa), English (en), and German (de).
 */
import { shopSchema, shopSeed } from './shopSchema';
import type { Level } from './types';

export const indexCreate: Level = {
  id: 'perf-index',
  name: {
    fa: 'ساخت ایندکس (CREATE INDEX)',
    en: 'CREATE INDEX',
    de: 'Index erstellen (CREATE INDEX)',
  },
  hint: {
    fa: 'ایندکسی به نام `idx_city` روی `customers(city)` بسازید و نام آن را از `sqlite_master` بخوانید.',
    en: 'Create an index named `idx_city` on `customers(city)` and read its name from `sqlite_master`.',
    de: 'Erstelle einen Index `idx_city` auf `customers(city)` und lies seinen Namen aus `sqlite_master`.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    "CREATE INDEX idx_city ON customers(city); SELECT name FROM sqlite_master WHERE type = 'index' AND name = 'idx_city';",
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['name'],
    rows: [['idx_city']],
    orderMatters: false,
    requires: ['create', 'select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## بهینه‌سازی سرعت جستجو با ایندکس',
          'ایندکس (Index) یک ساختار مرتب‌شده (درخت B) روی یک یا چند ستون است؛ درست مانند فهرست راهنمای انتهای یک کتاب قطور.',
          '- بدون ایندکس: موتور پایگاه‌داده باید تک‌تک ردیف‌های جدول را پویش کند (**Full Table Scan**).',
          '- با ایندکس: در بیشتر کوئری‌های جستجو، موتور مستقیم به ردیف‌های هدف می‌پرد — اگرچه بهینه‌ساز برای جدول‌های خیلی کوچک گاهی باز هم پویش کامل را انتخاب می‌کند.',
          'دستور ساخت: `CREATE INDEX idx_name ON table(col);`',
        ],
        en: [
          '## Query Acceleration with B-Tree Indexes',
          'An **Index** is a sorted structure (typically a B-Tree) maintained over one or more columns — like the index at the back of a thick book.',
          '- Without an index: the engine must inspect every row (**Full Table Scan**).',
          '- With an index: for most lookup queries the engine jumps straight to the matching rows — although the optimizer may still choose a full scan for very small tables.',
          'Syntax: `CREATE INDEX idx_name ON table(col);`',
        ],
        de: [
          '## Abfragebeschleunigung mit B-Tree-Indizes',
          'Ein **Index** ist eine sortierte Struktur (typischerweise ein B-Tree) über einer oder mehreren Spalten — wie das Stichwortverzeichnis eines Buches.',
          '- Ohne Index: Die Datenbank muss alle Zeilen durchsuchen (**Full Table Scan**).',
          '- Mit Index: Bei den meisten Suchabfragen springt die Engine direkt zu den passenden Zeilen — der Optimizer wählt für sehr kleine Tabellen jedoch manchmal weiterhin einen Vollscan.',
          'Syntax: `CREATE INDEX idx_name ON table(col);`',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'یک ایندکس به نام `idx_city` روی ستون `city` در جدول `customers` بسازید و نام آن را از جدول فراداده `sqlite_master` (ستون `name`) استخراج کنید — ایندکس باید روی `city` باشد؛ مرحله بعد با EXPLAIN اثر واقعی آن را نشان می‌دهد.',
        ],
        en: [
          '## Challenge Objective',
          'Create an index named `idx_city` on `customers.city` and read its name from the `sqlite_master` catalog (column `name`) — the index must be on `city`; the next level shows its real effect with EXPLAIN.',
        ],
        de: [
          '## Ziel der Übung',
          'Erstelle einen Index `idx_city` auf `customers.city` und lies seinen Namen aus dem `sqlite_master`-Katalog (Spalte `name`) — der Index muss auf `city` stehen; das nächste Level zeigt seine echte Wirkung mit EXPLAIN.',
        ],
      },
    },
  ],
};

export const indexExplain: Level = {
  id: 'perf-explain',
  name: {
    fa: 'تحلیل پلن اجرا (EXPLAIN QUERY PLAN)',
    en: 'EXPLAIN QUERY PLAN',
    de: 'Ausführungsplan analysieren (EXPLAIN)',
  },
  hint: {
    fa: 'قبل از ایندکس `EXPLAIN QUERY PLAN` بزنید (SCAN)، سپس `idx_city` بسازید و دوباره EXPLAIN بزنید تا `USING INDEX` در `detail` بیاید.',
    en: 'Run `EXPLAIN QUERY PLAN` before the index (SCAN), then create `idx_city` and run EXPLAIN again so `USING INDEX` appears in `detail`.',
    de: 'Führe `EXPLAIN QUERY PLAN` vor dem Index aus (SCAN), erstelle dann `idx_city` und EXPLAIN erneut, damit `USING INDEX` in `detail` erscheint.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    "CREATE INDEX idx_city ON customers(city); EXPLAIN QUERY PLAN SELECT name FROM customers WHERE city = 'London';",
  golfPar: 1,
  difficulty: 4,
  // EXPLAIN returns 4 columns; the first three are sqlite-internal (flexible),
  // `detail` is the proof. The `requires` gate stops a hardcoded constant.
  goal: {
    type: 'result',
    columns: ['null', 'null', 'null', 'detail'],
    rows: [[null, null, null, 'SEARCH customers USING INDEX idx_city (city=?)']],
    orderMatters: false,
    requires: ['create', 'explain'],
  },
  startDialog: [
    {
      type: 'demo',
      markdowns: {
        fa: [
          '## کالبدشکافی اجرای کوئری با EXPLAIN',
          'دستور `EXPLAIN QUERY PLAN` نقشه راه موتور پایگاه‌داده را برای اجرای کوئری آشکار می‌کند:',
          '- پیام `SCAN customers`: پویش کامل و پرهزینه کل جدول.',
          '- پیام `SEARCH customers USING INDEX idx_city`: جستجوی هدفمند با بهره‌گیری از درخت ایندکس.',
        ],
        en: [
          '## Dissecting Execution Plans with EXPLAIN',
          '`EXPLAIN QUERY PLAN` displays the strategy chosen by the query optimizer:',
          '- `SCAN customers`: a costly full table scan.',
          '- `SEARCH customers USING INDEX idx_city`: a targeted lookup through the index tree.',
        ],
        de: [
          '## Ausführungspläne mit EXPLAIN verstehen',
          '`EXPLAIN QUERY PLAN` zeigt die Strategie des Abfrageoptimizers:',
          '- `SCAN customers`: aufwendiger Tabellenvollscan.',
          '- `SEARCH customers USING INDEX idx_city`: gezielte Indexsuche.',
        ],
      },
      command: "EXPLAIN QUERY PLAN SELECT name FROM customers WHERE city = 'London';",
      beforeMarkdowns: {
        fa: ['پلن اجرای کوئری قبل از وجود ایندکس (SCAN کامل):'],
        en: ['Execution plan before the index exists (full SCAN):'],
        de: ['Ausführungsplan vor Indexerstellung (Voll-SCAN):'],
      },
      afterMarkdowns: {
        fa: ['اکنون ایندکس `idx_city` را بسازید و EXPLAIN را دوباره اجرا کنید تا `SEARCH ... USING INDEX` را ببینید.'],
        en: ['Now create index `idx_city` and run EXPLAIN again to see `SEARCH ... USING INDEX`.'],
        de: ['Erstelle nun den Index `idx_city` und führe EXPLAIN erneut aus, um `SEARCH ... USING INDEX` zu sehen.'],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'ایندکس `idx_city` روی `customers(city)` بسازید و سپس `EXPLAIN QUERY PLAN` برای کوئری `SELECT name FROM customers WHERE city = \'London\'` اجرا کنید. خروجی چهار ستون دارد؛ در ستون `detail` باید `SEARCH customers USING INDEX idx_city (city=?)` باشد — یعنی موتور واقعاً از ایندکس استفاده می‌کند.',
        ],
        en: [
          '## Challenge Objective',
          'Create index `idx_city` on `customers(city)`, then run `EXPLAIN QUERY PLAN` for `SELECT name FROM customers WHERE city = \'London\'`. The plan has four columns; `detail` must read `SEARCH customers USING INDEX idx_city (city=?)` — the engine is genuinely using the index.',
        ],
        de: [
          '## Ziel der Übung',
          'Erstelle Index `idx_city` auf `customers(city)` und führe dann `EXPLAIN QUERY PLAN` für `SELECT name FROM customers WHERE city = \'London\'` aus. Der Plan hat vier Spalten; `detail` muss `SEARCH customers USING INDEX idx_city (city=?)` lauten — die Engine nutzt den Index wirklich.',
        ],
      },
    },
  ],
};

export const compositeIndex: Level = {
  id: 'perf-composite',
  name: {
    fa: 'ایندکس مرکب (Composite Index)',
    en: 'Composite Multi-column Index',
    de: 'Zusammengesetzter Index (Composite)',
  },
  hint: {
    fa: 'ایندکس `(category, price)` بسازید؛ سپس با EXPLAIN نشان دهید فیلتر روی `category` از ایندکس استفاده می‌کند ولی فیلتر فقط روی `price` نه.',
    en: 'Build the `(category, price)` index; then show with EXPLAIN that a filter on `category` uses it but a filter on `price` alone does not.',
    de: 'Erstelle den Index `(category, price)`; zeige dann mit EXPLAIN, dass ein Filter auf `category` ihn nutzt, aber ein Filter nur auf `price` nicht.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    "CREATE INDEX idx_cat_price ON products(category, price); EXPLAIN QUERY PLAN SELECT name FROM products WHERE category = 'Books';",
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['null', 'null', 'null', 'detail'],
    rows: [[null, null, null, 'SEARCH products USING INDEX idx_cat_price (category=?)']],
    orderMatters: false,
    requires: ['create', 'explain'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## قانون پیشوند چپ در ایندکس‌های مرکب',
          'ایندکس مرکب چندستونه `(a, b)` ابتدا بر اساس `a` و سپس درون آن بر اساس `b` مرتب می‌شود.',
          '### قانون حیاتی پیشوند چپ (Left-Prefix Rule):',
          '- این ایندکس کوئری‌هایی که روی `WHERE a = ...` فیلتر می‌کنند را تسریع می‌بخشد.',
          '- کوئری‌هایی که روی `WHERE a = ... AND b = ...` فیلتر می‌کنند را تسریع می‌بخشد.',
          '- اما برای فیلتر مستقل روی `WHERE b = ...` (بدون ستون اول) کاربردی ندارد! با EXPLAIN خودت امتحان کن: پلن برای `WHERE price = 24` باز هم SCAN می‌ماند.',
        ],
        en: [
          '## Leftmost-Prefix Rule for Composite Indexes',
          'A composite multi-column index on `(a, b)` sorts primarily by `a`, and sub-sorts ties by `b`.',
          '### The Leftmost Prefix Rule:',
          '- It accelerates filters on `WHERE a = ...`.',
          '- It accelerates filters on `WHERE a = ... AND b = ...`.',
          '- It does **NOT** accelerate isolated filters on `WHERE b = ...` without column `a`! Prove it with EXPLAIN: the plan for `WHERE price = 24` stays a SCAN.',
        ],
        de: [
          '## Leftmost-Prefix-Regel für zusammengesetzte Indizes',
          'Ein zusammengesetzter Index auf `(a, b)` sortiert primär nach `a` und sekundär nach `b`.',
          '### Die Leftmost-Prefix-Regel:',
          '- Beschleunigt Filter auf `WHERE a = ...`.',
          '- Beschleunigt Filter auf `WHERE a = ... AND b = ...`.',
          '- Beschleunigt **keine** alleinigen Filter auf `WHERE b = ...` ohne Spalte `a`! Weise es mit EXPLAIN nach: Der Plan für `WHERE price = 24` bleibt ein SCAN.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'ایندکس مرکب `idx_cat_price` روی `(category, price)` بسازید و سپس `EXPLAIN QUERY PLAN` برای `SELECT name FROM products WHERE category = \'Books\'` اجرا کنید؛ در ستون `detail` باید `SEARCH products USING INDEX idx_cat_price (category=?)` بیاید. (پس از آن، `WHERE price = 24` را امتحان کن و ببین که SCAN می‌ماند.)',
        ],
        en: [
          '## Challenge Objective',
          'Create the composite index `idx_cat_price` on `(category, price)` and run `EXPLAIN QUERY PLAN` for `SELECT name FROM products WHERE category = \'Books\'`; the `detail` column must read `SEARCH products USING INDEX idx_cat_price (category=?)`. (Then try `WHERE price = 24` and watch it stay a SCAN.)',
        ],
        de: [
          '## Ziel der Übung',
          'Erstelle den zusammengesetzten Index `idx_cat_price` auf `(category, price)` und führe `EXPLAIN QUERY PLAN` für `SELECT name FROM products WHERE category = \'Books\'` aus; die Spalte `detail` muss `SEARCH products USING INDEX idx_cat_price (category=?)` sein. (Dann versuche `WHERE price = 24` und sieh zu, wie es ein SCAN bleibt.)',
        ],
      },
    },
  ],
};

export const noSelectStar: Level = {
  id: 'perf-nostar',
  name: {
    fa: 'پرهیز از SELECT * و ایندکس پوششی',
    en: 'Avoid SELECT * (Covering Indexes)',
    de: 'SELECT * vermeiden (Covering Index)',
  },
  hint: {
    fa: 'نام کتاب‌ها را بگیرید (نه تمام ستون‌ها) و به ترتیب نام مرتب کنید.',
    en: 'Fetch only book names (not all columns) and sort by name.',
    de: 'Liefere nur Buchnamen (nicht alle Spalten) und sortiere nach Name.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    "SELECT name FROM products WHERE category = 'Books' ORDER BY name;",
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['name'],
    rows: [
      ['Query Tuning'],
      ['SQL Handbook'],
    ],
    orderMatters: true,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## اصول تیونینگ و ایندکس‌های پوششی (Covering Index)',
          'درخواست تمام ستون‌ها با `SELECT *` دو مشکل دارد:',
          '1. داده‌های اضافی که به آن‌ها نیاز ندارید منتقل و پردازش می‌شوند (روی جدول‌های پهن در تولید، هزینه واقعی است).',
          '2. می‌تواند از استفاده‌ی موتور از **ایندکس پوششی** (Covering Index) جلوگیری کند: اگر همه ستون‌های خواسته‌شده در خود ایندکس موجود باشند، موتور اصلاً نیازی به خواندن جدول اصلی ندارد.',
          'در این مرحله تمرین همان عادت را می‌کنید: فقط ستونی را بگیرید که به آن نیاز دارید.',
        ],
        en: [
          '## Query Tuning Habits & Covering Indexes',
          'Requesting every column with `SELECT *` has two downsides:',
          '1. It moves and processes data you did not ask for (a real cost on wide production tables).',
          '2. It can prevent the engine from using a **Covering Index**: when all requested columns exist in the index itself, the engine never needs to read the main table at all.',
          'This level practises the habit: fetch only the column you need.',
        ],
        de: [
          '## Optimierungsgewohnheiten & Covering Indexes',
          'Das Fordern aller Spalten mit `SELECT *` hat zwei Nachteile:',
          '1. Es überträgt und verarbeitet Daten, die nicht nötig sind (auf breiten Produktionstabellen ein echter Kostfaktor).',
          '2. Es kann die Nutzung eines **Covering Index** verhindern: Wenn alle gewünschten Spalten im Index selbst stehen, muss die Haupttabelle gar nicht gelesen werden.',
          'Dieses Level übt die Gewohnheit: hole nur die Spalte, die du brauchst.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'فقط نام کتاب‌ها (`category = \'Books\'`) را از جدول محصولات بگیرید و به ترتیب الفبای `name` مرتب کنید.',
        ],
        en: [
          '## Challenge Objective',
          'Query strictly the `name` column for books (`category = \'Books\'`), ordered alphabetically.',
        ],
        de: [
          '## Ziel der Übung',
          'Gib ausschließlich die Spalte `name` für Bücher (`category = \'Books\'`) alphabetisch sortiert aus.',
        ],
      },
    },
  ],
};

/** Seed extension: two extra orders so June 2024 has two matching rows. */
const sargableSeed = `
${shopSeed}
INSERT INTO orders (id, customer_id, product_id, quantity, order_date) VALUES
  (11, 5, 1, 2, '2024-06-15'),
  (12, 3, 3, 1, '2024-07-01');
`;

/**
 * Sargability: don't wrap the indexed column in a function — rewrite the
 * predicate as a range so the index can seek instead of scanning.
 */
export const sargablePredicate: Level = {
  id: 'perf-sargable',
  name: {
    fa: 'قابلیت استفاده از ایندکس (Sargability)',
    en: 'Sargability: predicates an index can use',
    de: 'Sargability: Prädikate, die ein Index nutzen kann',
  },
  hint: {
    fa: 'اول ایندکس بسازید، بعد به‌جای تابع روی ستون، بازهٔ مستقیم بنویسید: `order_date >= \'2024-06-01\' AND order_date < \'2024-07-01\'`.',
    en: 'Create the index first, then replace the function-on-column with a direct range: `order_date >= \'2024-06-01\' AND order_date < \'2024-07-01\'`.',
    de: 'Erst den Index erstellen, dann die Funktion auf der Spalte durch einen direkten Bereich ersetzen: `order_date >= \'2024-06-01\' AND order_date < \'2024-07-01\'`.',
  },
  schema: shopSchema,
  seed: sargableSeed,
  solution: `CREATE INDEX idx_orders_date ON orders(order_date);
SELECT id FROM orders
WHERE order_date >= '2024-06-01' AND order_date < '2024-07-01'
ORDER BY id;`,
  golfPar: 2,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['id'],
    rows: [[10], [11]],
    orderMatters: true,
    requires: ['create', 'select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## Sargable یعنی «ایندکس می‌تواند آن را مستقیم بگیرد»',
          'کوئریِ بدیهیِ «سفارش‌های ژوئن ۲۰۲۴» این است:',
          '```sql',
          "WHERE strftime('%Y-%m', order_date) = '2024-06'",
          '```',
          'و کار می‌کند — ولی ایندکس `orders(order_date)` **بی‌فایده** است: موتور باید برای **هر ردیف** تابع را اجرا کند تا بفهمد ستون چه می‌گوید. نتیجه: full table scan.',
          '> 💡 **بازنویسی sargable:** شرط را طوری بنویسید که ستونِ *خالی* (بدون تابع) با مقدار مقایسه شود — بازهٔ نیمه‌باز `>= شروع` و `< ماه‌بعد`. ایندکس می‌تواند مستقیم seek کند:',
          '```sql',
          "WHERE order_date >= '2024-06-01' AND order_date < '2024-07-01'",
          '```',
          'با `EXPLAIN QUERY PLAN` قبل و بعد را مقایسه کنید: از `SCAN orders` به `SEARCH orders USING INDEX idx_orders_date` تغییر می‌کند.',
        ],
        en: [
          '## Sargable means "an index can take it as an argument"',
          'The obvious query for "June 2024 orders" is:',
          '```sql',
          "WHERE strftime('%Y-%m', order_date) = '2024-06'",
          '```',
          'It works — but the `orders(order_date)` index is **useless**: the engine must run the function on **every row** to learn what the column says. Result: full table scan.',
          '> 💡 **The sargable rewrite:** write the predicate so the *bare* column (no function) is compared to values — a half-open range `>= start` and `< next month`. The index can seek directly:',
          '```sql',
          "WHERE order_date >= '2024-06-01' AND order_date < '2024-07-01'",
          '```',
          'Compare `EXPLAIN QUERY PLAN` before and after: `SCAN orders` becomes `SEARCH orders USING INDEX idx_orders_date`.',
        ],
        de: [
          '## Sargable heißt „ein Index kann es als Argument nehmen“',
          'Die naheliegende Abfrage für „Bestellungen im Juni 2024“ ist:',
          '```sql',
          "WHERE strftime('%Y-%m', order_date) = '2024-06'",
          '```',
          'Sie funktioniert — aber der Index `orders(order_date)` ist **nutzlos**: die Engine muss die Funktion auf **jeder Zeile** ausführen, um herauszufinden, was die Spalte sagt. Ergebnis: full table scan.',
          '> 💡 **Die sargable Umschreibung:** Schreiben Sie das Prädikat so, dass die *nackte* Spalte (ohne Funktion) mit Werten verglichen wird — ein halboffener Bereich `>= Anfang` und `< nächster Monat`. Der Index kann direkt springen:',
          '```sql',
          "WHERE order_date >= '2024-06-01' AND order_date < '2024-07-01'",
          '```',
          'Vergleichen Sie `EXPLAIN QUERY PLAN` davor und danach: aus `SCAN orders` wird `SEARCH orders USING INDEX idx_orders_date`.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'ایندکس `idx_orders_date` را روی `orders(order_date)` بسازید، سپس با بازهٔ sargable شناسهٔ سفارش‌های ژوئن ۲۰۲۴ را (به‌ترتیب) برگردانید.'],
        en: ['## Challenge Objective', 'Create the `idx_orders_date` index on `orders(order_date)`, then return the ids of June 2024 orders (in order) using a sargable range.'],
        de: ['## Ziel der Übung', 'Erstellen Sie den Index `idx_orders_date` auf `orders(order_date)` und geben Sie dann die IDs der Bestellungen vom Juni 2024 (sortiert) mit einem sargable-Bereich zurück.'],
      },
    },
  ],
};

/**
 * P6 (R7 content roadmap) — the optimizer decides with statistics, not
 * magic: ANALYZE feeds it sqlite_stat1, and a covering index can answer a
 * query without touching the table at all. The goal pins the exact EQP
 * readout (verified against the live engine before writing, C6 discipline).
 */
export const perfAnalyze: Level = {
  id: 'perf-analyze',
  name: {
    fa: 'آمار بهینه‌ساز: ANALYZE و ایندکس پوششی',
    en: 'Feeding the optimizer: ANALYZE and covering indexes',
    de: 'Den Optimizer füttern: ANALYZE und abdeckende Indizes',
  },
  hint: {
    fa: 'اول `CREATE INDEX idx_orders_cust ON orders(customer_id)` بزنید، بعد `ANALYZE` را اجرا کنید تا آمار جدول‌ها و ایندکس‌ها در `sqlite_stat1` جمع شود، و بعد `EXPLAIN QUERY PLAN` کوئری join را بگیرید — باید `SEARCH o USING COVERING INDEX idx_orders_cust` و یک `USE TEMP B-TREE FOR GROUP BY` ببینید.',
    en: 'First `CREATE INDEX idx_orders_cust ON orders(customer_id)`, then run `ANALYZE` so table and index statistics land in `sqlite_stat1`, then take `EXPLAIN QUERY PLAN` of the join query — you should see `SEARCH o USING COVERING INDEX idx_orders_cust` and a `USE TEMP B-TREE FOR GROUP BY`.',
    de: 'Zuerst `CREATE INDEX idx_orders_cust ON orders(customer_id)`, dann `ANALYZE` ausführen, damit Tabellen- und Indexstatistiken in `sqlite_stat1` landen, danach `EXPLAIN QUERY PLAN` der Join-Abfrage — du solltest `SEARCH o USING COVERING INDEX idx_orders_cust` und ein `USE TEMP B-TREE FOR GROUP BY` sehen.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: `CREATE INDEX idx_orders_cust ON orders(customer_id);
ANALYZE;
EXPLAIN QUERY PLAN
SELECT c.name, COUNT(*) AS n
FROM customers c
JOIN orders o ON o.customer_id = c.id
GROUP BY c.name;`,
  golfPar: 3,
  difficulty: 4,
  // EXPLAIN returns 4 columns; the first three are sqlite-internal (flexible),
  // `detail` is the proof — same convention as perf-explain.
  goal: {
    type: 'result',
    columns: ['null', 'null', 'null', 'detail'],
    rows: [
      [null, null, null, 'SCAN c'],
      [null, null, null, 'SEARCH o USING COVERING INDEX idx_orders_cust (customer_id=?)'],
      [null, null, null, 'USE TEMP B-TREE FOR GROUP BY'],
    ],
    orderMatters: false,
    requires: ['create', 'explain'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## بهینه‌ساز با آمار تصمیم می‌گیرد، نه با جادو',
          'موتور برای انتخاب پلن، هزینهٔ هر راه را **تخمین** می‌زند — و برای تخمین به آمار نیاز دارد: چند ردیف، چه توزیعی، ایندکس چند ردیف را پوشش می‌دهد. دستور `ANALYZE` همین آمار را جمع می‌کند و در جدول سیستمی `sqlite_stat1` می‌ریزد؛ از به بعد بهینه‌ساز روی داده‌ی واقعی فکر می‌کند نه على‌رسم.',
          'در پلنی که در این مرحله می‌سازی سه چیز می‌بینی:',
          '- `SCAN c`: جدول مشتریان کوچک است — پویش کامل برای‌اش می‌ارزد.',
          '- `SEARCH o USING COVERING INDEX idx_orders_cust`: ایندکس روی `customer_id` **پوششی** (covering) است؛ یعنی کوئری فقط ستون‌هایی از `orders` را می‌خواست که در خود ایندکس بودند — موتور اصلاً به ردیف‌های جدول رفت‌وبرگشت نکرد.',
          '- `USE TEMP B-TREE FOR GROUP BY`: خروجی به ترتیب گروه‌ها آماده نبود، پس موتور یک درخت موقت برای گروه‌بندی ساخت.',
        ],
        en: [
          '## The optimizer decides with statistics, not magic',
          'The engine **estimates** the cost of every plan it considers — and estimating needs statistics: how many rows, what distribution, what an index covers. `ANALYZE` collects exactly that and stores it in the system table `sqlite_stat1`; from then on the optimizer reasons about real data instead of guesses.',
          'The plan you build in this level shows three things:',
          '- `SCAN c`: the customers table is tiny — a full scan is worth it.',
          '- `SEARCH o USING COVERING INDEX idx_orders_cust`: the index on `customer_id` is **covering** — the query only asked for columns from `orders` that live inside the index itself, so the engine never had to visit the table rows.',
          '- `USE TEMP B-TREE FOR GROUP BY`: the rows were not in group order, so the engine built a temporary B-tree to group them.',
        ],
        de: [
          '## Der Optimizer entscheidet mit Statistiken, nicht mit Magie',
          'Die Engine **schätzt** die Kosten jedes geplanten Wegs — und zum Schätzen braucht sie Statistiken: wie viele Zeilen, welche Verteilung, was ein Index abdeckt. `ANALYZE` sammelt genau das und legt es in die Systemtabelle `sqlite_stat1`; ab dann rechnet der Optimizer mit echten Daten statt mit Vermutungen.',
          'Der Plan, den du in diesem Level baust, zeigt drei Dinge:',
          '- `SCAN c`: die Kundentabelle ist winzig — ein Vollscan lohnt sich.',
          '- `SEARCH o USING COVERING INDEX idx_orders_cust`: der Index auf `customer_id` ist **abdeckend** — die Abfrage fragte nur Spalten aus `orders`, die im Index selbst liegen; die Engine musste die Tabellenzeilen nie besuchen.',
          '- `USE TEMP B-TREE FOR GROUP BY`: die Zeilen waren nicht in Gruppenreihenfolge, also baute die Engine einen temporären B-Baum zum Gruppieren.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'سه کار به ترتیب: ایندکس `idx_orders_cust` را روی `orders(customer_id)` بسازید؛ `ANALYZE` را اجرا کنید؛ و بعد `EXPLAIN QUERY PLAN` را برای این کوئری بگیرید:',
          '```sql',
          'SELECT c.name, COUNT(*) AS n',
          'FROM customers c',
          'JOIN orders o ON o.customer_id = c.id',
          'GROUP BY c.name;',
          '```',
          'پلن باید هر سه سطر `SCAN c`، `SEARCH o USING COVERING INDEX idx_orders_cust (customer_id=?)` و `USE TEMP B-TREE FOR GROUP BY` را در ستون `detail` نشان دهد.',
        ],
        en: [
          '## Challenge Objective',
          'Three steps in order: create the index `idx_orders_cust` on `orders(customer_id)`; run `ANALYZE`; then take `EXPLAIN QUERY PLAN` of this query:',
          '```sql',
          'SELECT c.name, COUNT(*) AS n',
          'FROM customers c',
          'JOIN orders o ON o.customer_id = c.id',
          'GROUP BY c.name;',
          '```',
          'The plan must show all three lines in the `detail` column: `SCAN c`, `SEARCH o USING COVERING INDEX idx_orders_cust (customer_id=?)` and `USE TEMP B-TREE FOR GROUP BY`.',
        ],
        de: [
          '## Ziel der Übung',
          'Drei Schritte in Reihenfolge: Erstelle den Index `idx_orders_cust` auf `orders(customer_id)`; führe `ANALYZE` aus; nimm dann `EXPLAIN QUERY PLAN` dieser Abfrage:',
          '```sql',
          'SELECT c.name, COUNT(*) AS n',
          'FROM customers c',
          'JOIN orders o ON o.customer_id = c.id',
          'GROUP BY c.name;',
          '```',
          'Der Plan muss alle drei Zeilen in der Spalte `detail` zeigen: `SCAN c`, `SEARCH o USING COVERING INDEX idx_orders_cust (customer_id=?)` und `USE TEMP B-TREE FOR GROUP BY`.',
        ],
      },
    },
  ],
};

export const performanceLevels: Level[] = [
  indexCreate,
  indexExplain,
  compositeIndex,
  noSelectStar,
  sargablePredicate,
  perfAnalyze,
];
