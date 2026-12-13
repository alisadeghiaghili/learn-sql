/**
 * Joins sequence — combining tables.
 * Fluently localized in Persian (fa), English (en), and German (de).
 */

import { shopSchema, shopSeed } from '../shopSchema';
import type { Level } from '../types';

/**
 * Keys level — PK/FK orientation taught BEFORE any JOIN.
 * Bridges the filters sequence and the join sequence: the learner follows a
 * foreign key manually with WHERE, so JOIN arrives as the automation of
 * something they have already done by hand.
 */
export const keysPkFk: Level = {
  id: 'joins-keys',
  name: {
    fa: 'کلیدها: پیوند ردیف‌ها با PK و FK',
    en: 'Keys: Primary & Foreign Keys (PK/FK)',
    de: 'Schlüssel: Primär- und Fremdschlüssel (PK/FK)',
  },
  hint: {
    fa: 'در دیاگرام این مرحله ببینید: ستون `customer_id` در `orders` به `customers.id` اشاره می‌کند. اول پیدا کنید کدام شناسه یعنی Ada Lovelace، بعد با `WHERE` فقط سفارش‌های همان مشتری را فیلتر کنید.',
    en: 'Look at the diagram for this level: `customer_id` in `orders` points to `customers.id`. First find which id means Ada Lovelace, then use `WHERE` to filter the orders of only that customer.',
    de: 'Schau dir das Diagramm an: `customer_id` in `orders` zeigt auf `customers.id`. Finde zuerst, welche ID Ada Lovelace bedeutet, und filtere dann mit `WHERE` nur die Bestellungen dieses Kunden.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: 'SELECT * FROM orders WHERE customer_id = 1;',
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['id', 'customer_id', 'product_id', 'quantity', 'order_date'],
    rows: [
      [1, 1, 1, 1, '2024-01-12'],
      [2, 1, 3, 2, '2024-02-03'],
      [9, 1, 4, 1, '2024-05-19'],
    ],
    orderMatters: false,
  },
  challenges: [
    {
      id: 'grace-orders',
      name: { fa: 'سفارش‌های گریس', en: "Grace's orders", de: 'Hoppers Bestellungen' },
      task: {
        fa: 'همهٔ سفارش‌های مشتری شمارهٔ ۳ (Grace Hopper) را از `orders` پیدا کن.',
        en: 'Find every order of customer id 3 (Grace Hopper) in `orders`.',
        de: 'Finde alle Bestellungen von Kunde mit der ID 3 (Grace Hopper) in `orders`.',
      },
      hint: {
        fa: 'همان الگوی مرحله، فقط کلید خارجی متفاوت است: `customer_id = 3`.',
        en: 'The same pattern as the main goal, only the foreign key value changes: `customer_id = 3`.',
        de: 'Dasselbe Muster wie das Hauptziel, nur der Fremdschlüsselwert ändert sich: `customer_id = 3`.',
      },
      solution: 'SELECT * FROM orders WHERE customer_id = 3;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['id', 'customer_id', 'product_id', 'quantity', 'order_date'],
        rows: [
          [4, 3, 2, 3, '2024-03-01'],
          [5, 3, 5, 1, '2024-03-18'],
        ],
        orderMatters: false,
      },
    },
    {
      id: 'big-quantities',
      name: { fa: 'سفارش‌های پرتعداد', en: 'Bulk orders', de: 'Großbestellungen' },
      task: {
        fa: 'شناسه و تعداد سفارش‌هایی که `quantity` آن‌ها ۲ یا بیشتر است را برگردان، به‌ترتیب شناسه.',
        en: 'Return the id and quantity of orders with `quantity` of 2 or more, ordered by id.',
        de: 'Gib ID und Menge der Bestellungen mit `quantity` ab 2 zurück, sortiert nach ID.',
      },
      hint: {
        fa: 'فیلتر روی خود ستون `quantity` است — نه کلید خارجی. `ORDER BY id` ترتیب را ثابت نگه می‌دارد.',
        en: 'The filter is on the `quantity` column itself — not the foreign key. `ORDER BY id` keeps the order stable.',
        de: 'Der Filter betrifft die Spalte `quantity` selbst — nicht den Fremdschlüssel. `ORDER BY id` hält die Reihenfolge stabil.',
      },
      solution: 'SELECT id, quantity FROM orders WHERE quantity >= 2 ORDER BY id;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['id', 'quantity'],
        rows: [
          [2, 2],
          [4, 3],
          [6, 2],
          [8, 2],
        ],
        orderMatters: true,
      },
    },
  ],
  startDialog: [
    {
      type: 'modal',
      diagram: 'pk-fk',
      markdowns: {
        fa: [
          '## کلیدها: چه چیزی ردیف‌ها را به هم وصل می‌کند؟ 🔑',
          'جدول `orders` نام مشتری را ذخیره نمی‌کند — تا داده تکرار نشود. به جای آن، ستون **کلید خارجی (FK)** به نام `customer_id` را نگه می‌دارد: شناسه‌ای که به **کلید اصلی (PK)** جدول `customers` یعنی `customers.id` اشاره می‌کند.',
          '- برچسب **PK** را در پنل «طرح پایگاه‌داده» کنار `customers.id` می‌بینید: کد یکتای هر مشتری.',
          '- در دیاگرام، مقدار یکسانِ کلید با **رنگ یکسان** نشان داده شده: `customer_id = 1` در `orders` یعنی ردیف `id = 1` در `customers` — یعنی Ada Lovelace.',
          'پس رابطهٔ «مشتری ← سفارش» یک قرارداد است: هر مقدار در `customer_id` باید در `customers.id` وجود داشته باشد.',
        ],
        en: [
          '## Keys: What Links Rows Together? 🔑',
          'The `orders` table does not store customer names — that would duplicate data. Instead it keeps the **foreign key (FK)** column `customer_id`: an id that points at the **primary key (PK)** of `customers`, namely `customers.id`.',
          '- You can see the **PK** badge in the "Database Schema" panel next to `customers.id`: the unique code of each customer.',
          '- In the diagram, the same key value has the **same color**: `customer_id = 1` in `orders` means the row `id = 1` in `customers` — Ada Lovelace.',
          'So the "customer ← order" relation is a contract: every `customer_id` value must exist in `customers.id`.',
        ],
        de: [
          '## Schlüssel: Was verbindet die Zeilen? 🔑',
          'Die Tabelle `orders` speichert keine Kundennamen — das würde Daten duplizieren. Stattdessen behält sie die **Fremdschlüssel-Spalte (FK)** `customer_id`: eine ID, die auf den **Primärschlüssel (PK)** von `customers`, also `customers.id`, zeigt.',
          '- Das **PK**-Badge siehst du im Panel „Datenbankschema" neben `customers.id`: der eindeutige Code jedes Kunden.',
          '- Im Diagramm hat derselbe Schlüsselwert **dieselbe Farbe**: `customer_id = 1` in `orders` bedeutet die Zeile `id = 1` in `customers` — Ada Lovelace.',
          'Die Beziehung „Kunde ← Bestellung" ist also ein Vertrag: Jeder `customer_id`-Wert muss in `customers.id` existieren.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله 🎯',
          'خودتان پیوند را دنبال کنید: همهٔ سفارش‌های مشتری شمارهٔ ۱ (Ada Lovelace) را از جدول `orders` پیدا کنید. `WHERE` را در مرحلهٔ قبل یاد گرفته‌اید — حالا روی ستون کلید خارجی به کار بگیرید. در مرحلهٔ بعد، `JOIN` همین کار را خودکار انجام می‌دهد.',
        ],
        en: [
          '## Challenge Objective 🎯',
          'Follow the link yourself: find every order of customer id 1 (Ada Lovelace) in the `orders` table. You already learned `WHERE` in the previous sequence — now apply it to the foreign key column. In the next level, `JOIN` does this automatically.',
        ],
        de: [
          '## Ziel der Übung 🎯',
          'Folge der Verknüpfung selbst nach: Finde alle Bestellungen von Kunde mit der ID 1 (Ada Lovelace) in der Tabelle `orders`. `WHERE` hast du in der vorherigen Sequenz gelernt — wende es jetzt auf die Fremdschlüsselspalte an. Im nächsten Level erledigt `JOIN` das automatisch.',
        ],
      },
    },
  ],
};

