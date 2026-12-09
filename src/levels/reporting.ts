/**
 * Reporting patterns — the aggregation shapes real analysts write every day:
 * conditional-aggregation pivots, string aggregation (GROUP_CONCAT), the
 * keep-latest-per-group dedup, and period-over-period growth with LAG.
 *
 * All levels share one schema: customers / products / orders with a `status`
 * and an `amount`, so the same data supports four different reports.
 */
import type { Level } from './types';

const reportingSchema = `
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  category TEXT
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  status TEXT NOT NULL,
  amount REAL NOT NULL,
  order_date TEXT NOT NULL
);
`;

const reportingSeed = `
INSERT INTO customers (id, name, city) VALUES
  (1, 'Ada Lovelace', 'London'),
  (2, 'Alan Turing', 'Manchester'),
  (3, 'Grace Hopper', 'New York');

INSERT INTO products (id, name, price, category) VALUES
  (1, 'Keyboard', 89.5, 'Hardware'),
  (2, 'Mouse', 24.0, 'Hardware'),
  (3, 'SQL Handbook', 39.9, 'Books');

INSERT INTO orders (id, customer_id, product_id, quantity, status, amount, order_date) VALUES
  (1, 1, 1, 1, 'paid',      100.0, '2024-01-12'),
  (2, 1, 3, 2, 'paid',      50.0,  '2024-01-25'),
  (3, 2, 2, 1, 'pending',   24.0,  '2024-02-03'),
  (4, 2, 1, 1, 'cancelled', 89.5,  '2024-02-14'),
  (5, 3, 3, 1, 'paid',      75.0,  '2024-03-01'),
  (6, 3, 2, 3, 'pending',   72.0,  '2024-03-18'),
  (7, 1, 2, 1, 'paid',      100.0, '2024-04-02'),
  (8, 2, 3, 1, 'paid',      150.0, '2024-05-05');
`;

/**
 * R1 — the pivot: one row per month, one column per status, built with
 * conditional aggregation (SUM(CASE WHEN ...)). The single most common
 * reporting shape in business SQL.
 */
