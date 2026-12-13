/**
 * Aggregation sequence — GROUP BY and HAVING.
 * Rigorous pedagogical scaffolding, visual mental models,
 * common pitfalls, and fluent trilingual support (fa, en, de).
 */

import { shopSchema, shopSeed } from '../shopSchema';
import type { Level } from '../types';

export const groupBy: Level = {
  id: 'groups-count',
  name: {
    fa: 'تجمیع داده‌ها و دسته‌بندی (GROUP BY)',
    en: 'Aggregation & GROUP BY',
    de: 'Aggregation & GROUP BY',
  },
  hint: {
    fa: 'محصولات را با `GROUP BY category` دسته‌بندی کنید و تعداد هر دسته را با `COUNT(*)` بشمارید.',
    en: 'Bucket the products with `GROUP BY category` and count each bucket with `COUNT(*)`.',
    de: 'Ordne die Produkte per `GROUP BY category` in Eimer und zähle jeden mit `COUNT(*)`.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: 'SELECT category, COUNT(*) FROM products GROUP BY category;',
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['category', 'COUNT(*)'],
    rows: [
      ['Books', 2],
      ['Hardware', 3],
    ],
    orderMatters: false,
    requires: ['select'],
  },
  challenges: [
    {
      id: 'orders-per-customer-group',
      name: { fa: 'تعداد سفارش هر مشتری', en: 'Orders per customer', de: 'Bestellungen pro Kunde' },
      task: {
        fa: 'تعداد سفارش‌های هر مشتری را از جدول `orders` برگردان (`customer_id` و شمارش با نام ستون `order_count`)، به‌ترتیب مشتری.',
        en: 'Return the number of orders per customer from `orders` (`customer_id` and the count in a column named `order_count`), ordered by customer.',
        de: 'Gib die Anzahl Bestellungen pro Kunde aus `orders` zurück (`customer_id` und die Zählung als Spalte `order_count`), sortiert nach Kunde.',
      },
      hint: {
        fa: 'همان سطل‌های مرحله، این بار روی جدول `orders`: `GROUP BY customer_id` و `COUNT(*)`.',
        en: 'The same buckets as the level, now on the `orders` table: `GROUP BY customer_id` and `COUNT(*)`.',
        de: 'Dieselben Eimer wie beim Level, jetzt auf der Tabelle `orders`: `GROUP BY customer_id` und `COUNT(*)`.',
      },
      solution:
        'SELECT customer_id, COUNT(*) AS order_count FROM orders GROUP BY customer_id ORDER BY customer_id;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['customer_id', 'order_count'],
        rows: [
          [1, 3],
          [2, 2],
          [3, 2],
          [4, 2],
          [5, 1],
        ],
        orderMatters: true,
        requires: ['select'],
      },
    },
    {
      id: 'quantity-buckets',
      name: { fa: 'گروه‌های تعداد', en: 'Quantity groups', de: 'Mengengruppen' },
      task: {
        fa: 'چند سفارش با هر مقدار `quantity` وجود دارد؟ (`quantity` و شمارش با نام ستون `n`)، به‌ترتیب quantity.',
        en: 'How many orders exist for each `quantity` value? (`quantity` and the count in a column named `n`), ordered by quantity.',
        de: 'Wie viele Bestellungen gibt es pro `quantity`-Wert? (`quantity` und die Zählung als Spalte `n`), sortiert nach quantity.',
      },
      hint: {
        fa: 'کلید گروه‌بندی این بار خودِ ستون عددی است: `GROUP BY quantity`.',
        en: 'This time the grouping key is the numeric column itself: `GROUP BY quantity`.',
        de: 'Diesmal ist der Gruppierungsschlüssel die numerische Spalte selbst: `GROUP BY quantity`.',
      },
      solution: 'SELECT quantity, COUNT(*) AS n FROM orders GROUP BY quantity ORDER BY quantity;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['quantity', 'n'],
        rows: [
          [1, 6],
          [2, 3],
          [3, 1],
        ],
        orderMatters: true,
        requires: ['select'],
      },
    },
  ],
  startDialog: [
    {
      type: 'modal',
      diagram: 'group-by',
      markdowns: {
        fa: [
          '## مدل ذهنی سطل‌های دسته‌بندی (Bucketing) 🪣',
          'تصور کنید یک جعبه پر از میوه‌های درهم (سیب، پرتقال، موز) دارید و می‌خواهید بدانید از هر میوه چند عدد وجود دارد.',
          'شما دو کار انجام می‌دهید:',
          '1. **دسته‌بندی (GROUP BY):** چند سطل جداگانه برمی‌دارید و میوه‌های هم‌نوع را در سطل مشترک می‌اندازید.',
          '2. **فشرده‌سازی و آمارگیری (Aggregation):** تعداد میوه‌های هر سطل را می‌شمارید (`COUNT`) یا وزن آن‌ها را جمع می‌زنید (`SUM`).',
          'در دیاگرام بالا مشاهده می‌کنید که ۵ محصول پراکنده، به ۲ سطل دسته‌بندی شده و هر سطل با یک عدد آماری خلاصه شده است.',
        ],
        en: [
          '## The Sorting Buckets Analogy 🪣',
          'Imagine sorting a mixed crate of fruit (apples, oranges, bananas) to take an inventory audit.',
          'You execute two distinct logical operations:',
          '1. **Bucketing (GROUP BY):** Place each item into its respective label bin.',
          '2. **Summarization (Aggregation):** Collapse each bin into a single summary scalar like `COUNT(*)` or `SUM(weight)`.',
          'In the schematic above, 5 distinct product rows collapse into 2 category buckets, each holding an aggregated count.',
        ],
        de: [
          '## Das Sortiereimer-Modell 🪣',
          'Stellen Sie sich vor, Sie sortieren eine gemischte Kiste Obst, um den Bestand zu zählen.',
          'Sie führen zwei Schritte aus:',
          '1. **Gruppieren (GROUP BY):** Gleiche Früchte landen im selben Eimer.',
          '2. **Zusammenfassen (Aggregation):** Jeder Eimer wird zu einer Kennzahl verdichtet (`COUNT` oder `SUM`).',
          'Im Schaubild oben werden 5 Zeilen in 2 Eimer zusammengefasst und mit einer Kennzahl ausgegeben.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## قانون طلایی ستون‌های مجاز در SELECT ⚡',
          '```sql',
          'SELECT category, COUNT(*) FROM products GROUP BY category;',
          '```',
          '### قانون استاندارد گروه‌بندی:',
          '> اگر از `GROUP BY` استفاده می‌کنید، **هر ستونی** که در `SELECT` می‌آورید باید یا داخل یک تاعب تجمیعی (`COUNT`, `SUM`, `AVG`, …) باشد یا در عبارت `GROUP BY` ذکر شده باشد.',
          'اینجا امتحان کنید: `SELECT category, name, COUNT(*) FROM products GROUP BY category;` را اجرا کنید — روی همین موتور (SQLite) *اجرا می‌شود* و از هر گروه یک `name` دلخواه انتخاب می‌کند (مثلاڴ `SQL Handbook` برای Books). نتیجه **قابل اعتماد نیست**. PostgreSQL و SQL Server این کویری را اصلاڴ رد می‌کنند: `column "products.name" must appear in the GROUP BY clause or be used in an aggregate function`. این قانون وجود دارد چون در هر گروه ژندی نام مختلف هست و هیچ موتوری نمی‌داند کدام‌یک را می‌خواهد.',
        ],
        en: [
          '## The Golden Relational Grouping Rule ⚡',
          '```sql',
          'SELECT category, COUNT(*) FROM products GROUP BY category;',
          '```',
          '### The Standard Grouping Rule:',
          '> Whenever a query contains a `GROUP BY` clause, **every column** projected in `SELECT` must either appear inside an aggregate function (`COUNT`, `SUM`, `AVG`, …) or be listed in `GROUP BY`.',
          'Try it here: run `SELECT category, name, COUNT(*) FROM products GROUP BY category;` — on this engine (SQLite) it *runs* and picks an arbitrary `name` from each group (e.g. `SQL Handbook` for Books). The result is **unreliable**. PostgreSQL and SQL Server refuse the query outright: `column "products.name" must appear in the GROUP BY clause or be used in an aggregate function`. The rule exists because a group holds several distinct names and no engine can know which one you want.',
        ],
        de: [
          '## Die goldene Regel für GROUP BY ⚡',
          '```sql',
          'SELECT category, COUNT(*) FROM products GROUP BY category;',
          '```',
          '### Die Standard-Gruppierungsregel:',
          '> Bei Abfragen mit `GROUP BY` muss **jede Spalte** im `SELECT` entweder Teil einer Aggregatfunktion (`COUNT`, `SUM`, …) sein oder in der `GROUP BY`-Klausel aufgeführt sein.',
          'Probiere es hier: Führe `SELECT category, name, COUNT(*) FROM products GROUP BY category;` aus — auf dieser Engine (SQLite) läuft es und wählt einen willkürlichen `name` aus jeder Gruppe (z. B. `SQL Handbook` für Books). Das Ergebnis ist **nicht verlässlich**. PostgreSQL und SQL Server lehnen die Abfrage grundsätzlich ab: `column "products.name" must appear in the GROUP BY clause ...`. Die Regel existiert, weil in einer Gruppe viele verschiedene Namen stecken und keine Engine wissen kann, welchen du willst.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله 🎯',
          'محصولات جدول `products` را بر اساس ستون دسته‌بندی (`category`) گروه‌بندی کرده و تعداد کل محصولات هر دسته را با `COUNT(*)` نمایش دهید.',
        ],
        en: [
          '## Challenge Objective 🎯',
          'Group products by their `category` and return the total item count per category using `COUNT(*)`.',
        ],
        de: [
          '## Ziel der Übung 🎯',
          'Gruppieren Sie die Tabelle `products` nach `category` und ermitteln Sie die Anzahl der Produkte je Kategorie mit `COUNT(*)`.',
        ],
      },
    },
  ],
};