export const innerJoin: Level = {
  id: 'joins-inner',
  name: {
    fa: 'اتصال درونی (INNER JOIN)',
    en: 'INNER JOIN',
    de: 'INNER JOIN',
  },
  hint: {
    fa: 'از جدول `orders` شروع کنید و آن را با `customers` (روی `customer_id = customers.id`) و با `products` (روی `product_id = products.id`) جوین کنید تا نام مشتری و نام کالا هر سفارش به دست آید. (حتما‌ً ستون‌ها را با نام جدول qualify کنید!)',
    en: 'Start from `orders` and join it to `customers` (on `customer_id = customers.id`) and to `products` (on `product_id = products.id`) so each order yields the customer name and the product name. (Qualify the columns with the table name!)',
    de: 'Starte bei `orders` und verknüpfe es mit `customers` (auf `customer_id = customers.id`) und mit `products` (auf `product_id = products.id`), damit jede Bestellung den Kunden- und Produktnamen liefert. (Spalten mit dem Tabellennamen qualifizieren!)',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: `SELECT customers.name, products.name
FROM orders
JOIN customers ON orders.customer_id = customers.id
JOIN products ON orders.product_id = products.id;`,
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['null', 'null'],
    rows: [
      ['Ada Lovelace', 'Keyboard'],
      ['Ada Lovelace', 'SQL Handbook'],
      ['Alan Turing', 'Monitor'],
      ['Grace Hopper', 'Mouse'],
      ['Grace Hopper', 'Query Tuning'],
      ['Edsger Dijkstra', 'Keyboard'],
      ['Barbara Liskov', 'SQL Handbook'],
      ['Alan Turing', 'Query Tuning'],
      ['Ada Lovelace', 'Monitor'],
      ['Edsger Dijkstra', 'Mouse'],
    ],
    orderMatters: false,
    requires: ['select', 'join'],
  },
  challenges: [
    {
      id: 'order-product-names',
      name: { fa: 'نام کالا در هر سفارش', en: 'Product name per order', de: 'Produktname pro Bestellung' },
      task: {
        fa: 'برای هر سفارش، شناسهٔ سفارش و نام کالای آن را برگردان (`orders` را به `products` جوین کن)، به‌ترتیب شناسهٔ سفارش.',
        en: 'For every order, return the order id and its product name (join `orders` to `products`), ordered by order id.',
        de: 'Gib pro Bestellung die Bestell-ID und den Produktnamen zurück (verlinke `orders` mit `products`), sortiert nach Bestell-ID.',
      },
      hint: {
        fa: 'ستون پیوند این بار `product_id` است: `orders.product_id = products.id`. فقط دو ستون لازم داری.',
        en: 'The link column this time is `product_id`: `orders.product_id = products.id`. You only need two columns.',
        de: 'Die Verknüpfungsspalte ist diesmal `product_id`: `orders.product_id = products.id`. Du brauchst nur zwei Spalten.',
      },
      solution: `SELECT orders.id, products.name
FROM orders
JOIN products ON orders.product_id = products.id
ORDER BY orders.id;`,
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['id', 'name'],
        rows: [
          [1, 'Keyboard'],
          [2, 'SQL Handbook'],
          [3, 'Monitor'],
          [4, 'Mouse'],
          [5, 'Query Tuning'],
          [6, 'Keyboard'],
          [7, 'SQL Handbook'],
          [8, 'Query Tuning'],
          [9, 'Monitor'],
          [10, 'Mouse'],
        ],
        orderMatters: true,
        requires: ['select', 'join'],
      },
    },
    {
      id: 'spring-orders',
      name: { fa: 'سفارش‌های نیمه‌ی دوم سال', en: 'Second-half orders', de: 'Bestellungen der zweiten Jahreshälfte' },
      task: {
        fa: 'نام مشتری و تاریخ سفارش‌هایی را برگردان که در یا بعد از `2024-04-01` ثبت شده‌اند، به‌ترتیب تاریخ.',
        en: 'Return the customer name and order date of orders placed on or after `2024-04-01`, ordered by date.',
        de: 'Gib Kundenname und Bestelldatum der Bestellungen ab `2024-04-01` zurück, sortiert nach Datum.',
      },
      hint: {
        fa: 'تاریخ‌های ISO متنِ سازگارند: مقایسهٔ رشته‌ای `>=` درست کار می‌کند. اول جوین، بعد `WHERE`.',
        en: 'ISO dates are sortable text: a string comparison with `>=` works. Join first, then `WHERE`.',
        de: 'ISO-Daten sind sortierbarer Text: Ein Vergleich mit `>=` funktioniert. Erst joinen, dann `WHERE`.',
      },
      solution: `SELECT customers.name, orders.order_date
FROM orders
JOIN customers ON orders.customer_id = customers.id
WHERE orders.order_date >= '2024-04-01'
ORDER BY orders.order_date;`,
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name', 'order_date'],
        rows: [
          ['Edsger Dijkstra', '2024-04-02'],
          ['Barbara Liskov', '2024-04-21'],
          ['Alan Turing', '2024-05-05'],
          ['Ada Lovelace', '2024-05-19'],
          ['Edsger Dijkstra', '2024-06-01'],
        ],
        orderMatters: true,
        requires: ['select', 'join'],
      },
    },
  ],
  startDialog: [
    {
      type: 'modal',
      diagram: 'inner-join',
      markdowns: {
        fa: [
          '## مفهوم بنیادین: چرا به JOIN نیاز داریم؟',
          'در پایگاه‌های داده رابطه‌ای، داده‌ها عمداً در جدول‌های جداگانه نگهداری می‌شوند تا از تکرار بیهوده (Redundancy) جلوگیری شود.',
          'جدول `orders` نام مشتری را ذخیره نمی‌کند؛ بلکه فقط یک شناسه به نام **کلید خارجی** (`customer_id`) نگه می‌دارد.',
          'دستور `JOIN` ردیف‌های جدول‌ها را بر اساس شرط مشترک (`ON`) به هم متصل می‌کند.',
          '> 💡 **نکته کلیدی:** در `INNER JOIN`، فقط ردیف‌هایی حفظ می‌شوند که کلید آن‌ها در **هر دو جدول** وجود داشته باشد.',
        ],
        en: [
          '## Core Concept: Why do we need JOIN?',
          'In relational databases, data is split across normalized tables to prevent redundancy and update anomalies.',
          'The `orders` table does not store customer names directly; it stores a **foreign key** (`customer_id`) referencing the customers table.',
          'The `JOIN` clause stitches tables together using an explicit match condition (`ON`).',
          '> 💡 **Key Takeaway:** An `INNER JOIN` keeps **only matching rows** present in both tables. Unmatched rows are silently discarded.',
        ],
        de: [
          '## Grundkonzept: Warum brauchen wir JOIN?',
          'In relationalen Datenbanken werden Daten auf mehrere normalisierte Tabellen aufgeteilt, um Redundanz zu vermeiden.',
          'Die Tabelle `orders` speichert keine Kundennamen, sondern einen **Fremdschlüssel** (`customer_id`), der auf Kunden verweist.',
          'Die `JOIN`-Klausel verknüpft Datensätze anhand einer Übereinstimmungsbedingung (`ON`).',
          '> 💡 **Hauptregel:** Ein `INNER JOIN` behält **nur übereinstimmende Zeilen** bei, die in beiden Tabellen existieren.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## ساختار دستور و اتصال هم‌زمان ۳ جدول',
          '```sql',
          'FROM orders',
          'JOIN customers ON orders.customer_id = customers.id',
          'JOIN products ON orders.product_id = products.id',
          '```',
          '> ⚠️ **دام ستون‌های مبهم (Ambiguous Columns):** چون هر دو جدول `customers` و `products` ستونی با نام `name` دارند، باید نام جدول را قبل از نام ستون بنویسید: `customers.name` و `products.name`.',
        ],
        en: [
          '## Syntax Structure & Chaining 3 Tables',
          '```sql',
          'FROM orders',
          'JOIN customers ON orders.customer_id = customers.id',
          'JOIN products ON orders.product_id = products.id',
          '```',
          '> ⚠️ **Ambiguous Column Trap:** Because both `customers` and `products` have a column named `name`, you must qualify them: `customers.name` and `products.name`.',
        ],
        de: [
          '## Syntaxaufbau & Verknüpfung von 3 Tabellen',
          '```sql',
          'FROM orders',
          'JOIN customers ON orders.customer_id = customers.id',
          'JOIN products ON orders.product_id = products.id',
          '```',
          '> ⚠️ **Falle mehrdeutiger Spalten:** Da sowohl `customers` als auch `products` eine Spalte `name` besitzen, müssen diese qualifiziert werden: `customers.name` und `products.name`.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'هر سفارش را به همراه نام مشتری (`customers.name`) و نام کالای خریداری‌شده (`products.name`) نمایش دهید.',
        ],
        en: [
          '## Challenge Objective',
          'List every order showing customer name (`customers.name`) and product name (`products.name`).',
        ],
        de: [
          '## Ziel der Übung',
          'Geben Sie für jede Bestellung den Kundennamen (`customers.name`) und den Produktnamen (`products.name`) aus.',
        ],
      },
    },
  ],
};