export const repPivot: Level = {
  id: 'rep-pivot',
  name: {
    fa: 'پیوت گزارش: تجمیع شرطی با CASE',
    en: 'The pivot report: conditional aggregation with CASE',
    de: 'Der Pivot-Bericht: bedingte Aggregation mit CASE',
  },
  hint: {
    fa: 'هر ستون گزارش یک شمارش شرطی است: `SUM(CASE WHEN status = ... THEN 1 ELSE 0 END)` — یک بار برای هر وضعیت؛ بعد GROUP BY ماه و ORDER BY ماه.',
    en: 'Each report column is a conditional count: `SUM(CASE WHEN status = ... THEN 1 ELSE 0 END)` — one per status; then GROUP BY the month and ORDER BY the month.',
    de: 'Jede Berichtsspalte ist eine bedingte Zählung: `SUM(CASE WHEN status = ... THEN 1 ELSE 0 END)` — eine pro Status; dann GROUP BY dem Monat und ORDER BY dem Monat.',
  },
  schema: reportingSchema,
  seed: reportingSeed,
  solution: `SELECT
  strftime('%Y-%m', order_date) AS month,
  SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid_count,
  SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_count,
  SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_count
FROM orders
GROUP BY strftime('%Y-%m', order_date)
ORDER BY month;`,
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['month', 'paid_count', 'pending_count', 'cancelled_count'],
    rows: [
      ['2024-01', 2, 0, 0],
      ['2024-02', 0, 1, 1],
      ['2024-03', 1, 1, 0],
      ['2024-04', 1, 0, 0],
      ['2024-05', 1, 0, 0],
    ],
    orderMatters: true,
    requires: ['select'],
  },
  altSolutions: [
    {
      note: {
        fa: 'SQLite جدیدتر (۳.۳۰+) کلوزِ `FILTER` را دارد: شرط به‌جای CASE داخل تابع تجمیع می‌نشیند — خواندنش کوتاه‌تر است، اما این نحو بین همهٔ دیالکت‌ها نیست؛ الگوی CASE همه‌جا کار می‌کند.',
        en: 'Newer SQLite (3.30+) has the `FILTER` clause: the condition sits outside the aggregate instead of inside a CASE — shorter to read, but not as portable across dialects; the CASE pattern works everywhere.',
        de: 'Neueres SQLite (3.30+) kennt die `FILTER`-Klausel: die Bedingung steht außerhalb des Aggregats statt in einem CASE — kürzer lesbar, aber nicht so dialectübergreifend; das CASE-Muster funktioniert überall.',
      },
      sql: `SELECT
  strftime('%Y-%m', order_date) AS month,
  COUNT(*) FILTER (WHERE status = 'paid') AS paid_count,
  COUNT(*) FILTER (WHERE status = 'pending') AS pending_count,
  COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled_count
FROM orders
GROUP BY strftime('%Y-%m', order_date)
ORDER BY month;`,
    },
  ],
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## سؤالی که گزارش‌ها می‌پرسند',
          '«به ازای هر ماه، چند سفارش paid، چند pending و چند cancelled داشتیم؟» پاسخ طبیعی‌اش یک جدول است که هر **سطر** یک ماه و هر **ستون** یک وضعیت است — به این شکل می‌گویند **پیوت (pivot)**.',
          'اما SQL ستون پویا ندارد؛ نمی‌توانید بنویسید «یک ستون برای هر مقدار status». ترفند industry این است: **تجمیع شرطی** — هر ستون گزارش یک شمارش است که فقط به ردیف‌های یک شرط نگاه می‌کند.',
        ],
        en: [
          '## The question reports ask',
          '"For each month, how many orders were paid, how many pending, how many cancelled?" The natural answer is a table where each **row** is a month and each **column** is a status — the shape called a **pivot**.',
          'SQL has no dynamic columns; you cannot write "a column for every status value". The industry trick is **conditional aggregation**: every report column is a count that only looks at the rows matching one condition.',
        ],
        de: [
          '## Die Frage, die Berichte stellen',
          '„Wie viele Bestellungen waren pro Monat bezahlt, ausstehend oder storniert?" Die natürliche Antwort ist eine Tabelle, bei der jede **Zeile** ein Monat und jede **Spalte** ein Status ist — die sogenannte **Pivot**-Form.',
          'SQL hat keine dynamischen Spalten; man kann nicht „eine Spalte für jeden Statuswert" schreiben. Der Industry-Trick ist die **bedingte Aggregation**: jede Berichtsspalte ist eine Zählung, die nur die Zeilen eines Bedingungen ansieht.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مکانیزم: CASE داخل SUM',
          '```sql',
          "SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid_count",
          '```',
          'برای هر ردیف: اگر شرط برقرار بود ۱ وگرنه ۰ اضافه می‌شود؛ جمع ستون یعنی «چند بار شرط برقرار بود». `ELSE 0` را فراموش نکنید — بدون آن، ردیف‌های نامطابق NULL می‌شوند و `SUM` آن‌ها را نادیده می‌گیرد (اینجا تصادفی جواب می‌دهد، ولی عادت بدی است).',
          '> 💡 SQLite جدیدتر additionally `COUNT(*) FILTER (WHERE status = ...)` دارد — نحوی تمیزتر و portableتر بین dialectها نیست؛ الگوی CASE همه‌جا کار می‌کند.',
        ],
        en: [
          '## The mechanism: CASE inside SUM',
          '```sql',
          "SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid_count",
          '```',
          'Per row: add 1 when the condition holds, else 0; the column sum then means "how many times did the condition hold". Do not forget `ELSE 0` — without it, non-matching rows become NULL and `SUM` skips them (it happens to work here, but it is a bad habit).',
          '> 💡 Newer SQLite also has `COUNT(*) FILTER (WHERE status = ...)` — cleaner syntax, but not as portable across dialects; the CASE pattern works everywhere.',
        ],
        de: [
          '## Der Mechanismus: CASE in SUM',
          '```sql',
          "SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid_count",
          '```',
          'Pro Zeile: 1 addieren wenn die Bedingung gilt, sonst 0; die Summe der Spalte heißt dann „wie oft galt die Bedingung". `ELSE 0` nicht vergessen — ohne ihn werden nicht passende Zeilen NULL und `SUM` überspringt sie (hier fällt es zufällig nicht auf, aber es ist eine schlechte Gewohnheit).',
          '> 💡 Neueres SQLite kennt außerdem `COUNT(*) FILTER (WHERE status = ...)` — sauberere Syntax, aber über Dialekte weniger portabel; das CASE-Muster funktioniert überall.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'یک گزارش ماهانه بسازید: برای هر ماه (فرمت `YYYY-MM` از `order_date`) تعداد سفارش‌های `paid`، `pending` و `cancelled` را در سه ستون جداگانه بشمارید و نتیجه را به ترتیب ماه برگردانید.',
        ],
        en: ['## Challenge Objective', 'Build the monthly report: for each month (`YYYY-MM` from `order_date`), count the `paid`, `pending` and `cancelled` orders in three separate columns, returned in month order.'],
        de: ['## Ziel der Übung', 'Erstellen Sie den Monatsbericht: Zählen Sie pro Monat (`YYYY-MM` aus `order_date`) die `paid`-, `pending`- und `cancelled`-Bestellungen in drei getrennten Spalten und geben Sie das Ergebnis in Monatsreihenfolge zurück.'],
      },
    },
  ],
};

