/**
 * Advanced joins — CROSS, SELF, RIGHT, and FULL OUTER JOIN.
 * Fluently localized in Persian (fa), English (en), and German (de).
 *
 * Note: the engine here is SQLite ≥ 3.39, which supports RIGHT and
 * FULL OUTER JOIN natively — the levels use the real syntax, and the
 * old "table-swap" trick is kept only as a side note.
 */
import { shopSchema, shopSeed } from './shopSchema';
import { employeesSchema, employeesSeed } from './customSchemas';
import type { Level } from './types';

export const crossJoin: Level = {
  id: 'aj-cross',
  name: {
    fa: 'ضرب دکارتی (CROSS JOIN)',
    en: 'CROSS JOIN',
    de: 'CROSS JOIN (Kartesisches Produkt)',
  },
  hint: {
    fa: 'ضرب دکارتی: همه ردیف‌های مشتریان × همه ردیف‌های کالاها را بشمارید (COUNT).',
    en: 'Count the Cartesian product: every customer × every product. Use COUNT.',
    de: 'Zählen Sie das kartesische Produkt: jeder Kunde × jedes Produkt. Nutzen Sie COUNT.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    'SELECT COUNT(*) AS pairs FROM customers c CROSS JOIN products p;',
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['pairs'],
    rows: [[25]],
    orderMatters: false,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      diagram: 'cross-join',
      markdowns: {
        fa: [
          '## مفهوم ضرب دکارتی (CROSS JOIN)',
          'دستور `CROSS JOIN` تک‌تک ردیف‌های جدول اول را با تک‌تک ردیف‌های جدول دوم جفت می‌کند (Cartesian Product).',
          '- ۵ مشتری × ۵ کالا = ۲۵ جفت خروجی.',
          '- کاربرد: ساخت ماتریس تمام ترکیب‌های ممکن.',
          '> ⚠️ **هشدار عملکرد:** نبود شرط `ON` در جدول‌های بزرگ می‌تواند میلیون‌ها ردیف ناخواسته تولید کند!',
        ],
        en: [
          '## Cartesian Product (CROSS JOIN)',
          'A `CROSS JOIN` pairs every row of the left table with every row of the right table.',
          '- 5 customers × 5 products = 25 output pairs.',
          '- Use cases: Generating matrices of all possible combinations (e.g. sizes × colors).',
          '> ⚠️ **Performance Warning:** Accidental CROSS JOINs on large tables create millions of unexpected rows!',
        ],
        de: [
          '## Kartesisches Produkt (CROSS JOIN)',
          'Ein `CROSS JOIN` kombiniert jede Zeile der linken Tabelle mit jeder Zeile der rechten Tabelle.',
          '- 5 Kunden × 5 Produkte = 25 Ergebnispaare.',
          '- Anwendungsfälle: Erzeugung von Matrizen aller möglichen Kombinationen (z. B. Größen × Farben).',
          '> ⚠️ **Performance-Warnung:** Ein versehentlicher CROSS JOIN auf großen Tabellen erzeugt Millionen Zeilen!',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'با استفاده از `CROSS JOIN` و `COUNT(*)` تعداد جفت‌های مشتریان × کالاها را با نام `pairs` محاسبه کنید.',
        ],
        en: [
          '## Challenge Objective',
          'Count the total rows produced by a `CROSS JOIN` of customers and products. Name the column `pairs`.',
        ],
        de: [
          '## Ziel der Übung',
          'Zählen Sie die Gesamtanzahl der Zeilen eines `CROSS JOIN` von Kunden und Produkten. Nennen Sie die Spalte `pairs`.',
        ],
      },
    },
  ],
};