export const leftJoin: Level = {
  id: 'joins-left',
  name: {
    fa: 'اتصال بیرونی چپ (LEFT JOIN)',
    en: 'LEFT JOIN',
    de: 'LEFT JOIN',
  },
  hint: {
    fa: 'از `customers` شروع کنید و با `LEFT JOIN` به `orders` وصل کنید تا همه‌ی مشتریان (حتی بدون سفارش) با شناسه‌ی سفارش‌هایشان به دست آید.',
    en: 'Start from `customers` and `LEFT JOIN` them to `orders` so every customer (even without an order) comes out with their order ids.',
    de: 'Starte bei `customers` und verknüpfe sie per `LEFT JOIN` mit `orders`, damit jeder Kunde (auch ohne Bestellung) mit seinen Bestell-IDs herauskommt.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: `SELECT customers.name, orders.id
FROM customers
LEFT JOIN orders ON orders.customer_id = customers.id;`,
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['name', 'id'],
    rows: [
      ['Ada Lovelace', 1],
      ['Ada Lovelace', 2],
      ['Ada Lovelace', 9],
      ['Alan Turing', 3],
      ['Alan Turing', 8],
      ['Grace Hopper', 4],
      ['Grace Hopper', 5],
      ['Edsger Dijkstra', 6],
      ['Edsger Dijkstra', 10],
      ['Barbara Liskov', 7],
    ],
    orderMatters: false,
    requires: ['select', 'join'],
  },
  challenges: [
    {
      id: 'orders-per-customer',
      name: { fa: 'شمارش سفارش هر مشتری', en: 'Orders per customer', de: 'Bestellungen pro Kunde' },
      task: {
        fa: 'نام هر مشتری و تعداد سفارش‌هایش را برگردان (حتی مشتری بدون سفارش با صفر)، به‌ترتیب نام.',
        en: 'Return each customer name and their order count (even a customer without orders, as zero), ordered by name.',
        de: 'Gib jeden Kundennamen und seine Anzahl Bestellungen zurück (auch Kunden ohne Bestellung, als Null), sortiert nach Name.',
      },
      hint: {
        fa: 'با `LEFT JOIN` همهٔ مشتری‌ها را نگه دار و بعد `COUNT(orders.id)` را با `GROUP BY` بفشار — شمارش ستونِ سمت چپِ join، نه ستون‌های دیگر.',
        en: 'Keep every customer with a `LEFT JOIN`, then collapse with `COUNT(orders.id)` and `GROUP BY` — count the right-side join column.',
        de: 'Halte alle Kunden mit `LEFT JOIN` und fasse dann mit `COUNT(orders.id)` und `GROUP BY` zusammen — zähle die Spalte der rechten Join-Seite.',
      },
      solution: `SELECT customers.name, COUNT(orders.id) AS orders_n
FROM customers
LEFT JOIN orders ON orders.customer_id = customers.id
GROUP BY customers.id, customers.name
ORDER BY customers.name;`,
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name', 'orders_n'],
        rows: [
          ['Ada Lovelace', 3],
          ['Alan Turing', 2],
          ['Barbara Liskov', 1],
          ['Edsger Dijkstra', 2],
          ['Grace Hopper', 2],
        ],
        orderMatters: true,
        requires: ['select', 'join'],
      },
    },
    {
      id: 'customer-product-paths',
      name: { fa: 'دو جوین پشت هم', en: 'Two joins in a row', de: 'Zwei Joiner hintereinander' },
      task: {
        fa: 'نام مشتری و نام کالای هر سفارش را برگردان: `customers` ← `orders` ← `products`، به‌ترتیب نام مشتری و شناسهٔ سفارش.',
        en: 'Return the customer name and product name for every order: `customers` ← `orders` ← `products`, ordered by customer name and order id.',
        de: 'Gib Kundenname und Produktname pro Bestellung zurück: `customers` ← `orders` ← `products`, sortiert nach Kundenname und Bestell-ID.',
      },
      hint: {
        fa: 'دو `LEFT JOIN` پشت هم بنویس — هر جوین یک رابطهٔ کلید خارجی دارد. ترتیب ستون‌های `ORDER BY` را دقیق رعایت کن.',
        en: 'Write two `LEFT JOIN`s in a row — each join is one foreign-key relation. Follow the `ORDER BY` column order exactly.',
        de: 'Schreibe zwei `LEFT JOIN`s hintereinander — jeder Join ist eine Fremdschlüssel-Beziehung. Halte die Sortierreihenfolge von `ORDER BY` genau ein.',
      },
      solution: `SELECT customers.name, products.name
FROM customers
LEFT JOIN orders ON orders.customer_id = customers.id
LEFT JOIN products ON orders.product_id = products.id
ORDER BY customers.name, orders.id;`,
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name', 'name'],
        rows: [
          ['Ada Lovelace', 'Keyboard'],
          ['Ada Lovelace', 'SQL Handbook'],
          ['Ada Lovelace', 'Monitor'],
          ['Alan Turing', 'Monitor'],
          ['Alan Turing', 'Query Tuning'],
          ['Barbara Liskov', 'SQL Handbook'],
          ['Edsger Dijkstra', 'Keyboard'],
          ['Edsger Dijkstra', 'Mouse'],
          ['Grace Hopper', 'Mouse'],
          ['Grace Hopper', 'Query Tuning'],
        ],
        orderMatters: true,
        requires: ['select', 'join'],
      },
    },
  ],
  startDialog: [
    {
      type: 'modal',
      diagram: 'left-join',
      markdowns: {
        fa: [
          '## مفهوم بنیادین LEFT JOIN',
          'در `INNER JOIN` مشتریانی که خریدی ثبت نکرده‌اند کلاً از خروجی حذف می‌شوند.',
          'در `LEFT JOIN` جدول سمت چپ (جدول پس از `FROM`) حفظ می‌شود و تمام ردیف‌های آن حتی بدون سفارش در گزارش ظاهر می‌گردند.',
          '- اگر مشتری سفارشی نداشته باشد، ستون‌های مربوط به سفارش با `NULL` پر می‌شوند.',
        ],
        en: [
          '## Core Concept of LEFT JOIN',
          'While `INNER JOIN` drops customers who never placed an order, `LEFT JOIN` guarantees that **every row from the left table is preserved**.',
          '- When the right table has no matching record, right columns are populated with `NULL`.',
          '> 💡 **Where do conditions go — `ON` or `WHERE`?** If *every* left row must stay, put conditions on the *right* table in `ON` (so they only affect the pairing, not the preservation). But there are two important exceptions: (1) the **anti-join** pattern — `WHERE o.id IS NULL` is the way to *find* left rows that have no match, and it must stay in `WHERE`; and (2) `ON` and `WHERE` answer different questions: `ON` decides *which right rows pair with a left row*, `WHERE` decides *which final rows remain*. (Conditions on the left table, by contrast, filter nothing when placed in `ON` — they should go in `WHERE`.)',
        ],
        de: [
          '## Grundkonzept des LEFT JOIN',
          'Während `INNER JOIN` Kunden ohne Bestellungen verwirft, stellt `LEFT JOIN` sicher, dass **jede Zeile der linken Tabelle erhalten bleibt**.',
          '- Wenn in der rechten Tabelle kein passender Eintrag existiert, werden die rechten Spalten mit `NULL` aufgefüllt.',
          '> 💡 **Wo hin mit Bedingungen — `ON` oder `WHERE`?** Wenn *jede* linke Zeile bleiben soll, gehören Bedingungen auf die *rechte* Tabelle in `ON` (sie betreffen nur das Pairing, nicht die Erhaltung). Zwei wichtige Ausnahmen: (1) das **Anti-Join**-Muster — `WHERE o.id IS NULL` ist der Weg, linke Zeilen *ohne* Treffer zu finden, und muss in `WHERE` bleiben; und (2) `ON` und `WHERE` beantworten unterschiedliche Fragen: `ON` bestimmt, *welche rechten Zeilen* zu einer linken gepaart werden, `WHERE` bestimmt, *welche Endzeilen* übrig bleiben. (Bedingungen auf der linken Tabelle filtern in `ON` nichts — die gehören in `WHERE`.)',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## دام بزرگ فیلتر در WHERE',
          '> ⚠️ **هشدار:** اگر در اتصال چپ شرط جدول سمت راست را در `WHERE` بگذارید، ردیف‌های `NULL` فیلتر می‌شوند و اتصال شما عملاً به `INNER JOIN` تبدیل می‌شود! شرط‌های جدول راست را همیشه در عبارت `ON` بنویسید.',
          '> کرانش شماره ساینس: اگر *همه* ردیف‌های سمت چپ باید بماندن، شرط‌های جدول *راست* را در `ON` بنویسید (تا فقط روی جفت‌شدن اثر بگذارند، نه روی نگه‌داشتن). اما دو استثنا: (1) الگوی **Anti-Join** — `WHERE o.id IS NULL` راه‌ی پیدا کردن ردیف‌های چپ *بدن* جفت است و باید در `WHERE` بماند; (2) `ON` و `WHERE` به سوال‌های مختلف پاسخ می‌دهند: `ON` تعیین می‌کند *کدام ردیف‌های راست* با یک ردیف چپ جفت شوند، `WHERE` تعیین می‌کند *کدام ردیف‌های نهایی* باقی بماند. (شرط‌های جدول چپ، در عوض، اگر در `ON` نوشته شوند هیچ فیلتری نمی‌کنند — باید در `WHERE` باشند.)',
        ],
        en: [
          '## The WHERE Clause Trap in LEFT JOIN',
          '> ⚠️ **Warning:** Filtering right-table columns in the `WHERE` clause strips out `NULL` rows and silently degrades your `LEFT JOIN` into an `INNER JOIN`! Place right-side criteria inside `ON`.',
        ],
        de: [
          '## Die WHERE-Klausel-Falle bei LEFT JOIN',
          '> ⚠️ **Warnung:** Filtert man Spalten der rechten Tabelle in `WHERE`, werden `NULL`-Zeilen herausgefiltert und der `LEFT JOIN` wird unbemerkt zum `INNER JOIN`! Bedingungen für die rechte Tabelle gehören in `ON`.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'فهرستی از همه مشتریان (`customers`) با شناسه سفارش‌های آن‌ها (`orders.id`) تهیه کنید تا مشتریان بدون سفارش نیز حفظ شوند.',
        ],
        en: [
          '## Challenge Objective',
          'List all customers with their order ids so that customers without orders still appear in the output.',
        ],
        de: [
          '## Ziel der Übung',
          'Listen Sie alle Kunden mit ihren Bestell-IDs auf, sodass auch Kunden ohne Bestellungen im Ergebnis erscheinen.',
        ],
      },
    },
  ],
};

/**
 * Fan-out awareness: JOIN + GROUP BY over orders. The dialog makes the
 * learner count rows per customer *before* summing, so row multiplication
 * from joins becomes a visible, predicted quantity instead of a surprise.
 */
export const fanoutJoin: Level = {
  id: 'joins-fanout',
  name: {
    fa: 'فرو ریختن با JOIN: مجموع سفارش‌ها به‌ازای مشتری',
    en: 'Aggregate after JOIN: total units per customer',
    de: 'Aggregation nach JOIN: Stückzahl pro Kunde',
  },
  hint: {
    fa: 'اول بشمارید هر مشتری چند سفارش دارد (همان تعداد ردیف پس از join)، بعد `SUM(orders.quantity)` را با `GROUP BY` بفشارید.',
    en: 'First count each customer\u2019s orders (that is the post-join row count), then collapse with `SUM(orders.quantity)` and `GROUP BY`.',
    de: 'Zähle zuerst die Bestellungen pro Kunde (das ist die Zeilenzahl nach dem Join), dann mit `SUM(orders.quantity)` und `GROUP BY` zusammenfassen.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: `SELECT customers.name, SUM(orders.quantity) AS total_qty
FROM customers
JOIN orders ON orders.customer_id = customers.id
GROUP BY customers.name;`,
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['name', 'total_qty'],
    rows: [
      ['Ada Lovelace', 4],
      ['Alan Turing', 3],
      ['Grace Hopper', 4],
      ['Edsger Dijkstra', 3],
      ['Barbara Liskov', 1],
    ],
    orderMatters: false,
    requires: ['select', 'join'],
  },
  challenges: [
    {
      id: 'units-per-product',
      name: { fa: 'مجموع فروش هر کالا', en: 'Units sold per product', de: 'Stückzahl pro Produkt' },
      task: {
        fa: 'نام هر کالا و مجموع `quantity` سفارش‌هایش را برگردان، به‌ترتیب نزولی مجموع و در تساوی نام کالا.',
        en: 'Return each product name and its total `quantity` ordered, by total descending and — on ties — by product name.',
        de: 'Gib jeden Produktnamen und die summierte `quantity` zurück, absteigend nach Summe und bei Gleichstand nach Produktname.',
      },
      hint: {
        fa: 'این بار جهت جوین برعکس مرحله است: از `products` شروع کن و به `orders` وصل شو. `GROUP BY products.id, products.name` fan-out را امن نگه می‌دارد.',
        en: 'This time the join direction is reversed from the main goal: start from `products` and link to `orders`. `GROUP BY products.id, products.name` keeps the fan-out safe.',
        de: 'Diesmal ist die Join-Richtung umgekehrt: starte von `products` und verlinke zu `orders`. `GROUP BY products.id, products.name` hält den Fan-out sicher.',
      },
      solution: `SELECT products.name, SUM(orders.quantity) AS total_qty
FROM products
JOIN orders ON orders.product_id = products.id
GROUP BY products.id, products.name
ORDER BY total_qty DESC, products.name;`,
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name', 'total_qty'],
        rows: [
          ['Mouse', 4],
          ['Keyboard', 3],
          ['Query Tuning', 3],
          ['SQL Handbook', 3],
          ['Monitor', 2],
        ],
        orderMatters: true,
        requires: ['select', 'join'],
      },
    },
    {
      id: 'order-count-and-units',
      name: { fa: 'شمارش و مجموع با هم', en: 'Count and sum together', de: 'Zählung und Summe zusammen' },
      task: {
        fa: 'برای هر مشتری: نام، تعداد سفارش‌ها (`order_count`) و مجموع تعداد اقلام (`total_qty`) — به‌ترتیب نام مشتری.',
        en: 'For every customer: name, order count (`order_count`) and total units (`total_qty`) — ordered by customer name.',
        de: 'Pro Kunde: Name, Anzahl Bestellungen (`order_count`) und Summe der Stückzahl (`total_qty`) — sortiert nach Kundenname.',
      },
      hint: {
        fa: 'دو تجمیع مستقل در یک کوئری: `COUNT(*)` و `SUM(orders.quantity)`. یک `GROUP BY` هر دو را با هم حساب می‌کند.',
        en: 'Two independent aggregates in one query: `COUNT(*)` and `SUM(orders.quantity)`. One `GROUP BY` computes both together.',
        de: 'Zwei unabhängige Aggregate in einer Abfrage: `COUNT(*)` und `SUM(orders.quantity)`. Ein `GROUP BY` berechnet beide gemeinsam.',
      },
      solution: `SELECT customers.name,
       COUNT(*) AS order_count,
       SUM(orders.quantity) AS total_qty
FROM customers
JOIN orders ON orders.customer_id = customers.id
GROUP BY customers.id, customers.name
ORDER BY customers.name;`,
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name', 'order_count', 'total_qty'],
        rows: [
          ['Ada Lovelace', 3, 4],
          ['Alan Turing', 2, 3],
          ['Barbara Liskov', 1, 1],
          ['Edsger Dijkstra', 2, 3],
          ['Grace Hopper', 2, 4],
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
          '## fan-out: join چند ردیف می‌سازد؟',
          `وقتی \`customers\` را به \`orders\` جوین می‌کنید، هر مشتری به‌ازای **هر سفارشش** یک ردیف می‌گیرد: Ada سه ردیف، Alan دو ردیف و الی‌آخر. به این تکثیر «fan-out» می‌گویند.`,
          '> 💡 **قبل از هر SUM بعد از join بشمارید:** «هر ردیف اصلی چند ردیف می‌سازد؟» اگر join شما دو رابطهٔ مستقل یک‌به‌چند را هم‌زمان داشته باشد، این عدد ضرب می‌شود و SUM ورَم می‌شود — در sequence «عیب‌یابی» یک نمونهٔ خرابش را تعمیر خواهید کرد.',
          'این join اینجا امن است چون هر سفارش دقیقاً به **یک** مشتری وصل می‌شود؛ پس GROUP BY همان fan-out را برمی‌گرداند.',
        ],
        en: [
          '## Fan-out: how many rows does a join make?',
          'Joining `customers` to `orders` gives each customer one row **per order**: Ada three rows, Alan two, and so on. This multiplication is called fan-out.',
          '> 💡 **Count before every SUM-after-join:** "how many rows does each source row become?" If your join links two independent one-to-many relations at once, those numbers multiply and SUM inflates — the debugging sequence has a broken example to repair.',
          'This join is safe because every order matches exactly **one** customer, so GROUP BY folds the fan-out back correctly.',
        ],
        de: [
          '## Fan-out: wie viele Zeilen erzeugt ein Join?',
          'Verlinkt `customers` mit `orders`, erhält jeder Kunde eine Zeile **pro Bestellung**: Ada drei, Alan zwei, usw. Diese Vervielfachung heißt Fan-out.',
          '> 💡 **Zähle vor jedem SUM nach dem Join:** „Wie viele Zeilen wird aus jeder Ausgangszeile?“ Verlinkt ein Join zwei unabhängige Eins-viele-Beziehungen gleichzeitig, multiplizieren sich die Zahlen und SUM bläht sich auf — im Debugging-Sequence gibt es ein kaputtes Beispiel zu reparieren.',
          'Dieser Join ist sicher, weil jede Bestellung genau **einem** Kunden zugeordnet ist; GROUP BY faltet den Fan-out korrekt zurück.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'مجموع تعداد (`quantity`) سفارش‌های هر مشتری را با یک join و GROUP BY برگردانید.'],
        en: ['## Challenge Objective', 'Return the total `quantity` ordered per customer with one join and a GROUP BY.'],
        de: ['## Ziel der Übung', 'Gib die summierte `quantity` pro Kunde mit einem Join und GROUP BY zurück.'],
      },
    },
  ],
};