/**
 * R2 — GROUP_CONCAT: folding many rows into one delimited string per group.
 * The correlated subquery pins the concatenation order explicitly.
 */
export const repGroupConcat: Level = {
  id: 'rep-group-concat',
  name: {
    fa: 'تجمیع رشته‌ای: GROUP_CONCAT',
    en: 'String aggregation: GROUP_CONCAT',
    de: 'Textaggregation: GROUP_CONCAT',
  },
  hint: {
    fa: 'برای هر مشتری یک زیرکوئری همبسته بنویسید که سفارش‌هایش را به ترتیب `o.id` به `products` جوین کند و `group_concat(p.name, \', \')` بزند؛ کوئری بیرونی هم نام مشتری را برگرداند.',
    en: 'For each customer write a correlated subquery that joins their orders to `products` ordered by `o.id` and runs `group_concat(p.name, \', \')`; the outer query returns the customer name too.',
    de: 'Schreiben Sie pro Kunde eine korrelierte Subquery, die dessen Bestellungen per `o.id` sortiert mit `products` verlinkt und `group_concat(p.name, \', \')` ausführt; die äußere Abfrage gibt auch den Kundennamen zurück.',
  },
  schema: reportingSchema,
  seed: reportingSeed,
  solution: `SELECT c.name,
       (SELECT group_concat(p.name, ', ')
          FROM orders o JOIN products p ON p.id = o.product_id
         WHERE o.customer_id = c.id
         ORDER BY o.id) AS products
FROM customers c
ORDER BY c.id;`,
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['name', 'products'],
    rows: [
      ['Ada Lovelace', 'Keyboard, SQL Handbook, Mouse'],
      ['Alan Turing', 'Mouse, Keyboard, SQL Handbook'],
      ['Grace Hopper', 'SQL Handbook, Mouse'],
    ],
    orderMatters: true,
    requires: ['select'],
  },
  altSolutions: [
    {
      note: {
        fa: 'نسخهٔ جوین مستقیم: به‌جای زیرکوئری همبسته، جدول‌ها را جوین کنید و با `GROUP BY` گروه بسازید — ساده‌تر است، اما ترتیب داخل `group_concat` در آن تضمین نمی‌شود.',
        en: 'The direct-join version: join the tables and group with `GROUP BY` instead of a correlated subquery — simpler, but the order inside `group_concat` is not guaranteed here.',
        de: 'Die direkte Join-Version: Tabellen verlinken und per `GROUP BY` gruppieren statt einer korrelierten Subquery — einfacher, aber die Reihenfolge in `group_concat` ist hier nicht garantiert.',
      },
      sql: `SELECT c.name, group_concat(p.name, ', ') AS products
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN products p ON p.id = o.product_id
GROUP BY c.id, c.name
ORDER BY c.id;`,
    },
  ],
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## از ردیف به رشته',
          'گزارش‌ها گاهی می‌خواهند «فهرست محصولات هر مشتری در **یک سلول**» باشد — نه چند ردیف. `GROUP_CONCAT` این کار را می‌کند: ردیف‌های یک گروه را به یک رشته با جداکننده دلخواهمی‌پیچد.',
          '```sql',
          "group_concat(p.name, ', ')  -- 'Keyboard, SQL Handbook, Mouse'",
          '```',
          'در PostgreSQL معادلش `string_agg(p.name, \', \')` است و در MySQL همان `GROUP_CONCAT` — پس این مهارت بین dialectها می‌آید.',
        ],
        en: [
          '## From rows to a string',
          'Reports sometimes want "the list of a customer\u2019s products in **one cell**" — not several rows. `GROUP_CONCAT` does exactly that: it folds a group\u2019s rows into one string with a delimiter you choose.',
          '```sql',
          "group_concat(p.name, ', ')  -- 'Keyboard, SQL Handbook, Mouse'",
          '```',
          'In PostgreSQL the equivalent is `string_agg(p.name, \', \')` and in MySQL it is also `GROUP_CONCAT` — this skill travels across dialects.',
        ],
        de: [
          '## Von Zeilen zu einem Text',
          'Berichte wollen manchmal „die Liste der Produkte eines Kunden in **einer Zelle**" — nicht mehrere Zeilen. `GROUP_CONCAT` genau das: Es faltet die Zeilen einer Gruppe zu einem Text mit beliebigem Trennzeichen zusammen.',
          '```sql',
          "group_concat(p.name, ', ')  -- 'Keyboard, SQL Handbook, Mouse'",
          '```',
          'In PostgreSQL heißt das Gegenstück `string_agg(p.name, \', \')`, in MySQL ebenfalls `GROUP_CONCAT` — diese Fähigkeit ist dialectübergreifend.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## ترتیب تضمین‌شده: زیرکوئری همبسته',
          '`GROUP_CONCAT` به‌خودی‌خود **ترتیبی تضمین نمی‌کند** — اگر ترتیب رشته مهم است (و در گزارش‌ها همیشه مهم است)، ترتیب را قبل از تجمیع قطعی کنید. الگوی قابل‌اعتماد: یک **زیرکوئری همبسته** که با `ORDER BY o.id` ردیف‌ها را مرتب می‌کند و بعد `group_concat` می‌زند:',
          '```sql',
          "(SELECT group_concat(p.name, ', ')\n   FROM orders o JOIN products p ON p.id = o.product_id\n  WHERE o.customer_id = c.id\n   ORDER BY o.id) AS products",
          '```',
          'نکته: زیرکوئری همبسته به `c.id` کوئری بیرونی ارجاع می‌دهد — یعنی برای **هر** مشتری یک‌بار اجرا می‌شود. این همان الگویی است که در subqueries دیدید، حالا با agregate.',
        ],
        en: [
          '## Guaranteed order: the correlated subquery',
          '`GROUP_CONCAT` does **not guarantee order** by itself — when the string order matters (and in reports it always does), pin the order before aggregating. The trustworthy pattern: a **correlated subquery** that sorts rows with `ORDER BY o.id` and then runs `group_concat`:',
          '```sql',
          "(SELECT group_concat(p.name, ', ')\n   FROM orders o JOIN products p ON p.id = o.product_id\n  WHERE o.customer_id = c.id\n   ORDER BY o.id) AS products",
          '```',
          'Note: the correlated subquery references `c.id` of the outer query — it runs once per customer. The same pattern you met in subqueries, now combined with aggregation.',
        ],
        de: [
          '## Garantierte Reihenfolge: die korrelierte Subquery',
          '`GROUP_CONCAT` garantiert **keine Reihenfolge** — wenn die Textreihenfolge zählt (in Berichten immer), fixieren Sie sie vor der Aggregation. Das vertrauenswürdige Muster: eine **korrelierte Subquery**, die die Zeilen mit `ORDER BY o.id` sortiert und dann `group_concat` ausführt:',
          '```sql',
          "(SELECT group_concat(p.name, ', ')\n   FROM orders o JOIN products p ON p.id = o.product_id\n  WHERE o.customer_id = c.id\n   ORDER BY o.id) AS products",
          '```',
          'Achtung: die korrelierte Subquery verweist auf `c.id` der äußeren Abfrage — sie läuft einmal pro Kunde. Dasselbe Muster aus den Subqueries, jetzt mit Aggregation.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'برای هر مشتری (به ترتیب `id`) نام مشتری و فهرست نام محصولاتش را با `group_concat` و جداکننده `\', \'` به ترتیب `id` سفارش برگردانید — ستون دوم را `products` بنامید.'],
        en: ['## Challenge Objective', 'For each customer (by `id`), return the customer name and the list of their product names via `group_concat` with delimiter \', \' ordered by order `id` — name the second column `products`.'],
        de: ['## Ziel der Übung', 'Geben Sie pro Kunde (nach `id`) den Kundennamen und die Liste seiner Produktnamen per `group_concat` mit Trennzeichen „, " in Reihenfolge der Bestell-`id` zurück — nennen Sie die zweite Spalte `products`.'],
      },
    },
  ],
};