export const havingSum: Level = {
  id: 'groups-having',
  name: {
    fa: 'فیلتر نتایج دسته‌بندی (HAVING)',
    en: 'Post-Aggregation Filtering (HAVING)',
    de: 'Gruppen filtern mit HAVING',
  },
  hint: {
    fa: 'سفارش‌ها را با `GROUP BY customer_id` گروه کنید، مجموع `quantity` هر گروه را با `SUM` حساب کنید و فقط گروه‌هایی که مجموعشان بیش از ۲ است را با `HAVING` نگه دارید.',
    en: 'Group the orders with `GROUP BY customer_id`, total each group\'s `quantity` with `SUM`, and keep only the groups whose total exceeds 2 with `HAVING`.',
    de: 'Gruppiere die Bestellungen per `GROUP BY customer_id`, summiere die `quantity` jeder Gruppe mit `SUM` und behalte nur Gruppen mit einem Total über 2 via `HAVING`.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: `SELECT customer_id, SUM(quantity)
FROM orders
GROUP BY customer_id
HAVING SUM(quantity) > 2;`,
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['customer_id', 'SUM(quantity)'],
    rows: [
      [1, 4],
      [2, 3],
      [3, 4],
      [4, 3],
    ],
    orderMatters: false,
    requires: ['select'],
  },
  challenges: [
    {
      id: 'having-count',
      name: { fa: 'HAVING روی شمارش', en: 'HAVING on a count', de: 'HAVING mit COUNT' },
      task: {
        fa: 'مشتریانی را برگردان که دست‌کم ۲ سفارش دارند: `customer_id` و تعداد سفارش (`order_count`) با `HAVING COUNT(*) >= 2`، به‌ترتیب مشتری.',
        en: 'Return customers with at least 2 orders: `customer_id` and their order count (`order_count`) with `HAVING COUNT(*) >= 2`, ordered by customer.',
        de: 'Gib die Kunden mit mindestens 2 Bestellungen zurück: `customer_id` und Anzahl (`order_count`) mit `HAVING COUNT(*) >= 2`, sortiert nach Kunde.',
      },
      hint: {
        fa: 'فیلتر روی تجمیع است، پس با `HAVING` نه `WHERE`: `HAVING COUNT(*) >= 2`.',
        en: 'The filter is on an aggregate, so it belongs in `HAVING`, not `WHERE`: `HAVING COUNT(*) >= 2`.',
        de: 'Der Filter betrifft ein Aggregat, also gehört er in `HAVING`, nicht in `WHERE`: `HAVING COUNT(*) >= 2`.',
      },
      solution:
        'SELECT customer_id, COUNT(*) AS order_count FROM orders GROUP BY customer_id HAVING COUNT(*) >= 2 ORDER BY customer_id;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['customer_id', 'order_count'],
        rows: [
          [1, 3],
          [2, 2],
          [3, 2],
          [4, 2],
        ],
        orderMatters: true,
        requires: ['select'],
      },
    },
    {
      id: 'having-category-stats',
      name: { fa: 'آمار دسته‌های پرتکرار', en: 'Stats for frequent categories', de: 'Statistik gängiger Kategorien' },
      task: {
        fa: 'دسته‌هایی که دست‌کم ۲ کالا دارند را با تعداد و میانگین قیمت برگردان: `category`، `n` و `avg_price` (با `ROUND(..., 2)`)، به‌ترتیب دسته.',
        en: 'Return categories that have at least 2 products with their count and average price: `category`, `n` and `avg_price` (with `ROUND(..., 2)`), ordered by category.',
        de: 'Gib die Kategorien mit mindestens 2 Produkten inkl. Anzahl und Durchschnittspreis zurück: `category`, `n` und `avg_price` (mit `ROUND(..., 2)`), sortiert nach Kategorie.',
      },
      hint: {
        fa: 'دو تجمیع هم‌زمان: `COUNT(*)` و `ROUND(AVG(price), 2)`؛ فیلتر گروه با `HAVING COUNT(*) >= 2`.',
        en: 'Two aggregates at once: `COUNT(*)` and `ROUND(AVG(price), 2)`; the group filter is `HAVING COUNT(*) >= 2`.',
        de: 'Zwei Aggregate zugleich: `COUNT(*)` und `ROUND(AVG(price), 2)`; Gruppenfilter mit `HAVING COUNT(*) >= 2`.',
      },
      solution: `SELECT category, COUNT(*) AS n, ROUND(AVG(price), 2) AS avg_price
FROM products
GROUP BY category
HAVING COUNT(*) >= 2
ORDER BY category;`,
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['category', 'n', 'avg_price'],
        rows: [
          ['Books', 2, 42.45],
          ['Hardware', 3, 120.83],
        ],
        orderMatters: true,
        requires: ['select'],
      },
    },
  ],
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## چرا WHERE نمی‌تواند همه جا فیلتر کند؟ ⏱️',
          'یک تفاوت کلیدی که همه متخصصان SQL باید بدانند، **ترتیب چرخه حیات اجرای کوئری** است:',
          '1. ابتدا دستور `FROM` جدول را باز می‌کند.',
          '2. سپس `WHERE` ردیف‌های نامربوط را حذف می‌کند.',
          '3. سپس `GROUP BY` ردیف‌ها را در سطل‌ها جمع می‌کند.',
          '4. در انتها توابع جمعی (`SUM`, `COUNT`) محاسبه می‌شوند.',
          '> بنابراین، دستور `WHERE` قبل از تشکیل سطل‌ها اجرا می‌شود و اصلاً از مقدار `SUM` یا `COUNT` خبر ندارد! اگر بنویسید `WHERE SUM(quantity) > 2`، بلافاصله خطای `misuse of aggregate` دریافت خواهید کرد.',
        ],
        en: [
          '## The Execution Lifecycle (WHERE vs HAVING) ⏱️',
          'A fundamental reality every data professional masters is the **logical query processing lifecycle**:',
          '1. `FROM` identifies source relations.',
          '2. `WHERE` filters raw individual rows.',
          '3. `GROUP BY` bins rows into buckets.',
          '4. Aggregate metrics (`SUM`, `COUNT`) compute on bucket contents.',
          '> Because `WHERE` finishes executing *before* buckets even exist, it cannot filter by aggregate calculations! Attempting `WHERE SUM(x) > 2` triggers an immediate `misuse of aggregate` syntax error.',
        ],
        de: [
          '## Der Ausführungszyklus (WHERE vs HAVING) ⏱️',
          'Der entscheidende Unterschied liegt in der **logischen Ausführungsreihenfolge** von SQL:',
          '1. `FROM` lädt die Quelltabelle.',
          '2. `WHERE` filtert einzelne Rohzeilen.',
          '3. `GROUP BY` bildet die Gruppen.',
          '4. Aggregatfunktionen (`SUM`, `COUNT`) werden berechnet.',
          '> Weil `WHERE` *vor* der Gruppenbildung ausgeführt wird, kennt es das Aggregatergebnis noch nicht! `WHERE SUM(x) > 2` erzeugt daher einen Syntaxfehler.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## ورود نگهبان دسته‌ها: بند HAVING 🛡️',
          'بند `HAVING` دقیقاً بعد از محاسبه آمار دسته‌ها اجرا می‌شود و سطل‌های نامطلوب را فیلتر می‌کند.',
          '```sql',
          'SELECT customer_id, SUM(quantity)',
          'FROM orders',
          'GROUP BY customer_id',
          'HAVING SUM(quantity) > 2;',
          '```',
          '### فرمول طلایی برای یادآوری:',
          '- اگر می‌خواهید ردیف‌های خام تکی را فیلتر کنید ➔ از **`WHERE`** استفاده کنید.',
          '- اگر می‌خواهید سطل‌ها را بر اساس حاصل توابع آماری فیلتر کنید ➔ از **`HAVING`** استفاده کنید.',
        ],
        en: [
          '## Enter HAVING — The Post-Aggregation Gatekeeper 🛡️',
          'The `HAVING` clause runs strictly *after* grouping and aggregation have occurred, filtering the summarized buckets.',
          '```sql',
          'SELECT customer_id, SUM(quantity)',
          'FROM orders',
          'GROUP BY customer_id',
          'HAVING SUM(quantity) > 2;',
          '```',
          '### The Mental Rule of Thumb:',
          '- Filtering individual atomic rows ➔ Use **`WHERE`**.',
          '- Filtering collapsed summary buckets based on an aggregate result ➔ Use **`HAVING`**.',
        ],
        de: [
          '## HAVING — Der Filter für Gruppen 🛡️',
          'Die `HAVING`-Klausel greift erst *nach* der Gruppenbildung und prüft das berechnete Aggregat.',
          '```sql',
          'SELECT customer_id, SUM(quantity)',
          'FROM orders',
          'GROUP BY customer_id',
          'HAVING SUM(quantity) > 2;',
          '```',
          '### Die Faustregel:',
          '- Einzelne Datensätze vor der Gruppierung filtern ➔ **`WHERE`** nutzen.',
          '- Berechnete Gruppenergebnisse filtern ➔ **`HAVING`** nutzen.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله 🎯',
          'سفارش‌ها را بر اساس شناسه مشتری (`customer_id`) گروه‌بندی کرده و فقط مشتریانی را نمایش دهید که مجموع تعداد کالاهای سفارش‌داده‌شده آن‌ها بیش از ۲ عدد است (`HAVING SUM(quantity) > 2`).',
        ],
        en: [
          '## Challenge Objective 🎯',
          'Group orders by `customer_id` and retain only customers whose total quantity of ordered items strictly exceeds 2 (`HAVING SUM(quantity) > 2`).',
        ],
        de: [
          '## Ziel der Übung 🎯',
          'Gruppieren Sie Bestellungen nach `customer_id` und zeigen Sie nur Kunden an, deren Gesamtmenge größer als 2 ist (`HAVING SUM(quantity) > 2`).',
        ],
      },
    },
  ],
};