/**
 * Anti-join: the LEFT JOIN + IS NULL pattern for "rows with no match".
 * The seed adds a sixth customer (Margaret Hamilton) who never ordered, so
 * the anti-join has a real answer instead of an empty result.
 */
const antijoinSeed = `
${shopSeed}
INSERT INTO customers (id, name, city, signup_year) VALUES
  (6, 'Margaret Hamilton', NULL, 2023);
`;

export const antiJoin: Level = {
  id: 'joins-antijoin',
  name: {
    fa: 'پاد-اتصال: مشتریانی که هرگز سفارش نداده‌اند',
    en: 'Anti-join: customers who never ordered',
    de: 'Anti-Join: Kunden, die nie bestellt haben',
  },
  hint: {
    fa: 'با `LEFT JOIN` همه مشتریان را نگه دار، بعد ردیف‌هایی را بردار که ستون کلید سمت راست `NULL` است: `WHERE orders.id IS NULL`. معادل دیگرش `NOT EXISTS` است.',
    en: 'Keep every customer with a `LEFT JOIN`, then drop rows whose right-side key is `NULL`: `WHERE orders.id IS NULL`. The equivalent pattern is `NOT EXISTS`.',
    de: 'Halte alle Kunden mit `LEFT JOIN`, dann entferne Zeilen, deren rechtes Schlüsselfeld `NULL` ist: `WHERE orders.id IS NULL`. Das äquivalente Muster ist `NOT EXISTS`.',
  },
  schema: shopSchema,
  seed: antijoinSeed,
  solution: `SELECT customers.name
FROM customers
LEFT JOIN orders ON orders.customer_id = customers.id
WHERE orders.id IS NULL;`,
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['name'],
    rows: [['Margaret Hamilton']],
    orderMatters: false,
    requires: ['select', 'join'],
  },
  challenges: [
    {
      id: 'not-exists-version',
      name: { fa: 'همان پرسش با NOT EXISTS', en: 'Same question with NOT EXISTS', de: 'Dieselbe Frage mit NOT EXISTS' },
      task: {
        fa: 'همان مأموریت مرحله را این‌بار با `NOT EXISTS` (زیرکوئری، بدون JOIN) پاسخ بده.',
        en: 'Answer this level\u2019s mission again, this time with `NOT EXISTS` (a subquery, no JOIN).',
        de: 'Beantworte die Aufgabe dieses Levels diesmal mit `NOT EXISTS` (eine Unterabfrage, ohne JOIN).',
      },
      hint: {
        fa: 'الگو: `WHERE NOT EXISTS (SELECT 1 FROM orders WHERE orders.customer_id = customers.id)`. زیرکوئری برای هر مشتری ارزیابی می‌شود: اگر هیچ سفارشی نبود، شرط درست است.',
        en: 'Pattern: `WHERE NOT EXISTS (SELECT 1 FROM orders WHERE orders.customer_id = customers.id)`. The subquery runs per customer: if no order exists, the condition is true.',
        de: 'Muster: `WHERE NOT EXISTS (SELECT 1 FROM orders WHERE orders.customer_id = customers.id)`. Die Unterabfrage läuft pro Kunde: existiert keine Bestellung, ist die Bedingung wahr.',
      },
      solution: `SELECT customers.name
FROM customers
WHERE NOT EXISTS (
  SELECT 1 FROM orders WHERE orders.customer_id = customers.id
);`,
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name'],
        rows: [['Margaret Hamilton']],
        orderMatters: false,
        requires: ['select'],
      },
    },
  ],
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## پرسش معکوس: چه کسهایی جفت نداشتند؟',
          'INNER JOIN فقط «جفت‌های موجود» را نشان می‌دهد. اما پرسش‌های واقعی اغلب معکوس‌اند: «کدام مشتری **هرگز** چیزی نخریده؟» به این الگو **anti-join** (پاد-اتصال) می‌گویند.',
          '> 💡 **دو روش معادل:** (۱) `LEFT JOIN` + `WHERE <ستون کلید سمت راست> IS NULL` — ردیف‌های بی‌جفت، ستون‌های راست را NULL می‌بینند؛ (۲) `NOT EXISTS (subquery)`. نسخهٔ LEFT JOIN را اینجا خودتان بنویسید.',
        ],
        en: [
          '## The inverse question: who had no match?',
          'INNER JOIN only shows pairs that exist. But real questions are often inverted: "which customer **never** bought anything?" This pattern is called an **anti-join**.',
          '> 💡 **Two equivalent recipes:** (1) `LEFT JOIN` + `WHERE <right-side key column> IS NULL` — unmatched rows see NULL on the right; (2) `NOT EXISTS (subquery)`. Write the LEFT JOIN version yourself here.',
        ],
        de: [
          '## Die umgekehrte Frage: wer hatte keinen Treffer?',
          'INNER JOIN zeigt nur existente Paare. Aber echte Fragen sind oft umgekehrt: „Welcher Kunde hat **nie** gekauft?“ Dieses Muster heißt **Anti-Join**.',
          '> 💡 **Zwei äquivalente Rezepte:** (1) `LEFT JOIN` + `WHERE <rechtes Schlüsselfeld> IS NULL` — Zeilen ohne Treffer sehen rechts NULL; (2) `NOT EXISTS (Unterabfrage)`. Schreibe hier selbst die LEFT-JOIN-Version.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'نام مشتریانی را برگردانید که تاکنون **هیچ سفارشی** ثبت نکرده‌اند.'],
        en: ['## Challenge Objective', 'Return the names of customers who have placed **no orders at all**.'],
        de: ['## Ziel der Übung', 'Gib die Namen der Kunden zurück, die **überhaupt keine Bestellung** aufgegeben haben.'],
      },
    },
  ],
};

