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

export const groupsLevels: Level[] = [groupBy, havingSum, countNullSemantics];