/**
 * R3 — keep the latest row per group: the window-function dedup pattern,
 * applied destructively. The classic "clean my table" task.
 */
export const repDedupLatest: Level = {
  id: 'rep-dedup',
  name: {
    fa: 'پاک‌سازی: فقط آخرین رکورد هر گروه بماند',
    en: 'Cleanup: keep only the latest row per group',
    de: 'Aufräumen: nur die neueste Zeile pro Gruppe behalten',
  },
  hint: {
    fa: 'اول با `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, id DESC)` به هر سفارش رتبه بدهید؛ بعد `DELETE` کنید هر جا `id` در مجموعهٔ رتبهٔ ۱ **نباشد**، و در پایان جدول را برگردانید.',
    en: 'First rank every order with `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, id DESC)`; then `DELETE` everywhere the `id` is **not** in the rank-1 set, and return the table at the end.',
    de: 'Ordnen Sie zuerst jeder Bestellung mit `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, id DESC)` einen Rang zu; dann `DELETE` überall, wo die `id` **nicht** im Rang-1-Set ist, und geben Sie am Ende die Tabelle zurück.',
  },
  schema: reportingSchema,
  seed: reportingSeed,
  solution: `DELETE FROM orders
WHERE id NOT IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, id DESC) AS rn
    FROM orders
  ) WHERE rn = 1
);
SELECT id, customer_id, status FROM orders ORDER BY id;`,
  golfPar: 2,
  difficulty: 4,
  goal: {
    type: 'table',
    table: 'orders',
    columns: ['id', 'customer_id', 'product_id', 'quantity', 'status', 'amount', 'order_date'],
    rows: [
      [6, 3, 2, 3, 'pending', 72.0, '2024-03-18'],
      [7, 1, 2, 1, 'paid', 100.0, '2024-04-02'],
      [8, 2, 3, 1, 'paid', 150.0, '2024-05-05'],
    ],
    orderMatters: false,
    requires: ['delete'],
  },
  altSolutions: [
    {
      note: {
        fa: 'حذف همبسته بدون تابع پنجره: برای هر سفارش، یک زیرکوئری «آخرین سفارشِ همان مشتری» را با `ORDER BY ... LIMIT 1` پیدا می‌کند و هر چیزی غیر از آن حذف می‌شود — روشی که پیش از آمدن توابع پنجره برای این کار استفاده می‌شد.',
        en: 'A correlated delete without window functions: for each order, a subquery finds the customer\u2019s latest order via `ORDER BY ... LIMIT 1`, and everything else is deleted — the method used before window functions existed.',
        de: 'Ein korrelierter Delete ohne Fensterfunktionen: für jede Bestellung findet eine Subquery über `ORDER BY ... LIMIT 1` die neueste Bestellung desselben Kunden, alles andere wird gelöscht — die Methode, die vor den Fensterfunktionen verwendet wurde.',
      },
      sql: `DELETE FROM orders
WHERE id NOT IN (
  SELECT id FROM orders o2
   WHERE o2.customer_id = orders.customer_id
   ORDER BY o2.order_date DESC, o2.id DESC
   LIMIT 1
);
SELECT id, customer_id, status FROM orders ORDER BY id;`,
    },
  ],
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## «جدولم شلوغ شده» — شایع‌ترین کار واقعی cleanup',
          'در داده‌های واقعی مدام پیش می‌آید: چند ردیف تکراری برای یک موجودیت، یا چند نسخه از یک چیز که فقط **آخرین**‌شان معتبر است. حذف دستی (`WHERE id IN (...)`) شکننده است؛ الگوی حرفه‌ای همیشه دو مرحله‌ای است:',
          '1. **رتبه‌بندی درون گروه** با `ROW_NUMBER()` — به هر ردیف می‌گوید چندمین است.',
          '2. **حذف هر چیزی که رتبه‌اش ۱ نیست** — `DELETE ... WHERE id NOT IN (select رتبه‌های ۱)`.',
        ],
        en: [
          '## "My table is messy" — the most common real cleanup task',
          'Real data keeps producing duplicates for one entity, or several versions of a thing where only the **latest** counts. Manual deletion (`WHERE id IN (...)`) is brittle; the professional pattern is always two-step:',
          '1. **Rank within the group** with `ROW_NUMBER()` — tell every row its position.',
          '2. **Delete everything not ranked 1** — `DELETE ... WHERE id NOT IN (the rank-1 set)`.',
        ],
        de: [
          '## „Meine Tabelle ist unordentlich" — die häufigste echte Aufräumarbeit',
          'In echten Daten entstehen ständig Duplikate pro Entität oder mehrere Versionen einer Sache, von denen nur die **neueste** zählt. Manuelles Löschen (`WHERE id IN (...)`) ist zerbrechlich; das professionelle Muster ist immer zweistufig:',
          '1. **Innerhalb der Gruppe ranken** mit `ROW_NUMBER()` — jeder Zeile ihre Position geben.',
          '2. **Alles löschen, was nicht Rang 1 ist** — `DELETE ... WHERE id NOT IN (die Rang-1-Menge)`.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## جزئیات حیاتی: tie-break و ساختار زیرکوئری',
          '- `ORDER BY order_date DESC, id DESC` — بدون `id` به‌عنوان tie-break، تساوی در تاریخ سرنوشت ردیف برنده را بی‌تصمیم می‌گذارد.',
          '- `ROW_NUMBER` (نه `RANK`) — باید برای هر ردیف یک رتبهٔ **یکتا** بدهد، وگرنه تساوی‌ها هر دو «رتبهٔ ۱» می‌شوند و هر دو زنده می‌مانند.',
          '- زیرکوئری باید **دولایه** باشد: `SELECT id FROM (SELECT ... ROW_NUMBER ...) WHERE rn = 1` — چون SQLite داخل `IN` نمی‌تواند مستقیم تابع پنجره را فیلتر کند.',
          '> ⚠️ این یک `DELETE` واقعی است: ردیف‌ها برای همیشه می‌روند. قبل از زدن، همان `WHERE` را با SELECT اجرا کنید — عادت حرفه‌ای‌ای که در DML یاد گرفتید.',
        ],
        en: [
          '## Critical details: tie-break and the nested subquery',
          '- `ORDER BY order_date DESC, id DESC` — without `id` as tie-break, equal dates leave the winner undecided.',
          '- `ROW_NUMBER` (not `RANK`) — it must give every row a **unique** rank, or ties both become "rank 1" and both survive.',
          '- The subquery must be **two layers**: `SELECT id FROM (SELECT ... ROW_NUMBER ...) WHERE rn = 1` — SQLite cannot filter a window function directly inside `IN`.',
          '> ⚠️ This is a real `DELETE`: rows are gone for good. Run the same `WHERE` as a SELECT first — the professional habit you learned in DML.',
        ],
        de: [
          '## Kritische Details: Tie-Break und die verschachtelte Subquery',
          '- `ORDER BY order_date DESC, id DESC` — ohne `id` als Tie-Break bleiben bei gleichen Daten die Gewinner offen.',
          '- `ROW_NUMBER` (nicht `RANK`) — es muss jeder Zeile einen **eindeutigen** Rang geben, sonst werden Gleichstände beide „Rang 1" und überleben beide.',
          '- Die Subquery muss **zweischichtig** sein: `SELECT id FROM (SELECT ... ROW_NUMBER ...) WHERE rn = 1` — SQLite kann Fensterfunktionen nicht direkt in `IN` filtern.',
          '> ⚠️ Das ist ein echtes `DELETE`: Zeilen sind für immer weg. Führen Sie zuerst dasselbe `WHERE` als SELECT aus — die professionelle Gewohnheit aus DML.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'از هر مشتری فقط **آخرین** سفارش را نگه دارید (تازه‌ترین `order_date`، در تساوی بزرگ‌ترین `id`) و بقیه را حذف کنید؛ در پایان جدول `orders` را با `SELECT id, customer_id, status ... ORDER BY id` برگردانید.'],
        en: ['## Challenge Objective', 'Keep only the **latest** order per customer (newest `order_date`, largest `id` on ties) and delete the rest; finish by returning `SELECT id, customer_id, status ... ORDER BY id` from the `orders` table.'],
        de: ['## Ziel der Übung', 'Behalten Sie pro Kunde nur die **neueste** Bestellung (neuestes `order_date`, bei Gleichstand größte `id`) und löschen Sie den Rest; geben Sie zum Schluss `SELECT id, customer_id, status ... ORDER BY id` aus der Tabelle `orders` zurück.'],
      },
    },
  ],
};