export const selfJoin: Level = {
  id: 'aj-self',
  name: {
    fa: 'اتصال جدول به خودش (SELF JOIN)',
    en: 'SELF JOIN',
    de: 'SELF JOIN',
  },
  hint: {
    fa: 'جدول کارمندان را به خودش وصل کنید تا مدیر هر کارمند پیدا شود (دو نام مستعار).',
    en: 'Join employees to itself with two aliases to find each employee\'s manager.',
    de: 'Verknüpfen Sie employees mit sich selbst unter zwei Aliasen, um den Vorgesetzten jedes Mitarbeiters zu finden.',
  },
  schema: employeesSchema,
  seed: employeesSeed,
  solution:
    'SELECT e.name AS employee, m.name AS manager FROM employees e JOIN employees m ON e.manager_id = m.id ORDER BY e.id;',
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['employee', 'manager'],
    rows: [
      ['CTO', 'CEO'],
      ['VP Eng', 'CTO'],
      ['Dev A', 'VP Eng'],
      ['Dev B', 'VP Eng'],
      ['Finance', 'CEO'],
    ],
    orderMatters: true,
    requires: ['select', 'join'],
  },
  startDialog: [
    {
      type: 'modal',
      diagram: 'self-join',
      markdowns: {
        fa: [
          '## مفهوم SELF JOIN: اتصال جدول به خودش',
          'گاهی روابط داده‌ای درون همان جدول وجود دارند؛ مثلاً در چارت سازمانی، ستون `manager_id` به شناسه کارمند دیگری در همین جدول ارجاع دارد.',
          'برای این کار جدول را با دو نام مستعار (`e` کارمند و `m` مدیر) با خودش متصل می‌کنیم.',
        ],
        en: [
          '## Core Concept: Joining a Table to Itself',
          'Hierarchical data often lives within the same table (e.g. `manager_id` referencing another employee in the same table).',
          'We join `employees` to itself by giving it two distinct aliases: `e` (worker) and `m` (manager).',
        ],
        de: [
          '## Grundkonzept: Verknüpfung einer Tabelle mit sich selbst',
          'Hierarchische Daten befinden sich oft in derselben Tabelle (z. B. verweist `manager_id` auf einen anderen Mitarbeiter).',
          'Wir verknüpfen `employees` mit sich selbst unter zwei Aliasen: `e` (Mitarbeiter) und `m` (Vorgesetzter).',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'نام هر کارمند (به نام `employee`) و نام مدیر او (به نام `manager`) را استخراج کرده و بر اساس شناسه کارمند مرتب کنید.',
        ],
        en: [
          '## Challenge Objective',
          'List each employee (as `employee`) and their manager (as `manager`), ordered by employee id.',
        ],
        de: [
          '## Ziel der Übung',
          'Geben Sie jeden Mitarbeiter (als `employee`) und seinen Vorgesetzten (als `manager`) aus, sortiert nach der Mitarbeiter-ID.',
        ],
      },
    },
  ],
};