/**
 * Cardinality and junction tables: the orders table is the physical
 * resolution of the customers ↔ products many-to-many relation.
 */
export const cardinalityJunction: Level = {
  id: 'joins-cardinality',
  name: {
    fa: 'کاردینالیتی و جدول واسط (N:M)',
    en: 'Cardinality & junction tables (N:M)',
    de: 'Kardinalität & Verknüpfungstabellen (N:M)',
  },
  hint: {
    fa: 'هر سفارش یک «رابطه» بین یک مشتری و یک کالاست؛ جدول `orders` همان جدول واسط (junction) است. آن را به هر دو طرف جوین کنید.',
    en: 'Each order is one "relationship" between a customer and a product; `orders` is the junction table. Join it to both sides.',
    de: 'Jede Bestellung ist eine „Beziehung“ zwischen einem Kunden und einem Produkt; `orders` ist die Verknüpfungstabelle. Verlinke sie mit beiden Seiten.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: `SELECT customers.name AS customer, products.name AS product
FROM orders
JOIN customers ON customers.id = orders.customer_id
JOIN products ON products.id = orders.product_id;`,
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['customer', 'product'],
    rows: [
      ['Ada Lovelace', 'Keyboard'],
      ['Ada Lovelace', 'SQL Handbook'],
      ['Ada Lovelace', 'Monitor'],
      ['Alan Turing', 'Monitor'],
      ['Alan Turing', 'Query Tuning'],
      ['Grace Hopper', 'Mouse'],
      ['Grace Hopper', 'Query Tuning'],
      ['Edsger Dijkstra', 'Keyboard'],
      ['Edsger Dijkstra', 'Mouse'],
      ['Barbara Liskov', 'SQL Handbook'],
    ],
    orderMatters: false,
    requires: ['select', 'join'],
  },
  challenges: [
    {
      id: 'distinct-products-per-customer',
      name: { fa: 'کالاهای متمایز هر مشتری', en: 'Distinct products per customer', de: 'Verschiedene Produkte pro Kunde' },
      task: {
        fa: 'برای هر مشتری، تعداد کالای **متمایز** خریداری‌شده را برگردان (`distinct_products`)، به‌ترتیب نام مشتری.',
        en: 'For every customer, return the number of **distinct** products they bought (`distinct_products`), ordered by customer name.',
        de: 'Gib pro Kunde die Anzahl der **verschiedenen** gekauften Produkte zurück (`distinct_products`), sortiert nach Kundenname.',
      },
      hint: {
        fa: 'تفاوت با شمارش ساده اینجاست: `COUNT(DISTINCT orders.product_id)` — کالای تکراریِ یک مشتری فقط یک‌بار شمرده می‌شود.',
        en: 'The difference from a plain count: `COUNT(DISTINCT orders.product_id)` — a customer\u2019s repeated product counts only once.',
        de: 'Der Unterschied zur einfachen Zählung: `COUNT(DISTINCT orders.product_id)` — ein wiederholt gekauftes Produkt zählt nur einmal.',
      },
      solution: `SELECT customers.name, COUNT(DISTINCT orders.product_id) AS distinct_products
FROM customers
JOIN orders ON orders.customer_id = customers.id
GROUP BY customers.id, customers.name
ORDER BY customers.name;`,
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name', 'distinct_products'],
        rows: [
          ['Ada Lovelace', 3],
          ['Alan Turing', 2],
          ['Barbara Liskov', 1],
          ['Edsger Dijkstra', 2],
          ['Grace Hopper', 2],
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
          '## سه نوع کاردینالیتی',
          '- **یک‌به‌یک (۱:۱):** هر ردیف A حداکثر یک ردیف B (مثلاً کاربر ↔ پروفایل).',
          '- **یک‌به‌چند (۱:N):** هر مشتری چند سفارش دارد، اما هر سفارش فقط یک مشتری — همان رابطهٔ `customers`→`orders`.',
          '- **چندبه‌چند (N:M):** یک مشتری many کالاها میخرد و هر کالا many مشتری دارد. پایگاه دادهٔ رابطه‌ای این را **مستقیم ذخیره نمی‌کند**.',
        ],
        en: [
          '## The three cardinalities',
          '- **One-to-one (۱:۱):** each row of A matches at most one row of B (user ↔ profile).',
          '- **One-to-many (۱:N):** a customer has many orders, but each order has exactly one customer — the `customers`→`orders` relation.',
          '- **Many-to-many (N:M):** a customer buys many products and each product has many customers. Relational databases do **not** store this directly.',
        ],
        de: [
          '## Die drei Kardinalitäten',
          '- **Eins-zu-eins (۱:۱):** jede Zeile von A passt höchstens zu einer von B (Benutzer ↔ Profil).',
          '- **Eins-zu-viele (۱:N):** ein Kunde hat viele Bestellungen, jede Bestellung gehört aber zu genau einem Kunden — die Beziehung `customers`→`orders`.',
          '- **Viele-zu-viele (N:M):** ein Kunde kauft viele Produkte, jedes Produkt hat viele Kunden. Relationale Datenbanken speichern das **nicht direkt**.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## جدول واسط N:M را حل می‌کند',
          'راه‌حل کلاسیک: یک جدول میانی (junction/bridge) که دو کلید خارجی را با هم جفت می‌کند — اینجا `orders` با `customer_id` و `product_id`. هر ردیفِ آن یعنی «این مشتری، این کالا را خریده است».',
          '> 💡 با خواندن جدول واسط و جوین آن به دو طرف، **همهٔ جفت‌های ممکنِ رابطهٔ N:M** بازمی‌گردند — همان چیزی که این مرحله از شما می‌خواهد.',
        ],
        en: [
          '## The junction table resolves N:M',
          'The classic fix: a middle table pairing two foreign keys — here `orders` with `customer_id` and `product_id`. Each of its rows means "this customer bought this product".',
          '> 💡 Reading the junction table joined to both sides returns **every possible pair of the N:M relation** — exactly what this level asks for.',
        ],
        de: [
          '## Die Verknüpfungstabelle löst N:M',
          'Die klassische Lösung: eine Mitteltabelle, die zwei Fremdschlüssel paart — hier `orders` mit `customer_id` und `product_id`. Jede Zeile bedeutet „Dieser Kunde kaufte dieses Produkt“.',
          '> 💡 Liest man die Verknüpfungstabelle, die mit beiden Seiten verbunden ist, erhält man **jedes mögliche Paar der N:M-Beziehung** — genau das fragt dieses Level ab.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'همهٔ جفت‌های «مشتری–کالا» که حداقل یک سفارش داشته‌اند را برگردانید (ستون‌ها را با AS به `customer` و `product` نام‌گذاری کنید).'],
        en: ['## Challenge Objective', 'Return every "customer–product" pair that has at least one order (name the columns `customer` and `product` with AS).'],
        de: ['## Ziel der Übung', 'Gib jedes „Kunde–Produkt“-Paar zurück, das mindestens eine Bestellung hat (benenne die Spalten mit AS in `customer` und `product`).'],
      },
    },
  ],
};

export const joinsLevels: Level[] = [keysPkFk, innerJoin, leftJoin, fanoutJoin, antiJoin, cardinalityJunction];