/**
 * R4 — period-over-period growth: a CTE computes monthly revenue, LAG
 * compares it with the previous month. Teaches "window function over an
 * aggregated result", a step beyond windows-on-raw-rows.
 */
export const repGrowth: Level = {
  id: 'rep-growth',
  name: {
    fa: 'رشد ماهانه با LAG روی نتیجهٔ تجمیع',
    en: 'Month-over-month growth with LAG over an aggregate',
    de: 'Monatlicher Growth mit LAG über einem Aggregat',
  },
  hint: {
    fa: 'اول در یک CTE درآمد هر ماه را از سفارش‌های `paid` حساب کنید (`SUM(amount)` با GROUP BY ماه)؛ بعد با `LAG(revenue) OVER (ORDER BY month)` درآمد ماه قبل را بیاورید و درصد رشد را با `ROUND(..., 1)` حساب کنید.',
    en: 'First compute each month\u2019s revenue from `paid` orders in a CTE (`SUM(amount)` grouped by month); then pull the previous month with `LAG(revenue) OVER (ORDER BY month)` and compute the growth percent with `ROUND(..., 1)`.',
    de: 'Berechnen Sie zuerst in einer CTE den Umsatz jedes Monats aus `paid`-Bestellungen (`SUM(amount)` nach Monat gruppiert); dann holen Sie den Vormonat mit `LAG(revenue) OVER (ORDER BY month)` und berechnen Sie die Wachstumsprozent mit `ROUND(..., 1)`.',
  },
  schema: reportingSchema,
  seed: reportingSeed,
  solution: `WITH monthly AS (
  SELECT strftime('%Y-%m', order_date) AS month, SUM(amount) AS revenue
  FROM orders
  WHERE status = 'paid'
  GROUP BY strftime('%Y-%m', order_date)
)
SELECT month,
       ROUND(revenue, 2) AS revenue,
       ROUND((revenue - LAG(revenue) OVER (ORDER BY month)) * 100.0
             / LAG(revenue) OVER (ORDER BY month), 1) AS growth_pct
FROM monthly
ORDER BY month;`,
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['month', 'revenue', 'growth_pct'],
    rows: [
      ['2024-01', 150.0, null],
      ['2024-03', 75.0, -50.0],
      ['2024-04', 100.0, 33.3],
      ['2024-05', 150.0, 50.0],
    ],
    orderMatters: true,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## «چقدر رشد کردیم؟» — سؤالی همیشگی در گزارش‌های مدیران',
          'تقریباً هر داشبورد کسب‌وکاری این سؤال را دارد: درآمد این ماه نسبت به ماه قبل چند درصد تغییر کرد؟ دو مهارت را با هم ترکیب می‌کند:',
          '1. **تجمیع** (درآمد هر ماه) — که تا حالا روی ردیف‌های خام انجامش دادید.',
          '2. **مقایسه با ردیف قبلی** — `LAG` که تا حالا روی ردیف‌های خام دیدید.',
          'این level قدم بعدی است: `LAG` را روی **نتیجهٔ تجمیع** می‌نشاند — اول CTE ماه‌ها را می‌سازد، بعد پنجره روی آن ماه‌ها حرکت می‌کند.',
        ],
        en: [
          '## "How did we grow?" — the executive-report staple',
          'Nearly every business dashboard asks: how did this month\u2019s revenue change versus last month? It combines two skills:',
          '1. **Aggregation** (revenue per month) — so far you aggregated raw rows.',
          '2. **Comparing with the previous row** — `LAG`, which you have only run on raw rows.',
          'This level is the next step: `LAG` on top of an **aggregated result** — the CTE builds the months first, then the window slides over those months.',
        ],
        de: [
          '## „Wie stark sind wir gewachsen?" — der Klassiker der Management-Berichte',
          'Fast jedes Business-Dashboard fragt: Wie hat sich der Umsatz diesen Monat gegenüber dem Vormonat verändert? Es kombiniert zwei Fähigkeiten:',
          '1. **Aggregation** (Umsatz pro Monat) — bisher haben Sie rohe Zeilen aggregiert.',
          '2. **Vergleich mit der vorherigen Zeile** — `LAG`, das Sie bisher nur auf rohen Zeilen sahen.',
          'Dieses Level ist der nächste Schritt: `LAG` auf einem **aggregierten Ergebnis** — die CTE baut zuerst die Monate, dann gleitet das Fenster über diese Monate.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## دام‌های عددی (اینجا همه حساب‌شده‌اند)',
          '- **تقسیم صحیح:** در SQLite `(a - b) / b` با اعداد صحیح، جزء صحیح می‌دهد! با `* 100.0` (عدد اعشاری) تقسیم را REAL نگه دارید.',
          '- **تقسیم بر صفر/NULL:** اولین ماه `LAG = NULL` دارد؛ عبارت رشد هم NULL می‌شود — این درست است، نه باگ.NULL یعنی «ماه قبلی وجود ندارد».',
          '- **ماه‌های غایب:** فوریه سفارش paid ندارد، برای همین در نتیجه اصلاً ظاهر نمی‌شود؛ `LAG` ماه قبلِ **موجود** را می‌آورد (مارس نسبت به ژانویه). این رفتار مستند است — در گزارش واقعی باید تصمیم بگیرید صفر بگذارید یا NULL.',
          '- `ROUND(..., 1)` برای پایداری خروجی: growth را با یک رقم اعشار قطعی کنید.',
        ],
        en: [
          '## Numeric traps (all engineered here)',
          '- **Integer division:** in SQLite `(a - b) / b` with integers yields an integer! Keep the division REAL with `* 100.0` (a decimal).',
          '- **Division by zero/NULL:** the first month has `LAG = NULL`, so its growth is NULL too — that is correct, not a bug. NULL means "there is no previous month".',
          '- **Missing months:** February has no paid orders, so it never appears; `LAG` brings the previous **existing** month (March compares against January). This is documented behavior — in a real report you decide whether to fill 0 or keep NULL.',
          '- `ROUND(..., 1)` keeps the output stable: pin growth to one decimal.',
        ],
        de: [
          '## Zahlenfallen (hier alle eingebaut)',
          '- **Ganzzahldivision:** in SQLite ergibt `(a - b) / b` mit Ganzzahlen eine Ganzzahl! `* 100.0` (Dezimal) hält die Division REAL.',
          '- **Division durch Null/NULL:** der erste Monat hat `LAG = NULL`, also ist auch sein Wachstum NULL — das ist korrekt, kein Bug. NULL heißt „kein Vormonat".',
          '- **Fehlende Monate:** Februar hat keine bezahlten Bestellungen und erscheint gar nicht; `LAG` bringt den vorherigen **existierenden** Monat (März vergleicht mit Januar). Das ist dokumentiertes Verhalten — in einem echten Bericht entscheiden Sie zwischen 0 und NULL.',
          '- `ROUND(..., 1)` hält die Ausgabe stabil: Wachstum auf eine Nachkommastelle festlegen.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'درآمد هر ماه را از سفارش‌های `paid` حساب کنید (CTE با `strftime` و `GROUP BY`)، سپس ستون `revenue` (با `ROUND(..., 2)`) و `growth_pct` (درصد تغییر نسبت به ماه قبلی با `LAG`، با `ROUND(..., 1)`) را به ترتیب ماه برگردانید.'],
        en: ['## Challenge Objective', 'Compute each month\u2019s revenue from `paid` orders (CTE with `strftime` and `GROUP BY`), then return `revenue` (with `ROUND(..., 2)`) and `growth_pct` (percent change versus the previous month via `LAG`, with `ROUND(..., 1)`) in month order.'],
        de: ['## Ziel der Übung', 'Berechnen Sie den Umsatz jedes Monats aus `paid`-Bestellungen (CTE mit `strftime` und `GROUP BY`), geben Sie dann `revenue` (mit `ROUND(..., 2)`) und `growth_pct` (prozentuale Änderung zum Vormonat per `LAG`, mit `ROUND(..., 1)`) in Monatsreihenfolge zurück.'],
      },
    },
  ],
};

export const reportingLevels: Level[] = [
  repPivot,
  repGroupConcat,
  repDedupLatest,
  repGrowth,
];