export const rightJoin: Level = {
  id: 'aj-right',
  name: {
    fa: 'اتصال بیرونی راست (RIGHT JOIN)',
    en: 'RIGHT JOIN',
    de: 'RIGHT JOIN',
  },
  hint: {
    fa: 'از `orders RIGHT JOIN customers` استفاده کنید تا همه مشتریان حفظ شوند؛ ستون‌ها را `customer_id` و `order_id` نام بگذارید.',
    en: 'Use `orders RIGHT JOIN customers` so every customer is kept; name the columns `customer_id` and `order_id`.',
    de: 'Nutzen Sie `orders RIGHT JOIN customers`, damit jeder Kunde erhalten bleibt; nennen Sie die Spalten `customer_id` und `order_id`.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    'SELECT customers.id AS customer_id, orders.id AS order_id FROM orders RIGHT JOIN customers ON orders.customer_id = customers.id ORDER BY customers.id;',
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['customer_id', 'order_id'],
    rows: [
      [1, 1], [1, 2], [1, 9],
      [2, 3], [2, 8],
      [3, 4], [3, 5],
      [4, 6], [4, 10],
      [5, 7],
    ],
    orderMatters: true,
    requires: ['select', 'join'],
  },
  startDialog: [
    {
      type: 'modal',
      diagram: 'right-join',
      markdowns: {
        fa: [
          '## RIGHT JOIN در SQLite 3.39 به بعد',
          '`RIGHT JOIN` تمام ردیف‌های جدول سمت راست را نگه می‌دارد و ستون‌های سمت چپِ بدون جفت را با `NULL` پر می‌کند.',
          '> 💡 **نکته دیالکت:** SQLite از نسخه 3.39 (سال ۲۰۲۲) RIGHT JOIN و FULL OUTER JOIN را به‌صورت بومی پشتیبانی می‌کند — همین موتور را که استفاده می‌کنیم. در MySQL یا پایگاه‌های قدیمی‌تر می‌توان جای دو جدول را عوض کرد و از LEFT JOIN استفاده کرد (دو سوژه آینه‌ای هستند).',
        ],
        en: [
          '## RIGHT JOIN in SQLite 3.39+',
          '`RIGHT JOIN` preserves every row of the right table and pads unmatched left columns with `NULL`.',
          '> 💡 **Dialect Note:** SQLite has supported RIGHT JOIN and FULL OUTER JOIN natively since version 3.39 (2022) — this is the engine running here. On MySQL or older databases you can swap the tables and use LEFT JOIN (they are mirror images of each other).',
        ],
        de: [
          '## RIGHT JOIN in SQLite 3.39+',
          '`RIGHT JOIN` behält jede Zeile der rechten Tabelle bei und füllt nicht passende linke Spalten mit `NULL` auf.',
          '> 💡 **Dialekt-Hinweis:** SQLite unterstützt RIGHT JOIN und FULL OUTER JOIN seit Version 3.39 (2022) nativ — genau diese Engine läuft hier. In MySQL oder älteren Datenbanken kann man die Tabellen vertauschen und LEFT JOIN verwenden (beide sind Spiegelbilder).',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'با `RIGHT JOIN` همه مشتریان را به همراه شناسه سفارش‌هایشان نمایش دهید: ستون‌ها `customer_id` و `order_id`، مرتب بر اساس `customer_id`. مشتریانی بدون سفارش، مقدار `NULL` در `order_id` خواهند داشت.',
        ],
        en: [
          '## Challenge Objective',
          'Show every customer with their order ids using `RIGHT JOIN`: columns `customer_id` and `order_id`, ordered by `customer_id`. Customers without orders get `NULL` in `order_id`.',
        ],
        de: [
          '## Ziel der Übung',
          'Zeige jeden Kunden mit seinen Bestell-IDs über `RIGHT JOIN`: Spalten `customer_id` und `order_id`, sortiert nach `customer_id`. Kunden ohne Bestellungen erhalten `NULL` in `order_id`.',
        ],
      },
    },
  ],
};