/**
 * The three COUNT faces and their NULL semantics: COUNT(*) counts rows,
 * COUNT(col) skips NULLs, COUNT(DISTINCT col) also skips NULLs.
 */
export const countNullSemantics: Level = {
  id: 'groups-count-null',
  name: {
    fa: 'سه چهرهٔ COUNT و رفتارشان با NULL',
    en: 'The three faces of COUNT and their NULL behavior',
    de: 'Die drei Gesichter von COUNT und ihr NULL-Verhalten',
  },
  hint: {
    fa: '`COUNT(*)` همهٔ ردیف‌ها را می‌شمارد؛ `COUNT(note)` فقط ردیف‌هایی را که note آن‌ها NULL **نیست**؛ `COUNT(DISTINCT user_id)` هم تکراری‌ها و هم NULLها را حذف می‌کند.',
    en: '`COUNT(*)` counts every row; `COUNT(note)` counts only rows whose note is **not** NULL; `COUNT(DISTINCT user_id)` drops duplicates and NULLs too.',
    de: '`COUNT(*)` zählt jede Zeile; `COUNT(note)` zählt nur Zeilen mit **nicht-NULL** Notiz; `COUNT(DISTINCT user_id)` verwirft auch Duplikate und NULLs.',
  },
  schema: `
CREATE TABLE events (
  id INTEGER PRIMARY KEY,
  user_id INTEGER,
  action TEXT NOT NULL,
  note TEXT
);
`,
  seed: `
INSERT INTO events (id, user_id, action, note) VALUES
  (1, 1, 'click', 'a'),
  (2, 1, 'click', NULL),
  (3, 2, 'click', 'b'),
  (4, NULL, 'view', NULL),
  (5, 2, 'view', 'c'),
  (6, NULL, 'view', NULL);
`,
  solution: `SELECT action,
       COUNT(*) AS total,
       COUNT(note) AS noted,
       COUNT(DISTINCT user_id) AS users
FROM events
GROUP BY action;`,
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['action', 'total', 'noted', 'users'],
    rows: [
      ['click', 3, 2, 2],
      ['view', 3, 1, 1],
    ],
    orderMatters: false,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## COUNT(*) با COUNT(ستون) یکی نیست!',
          '- `COUNT(*)`: **همهٔ ردیف‌های گروه**، حتی ردیف‌هایی با NULL.',
          '- `COUNT(note)`: فقط ردیف‌هایی که مقدارشان NULL **نیست** — NULL شمرده نمی‌شود.',
          '- `COUNT(DISTINCT col)`: مقادیر یکتای غیرNULL؛ تکراری‌ها و NULL هر دو دور ریخته می‌شوند.',
          '> ⚠️ این تفاوت در گزارش‌های واقعی مرگبار است: «تعداد کل رویدادها» با `COUNT(*)` و «تعداد رویدادهای دارای یادداشت» با `COUNT(note)` — اگر اشتباه بگیرید، عددی که با دادهٔ خام نمی‌خواند تحویل می‌دهید.',
        ],
        en: [
          '## COUNT(*) is not COUNT(column)!',
          '- `COUNT(*)`: **every row** of the group, NULLs included.',
          '- `COUNT(note)`: only rows whose value is **not** NULL — NULLs are never counted.',
          '- `COUNT(DISTINCT col)`: distinct non-NULL values; duplicates and NULLs are both dropped.',
          '> ⚠️ This distinction is lethal in real reports: "total events" needs `COUNT(*)`, "events with a note" needs `COUNT(note)` — pick wrong and you ship a number that disagrees with the raw data.',
        ],
        de: [
          '## COUNT(*) ist nicht COUNT(Spalte)!',
          '- `COUNT(*)`: **jede Zeile** der Gruppe, NULLs inklusive.',
          '- `COUNT(note)`: nur Zeilen mit **nicht-NULL**-Wert — NULLs werden nie gezählt.',
          '- `COUNT(DISTINCT col)`: verschiedene Nicht-NULL-Werte; Duplikate und NULLs fallen weg.',
          '> ⚠️ Dieser Unterschied ist in echten Berichten tödlich: „Alle Ereignisse“ braucht `COUNT(*)`, „Ereignisse mit Notiz“ braucht `COUNT(note)`.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'به‌ازای هر `action` چهار ستون برگردانید: `total` (همهٔ ردیف‌ها)، `noted` (ردیف‌های دارای note)، و `users` (تعداد کاربران یکتا — بدون NULL و تکراری).'],
        en: ['## Challenge Objective', 'For each `action` return four columns: `total` (all rows), `noted` (rows with a note), and `users` (distinct users — no NULLs, no duplicates).'],
        de: ['## Ziel der Übung', 'Gib pro `action` vier Spalten zurück: `total` (alle Zeilen), `noted` (Zeilen mit Notiz) und `users` (verschiedene Benutzer — ohne NULL, ohne Duplikate).'],
      },
    },
  ],
};