export const fullJoin: Level = {
  id: 'aj-full',
  name: {
    fa: 'اتصال کامل دوطرفه (FULL OUTER JOIN)',
    en: 'FULL OUTER JOIN',
    de: 'FULL OUTER JOIN',
  },
  hint: {
    fa: 'با `employees e FULL OUTER JOIN employees m ON e.manager_id = m.id` همه کارمندان و همه مدیران را نگه دارید؛ ستون‌ها `id`, `name`, `manager`.',
    en: 'Keep everyone with `employees e FULL OUTER JOIN employees m ON e.manager_id = m.id`; columns `id`, `name`, `manager`.',
    de: 'Halte alle mit `employees e FULL OUTER JOIN employees m ON e.manager_id = m.id`; Spalten `id`, `name`, `manager`.',
  },
  schema: employeesSchema,
  seed: employeesSeed,
  solution:
    'SELECT e.id AS id, e.name AS name, m.name AS manager FROM employees e FULL OUTER JOIN employees m ON e.manager_id = m.id ORDER BY e.id;',
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['id', 'name', 'manager'],
    rows: [
      [null, null, 'Dev A'],
      [null, null, 'Dev B'],
      [null, null, 'Finance'],
      [1, 'CEO', null],
      [2, 'CTO', 'CEO'],
      [3, 'VP Eng', 'CTO'],
      [4, 'Dev A', 'VP Eng'],
      [5, 'Dev B', 'VP Eng'],
      [6, 'Finance', 'CEO'],
    ],
    orderMatters: false,
    requires: ['select', 'join'],
  },
  startDialog: [
    {
      type: 'modal',
      diagram: 'full-join',
      markdowns: {
        fa: [
          '## FULL OUTER JOIN بومی در SQLite 3.39+',
          '`FULL OUTER JOIN` تمام ردیف‌ها از هر دو جدول را حفظ می‌کند و هر جا جفتی نباشد، مقدار با `NULL` پر می‌شود.',
          'با این داده نتیجه ۹ ردیف دارد: ۶ ردیف کارمند (که `e` سمت چپ است و `manager` از سمت راست می‌آید) + ۳ ردیف اضافی که در آن‌ها `id` و `name` برابر `NULL` است و فقط `manager` پر است (Dev A، Dev B و Finance). این ۳ ردیف وقتی می‌سازند که این سه نفر به‌عنوان «مدیر» در سمت راست قرار می‌گیرند و در سمت چپ (کارمندان) هیچ ردیفی با `id` برابر شناسه آن‌ها به‌عنوان `e` پیدا نمی‌شود — در واقع مدیرِ خودشان نیستند ولی JOIN آن‌ها را در سمت بدون جفت نگه می‌دارد.',
          '> 💡 **نکته دیالکت:** SQLite از 3.39 (2022) این دستور را بومی دارد. در MySQL/موتورهای قدیمی، الگوی `(A LEFT JOIN B) UNION ALL (B LEFT JOIN A)` با حذف تکراری‌ها استفاده می‌شود؛ فقط UNION ساده ردیف‌های تکراری واقعی را هم حذف می‌کند، پس باید مراقب باشید.',
        ],
        en: [
          '## Native FULL OUTER JOIN in SQLite 3.39+',
          '`FULL OUTER JOIN` retains ALL rows from both sides, padding non-matching sides with `NULL`.',
          'With this data the result has 9 rows: the 6 employees (with their managers) plus 3 extra rows where `id` and `name` are NULL and only `manager` is filled (Dev A, Dev B, Finance). These appear because each of them shows up on the right side as a manager whose own employee row does not match on the left.',
          '> 💡 **Dialect Note:** SQLite has this natively since 3.39 (2022). On MySQL or older engines, the emulation pattern is `(A LEFT JOIN B) UNION ALL (B LEFT JOIN A)` with duplicates removed — a plain UNION would also drop genuine duplicate rows, so care is needed.',
        ],
        de: [
          '## Natives FULL OUTER JOIN in SQLite 3.39+',
          '`FULL OUTER JOIN` behält ALLE Zeilen beider Seiten bei und füllt nicht übereinstimmende Werte mit `NULL` auf.',
          'Mit diesen Daten hat das Ergebnis 9 Zeilen: die 6 Mitarbeiter (mit ihren Managern) plus 3 Zeilen, in denen `id` und `name` NULL sind und nur `manager` gefüllt ist (Dev A, Dev B, Finance).',
          '> 💡 **Dialekt-Hinweis:** SQLite bietet das seit 3.39 (2022) nativ. In MySQL oder älteren Engines wird es mit `(A LEFT JOIN B) UNION ALL (B LEFT JOIN A)` nachträglich entdupliziert nachgebildet — ein einfaches UNION würde auch echte doppelte Zeilen entfernen, also Vorsicht.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'با `FULL OUTER JOIN` کارمندان را به مدیرانشان وصل کنید تا هر دو سمتِ بدون جفت دیده شوند (CEO بدون مدیر، و ردیف‌هایی که فقط `manager` دارند). ستون‌ها: `id`, `name`, `manager`.',
        ],
        en: [
          '## Challenge Objective',
          'Connect employees to their managers with a `FULL OUTER JOIN` so both unmatched sides appear (the CEO without a manager, and the rows that carry only a `manager`). Columns: `id`, `name`, `manager`.',
        ],
        de: [
          '## Ziel der Übung',
          'Verknüpfe Mitarbeiter mit ihren Managern per `FULL OUTER JOIN`, damit beide nicht passende Seiten sichtbar werden (der CEO ohne Manager und die Zeilen mit nur `manager`). Spalten: `id`, `name`, `manager`.',
        ],
      },
    },
  ],
};

export const advancedJoinLevels: Level[] = [crossJoin, selfJoin, rightJoin, fullJoin];