/**
 * Multi-column GROUP BY: one row per distinct combination of the grouping
 * columns — finer buckets than single-column grouping.
 */
export const multiColumnGroup: Level = {
  id: 'groups-multi',
  name: {
    fa: 'گروه‌بندی چندستونه (دو معیار)',
    en: 'Multi-column GROUP BY (two keys)',
    de: 'GROUP BY mit mehreren Spalten (zwei Schlüssel)',
  },
  hint: {
    fa: 'هر ترکیب یکتای «مشتری + ماه» یک سطل است: `GROUP BY customer_id, strftime(\'%Y-%m\', order_date)`.',
    en: 'Each distinct "customer + month" combination is one bucket: `GROUP BY customer_id, strftime(\'%Y-%m\', order_date)`.',
    de: 'Jede verschiedene Kombination „Kunde + Monat“ ist ein Eimer: `GROUP BY customer_id, strftime(\'%Y-%m\', order_date)`.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: `SELECT customer_id,
       strftime('%Y-%m', order_date) AS month,
       COUNT(*) AS n
FROM orders
GROUP BY customer_id, strftime('%Y-%m', order_date)
ORDER BY customer_id, month;`,
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['customer_id', 'month', 'n'],
    rows: [
      [1, '2024-01', 1],
      [1, '2024-02', 1],
      [1, '2024-05', 1],
      [2, '2024-02', 1],
      [2, '2024-05', 1],
      [3, '2024-03', 2],
      [4, '2024-04', 1],
      [4, '2024-06', 1],
      [5, '2024-04', 1],
    ],
    orderMatters: true,
    requires: ['select'],
  },
  challenges: [
    {
      id: 'month-by-category',
      name: { fa: 'ماه × دسته‌بندی', en: 'Month × category', de: 'Monat × Kategorie' },
      task: {
        fa: 'تعداد سفارش‌ها را به‌تفکیک ماه و دسته‌بندی کالا برگردان: `month`، `category` و `n` — اول جوین کن بعد با دو کلید گروه‌بندی کن.',
        en: 'Return order counts per month and product category: `month`, `category` and `n` — join first, then group by two keys.',
        de: 'Gib die Bestellzahlen pro Monat und Produktkategorie zurück: `month`, `category` und `n` — erst joinen, dann nach zwei Schlüsseln gruppieren.',
      },
      hint: {
        fa: '`orders` را به `products` جوین کن تا `category` در دسترس باشد؛ ماه با `strftime(\'%Y-%m\', order_date)` ساخته می‌شود.',
        en: 'Join `orders` to `products` so `category` is available; the month comes from `strftime(\'%Y-%m\', order_date)`.',
        de: 'Verlinke `orders` mit `products`, damit `category` verfügbar ist; der Monat kommt aus `strftime(\'%Y-%m\', order_date)`.',
      },
      solution: `SELECT strftime('%Y-%m', orders.order_date) AS month,
       products.category,
       COUNT(*) AS n
FROM orders
JOIN products ON orders.product_id = products.id
GROUP BY month, category
ORDER BY month, category;`,
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['month', 'category', 'n'],
        rows: [
          ['2024-01', 'Hardware', 1],
          ['2024-02', 'Books', 1],
          ['2024-02', 'Hardware', 1],
          ['2024-03', 'Books', 1],
          ['2024-03', 'Hardware', 1],
          ['2024-04', 'Books', 1],
          ['2024-04', 'Hardware', 1],
          ['2024-05', 'Books', 1],
          ['2024-05', 'Hardware', 1],
          ['2024-06', 'Hardware', 1],
        ],
        orderMatters: true,
        requires: ['select', 'join'],
      },
    },
  ],
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## سطل‌های ریزتر با چند ستون',
          '`GROUP BY category` یک سطل per دسته می‌سازد. با دو ستون — `GROUP BY customer_id, month` — سطل‌ها ریزتر می‌شوند: **هر ترکیب یکتا** از دو ستون یک سطل و یک ردیف خروجی.',
          '> 💡 تعداد ردیف‌های خروجی ≤ حاصل‌ضرب تعداد مقادیر یکتای هر ستون است (و معمولاً کمتر — فقط ترکیب‌های *واقعاً دیده‌شده* سطل می‌شوند). Grace در مارچ دو سفارش دارد: آن دو در **یک** سطل فرو می‌روند (`n = 2`).',
          '> ⚠️ عبارت `strftime(...)` را در GROUP BY تکرار کنید (نه فقط در SELECT) — SQLite اجازهٔ گروه‌بندی با alias می‌دهد ولی این الگو بین دیالکت‌ها portable نیست.',
        ],
        en: [
          '## Finer buckets with several columns',
          '`GROUP BY category` makes one bucket per category. With two columns — `GROUP BY customer_id, month` — the buckets get finer: **each distinct combination** of the two columns becomes one bucket and one output row.',
          '> 💡 Output rows ≤ the product of the distinct values of each column (and usually fewer — only combinations actually *seen* get a bucket). Grace has two March orders: they collapse into **one** bucket (`n = 2`).',
          '> ⚠️ Repeat the `strftime(...)` expression in GROUP BY (not just in SELECT) — SQLite allows grouping by alias, but this pattern is not portable across dialects.',
        ],
        de: [
          '## Feinere Eimer mit mehreren Spalten',
          '`GROUP BY category` erzeugt einen Eimer pro Kategorie. Mit zwei Spalten — `GROUP BY customer_id, month` — werden die Eimer feiner: **Jede verschiedene Kombination** der beiden Spalten wird ein Eimer und eine Ausgabenzeile.',
          '> 💡 Ausgabenzeilen ≤ Produkt der verschiedenen Werte pro Spalte (meist weniger — nur tatsächlich *gesehene* Kombinationen bekommen einen Eimer). Grace hat zwei März-Bestellungen: sie fallen in **einen** Eimer (`n = 2`).',
          '> ⚠️ Wiederholen Sie den Ausdruck `strftime(...)` in GROUP BY (nicht nur in SELECT) — SQLite erlaubt Gruppieren per Alias, aber dieses Muster ist über Dialekte nicht portabel.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'به‌ازای هر ترکیب «مشتری + ماه» تعداد سفارش‌ها را بشمارید و با `customer_id` و بعد ماه مرتب کنید.'],
        en: ['## Challenge Objective', 'Count the orders per "customer + month" combination, ordered by `customer_id` then month.'],
        de: ['## Ziel der Übung', 'Zählen Sie die Bestellungen pro „Kunde + Monat“-Kombination, sortiert nach `customer_id` und dann Monat.'],
      },
    },
  ],
};

export const groupsLevels: Level[] = [groupBy, havingSum, countNullSemantics, multiColumnGroup];
