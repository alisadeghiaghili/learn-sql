/**
 * Data modeling & normalization — from "a table that works" to a schema
 * that scales: spotting the anomalies of a denormalized table, decomposing
 * it into 3NF, and migrating real data across the split.
 */
import type { Level } from './types';

const legacySchema = `
CREATE TABLE legacy_orders (
  id INTEGER PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_city TEXT,
  product_name TEXT NOT NULL,
  product_price REAL NOT NULL,
  quantity INTEGER NOT NULL
);

INSERT INTO legacy_orders (id, customer_name, customer_city, product_name, product_price, quantity) VALUES
  (1, 'Ada Lovelace', 'London', 'Keyboard', 89.5, 1),
  (2, 'Ada Lovelace', 'London', 'Mouse', 24.0, 2),
  (3, 'Alan Turing', 'Manchester', 'Keyboard', 89.5, 1),
  (4, 'Grace Hopper', 'New York', 'SQL Handbook', 39.9, 1),
  (5, 'Ada Lovelace', 'London', 'Keyboard', 89.5, 3);
`;

const normalizedSchema = `
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  price REAL NOT NULL
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL
);
`;

/**
 * M1 — decompose a denormalized table into 3NF (schema goal). The learner
 * must spot the repeated facts (city per customer, price per product) and
 * give each its own table with a key.
 */
export const modAnomaly: Level = {
  id: 'mod-anomaly',
  name: {
    fa: 'نرمال‌سازی: شکستن جدول تک‌به‌همه',
    en: 'Normalization: splitting the one-table-fits-all design',
    de: 'Normalisierung: die One-Table-fits-all-Design aufteilen',
  },
  hint: {
    fa: 'سه جدول بسازید: `customers(id, name, city)`، `products(id, name, price)` و `orders(id, customer_id, product_id, quantity)` — هر واقعیت فقط در **یک** جا زندگی کند و بقیه با FK ارجاع بدهند.',
    en: 'Create three tables: `customers(id, name, city)`, `products(id, name, price)` and `orders(id, customer_id, product_id, quantity)` — every fact lives in exactly **one** place and the rest reference it by FK.',
    de: 'Erstellen Sie drei Tabellen: `customers(id, name, city)`, `products(id, name, price)` und `orders(id, customer_id, product_id, quantity)` — jede Fact lebt an genau **einem** Ort, der Rest verweist per FK darauf.',
  },
  schema: legacySchema,
  seed: '',
  solution: `CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  price REAL NOT NULL
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL
);`,
  golfPar: 3,
  difficulty: 4,
  goal: {
    type: 'schema',
    tables: ['customers', 'products', 'orders'],
    columns: {
      customers: ['id', 'name', 'city'],
      products: ['id', 'name', 'price'],
      orders: ['id', 'customer_id', 'product_id', 'quantity'],
    },
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## جدولی که همه‌چیز را می‌داند — و همه‌چیز را خراب می‌کند',
          '`legacy_orders` هر سه واقعیت را قاطی کرده: **مشتری کجاست**، **محصول چند است**، و **چه کسی چه چیزی چند تا خریده**. این طرح "تک‌جدولی" در شروع سریع است، ولی سه آنومی کلاسیک را با خود می‌آورد:',
          '- **آنومی به‌روزرسانی:** Ada شهرش را عوض کند باید city را در **همه** ردیف‌هایش UPDATE کنید — یک ردیف جاافتاده یعنی دادهٔ ناسازگار.',
          '- **آنومی درج:** برای ثبت اولین سفارش Grace باید شهرش و قیمت محصولش را هم از خودتان بسازید — اگر محصول را نمی‌شناختید، قفل می‌شوید.',
          '- **آنومی حذف:** Grace تنها سفارشش را حذف کند، شهر New York هم برای همیشه از DB پاک می‌شود — اطلاعاتی که ربطی به آن سفارش نداشت.',
        ],
        en: [
          '## The table that knows everything — and breaks everything',
          '`legacy_orders` mixes three facts: **where the customer is**, **what the product costs**, and **who bought what, how many**. This "one-table" design is fast to start, but brings the three classic anomalies:',
          '- **Update anomaly:** if Ada moves city, you must UPDATE the city in **every** one of her rows — one forgotten row means inconsistent data.',
          '- **Insert anomaly:** to record Grace\u2019s first order you must also state her city and her product\u2019s price out of thin air — if you did not know the product yet, you are stuck.',
          '- **Delete anomaly:** when Grace deletes her only order, New York disappears from the DB forever — information that had nothing to do with that order.',
        ],
        de: [
          '## Die Tabelle, die alles weiß — und alles kaputt macht',
          '`legacy_orders` vermischt drei Fakten: **wo der Kunde ist**, **was das Produkt kostet** und **wer was wie viele gekauft hat**. Dieses „One-Table"-Design ist schnell gestartet, bringt aber die drei klassischen Anomalien:',
          '- **Update-Anomalie:** Wenn Ada den Stadtwechsel macht, müssen Sie city in **allen** ihren Zeilen updaten — eine vergessene Zeile heißt inkonsistente Daten.',
          '- **Insert-Anomalie:** Für Grace\u2019s erste Bestellung müssen Sie city und Produktpreis aus dem Nichts angeben — kannten Sie das Produkt noch nicht, sind Sie blockiert.',
          '- **Delete-Anomalie:** Löscht Grace ihre einzige Bestellung, verschwindet New York für immer aus der DB — Information, die nichts mit dieser Bestellung zu tun hatte.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## قاعدهٔ نرمال‌سازی: هر واقعیت، یک خانه',
          'ایدهٔ مرکزی **نرمال‌سازی**: هر «واقعیت» باید در دقیقاً یک جا زندگی کند. در `legacy_orders` سه واقعیت مستقل هست:',
          '1. مشتری → نام + شهر (یک بار به ازای هر مشتری).',
          '2. محصول → نام + قیمت (یک بار به ازای هر محصول).',
          '3. سفارش → چه کسی، چه چیزی، چند تا (این تنها چیزی است که واقعاً «رخداد» است).',
          'جدول `orders` تبدیل می‌شود به **رویداد خالص**: دو FK + quantity. این همان شکست به سطح سوم نرمال‌سازی (3NF) است: هیچ ستونی غیرکلید به ستون‌های غیرکلیدِ *دیگر* وابسته نباشد (price به product وابسته است، نه به سفارش).',
        ],
        en: [
          '## The normalization rule: every fact, one home',
          'The core idea of **normalization**: every "fact" lives in exactly one place. `legacy_orders` holds three independent facts:',
          '1. Customer → name + city (once per customer).',
          '2. Product → name + price (once per product).',
          '3. Order → who, what, how many (the only real "event").',
          '`orders` becomes a **pure event table**: two FKs + quantity. This is the split to third normal form (3NF): no non-key column may depend on another *non-key* column (price depends on the product, not on the order).',
        ],
        de: [
          '## die Normalisierungsregel: jeder Fakt, ein Zuhause',
          'Die Kernidee der **Normalisierung**: Jeder „Fakt" lebt an genau einem Ort. `legacy_orders` enthält drei unabhängige Fakten:',
          '1. Kunde → Name + Stadt (einmal pro Kunde).',
          '2. Produkt → Name + Preis (einmal pro Produkt).',
          '3. Bestellung → wer, was, wie viele (das einzige echte „Ereignis").',
          '`orders` wird zur **reinen Ereignistabelle**: zwei FKs + quantity. Das ist die Aufteilung in die dritte Normalform (3NF): Keine Nicht-Schlüsselspalte darf von einer anderen *Nicht-Schlüssel*spalte abhängen (Preis hängt vom Produkt ab, nicht von der Bestellung).',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'سه جدول نرمال‌شده بسازید: `customers(id, name, city)`، `products(id, name, price)` و `orders(id, customer_id, product_id, quantity)` با FKهای مناسب به customers و products. جدول `legacy_orders` را می‌توانید دست‌نخورده بگذارید یا بعداً DROP کنید — مرحله فقط ساختار جدید را می‌سنجد؛ منتقل کردن داده کار مرحلهٔ بعدی است.',
        ],
        en: ['## Challenge Objective', 'Create the three normalized tables: `customers(id, name, city)`, `products(id, name, price)` and `orders(id, customer_id, product_id, quantity)` with proper FKs to customers and products. You may leave `legacy_orders` untouched or DROP it later — this level only checks the new structure; moving the data is the next level\u2019s job.'],
        de: ['## Ziel der Übung', 'Erstellen Sie die drei normalisierten Tabellen: `customers(id, name, city)`, `products(id, name, price)` und `orders(id, customer_id, product_id, quantity)` mit passenden FKs zu customers und products. `legacy_orders` dürfen Sie unberührt lassen oder später DROPpen — dieser Level prüft nur die neue Struktur; die Datenübertragung ist Aufgabe des nächsten Levels.'],
      },
    },
  ],
};

/**
 * M2 — migrate the legacy rows into the normalized schema (table goal on
 * orders). Teaches INSERT ... SELECT with lookup subqueries: mapping text
 * keys to surrogate ids without retyping data.
 */
export const modMigrate: Level = {
  id: 'mod-migrate',
  name: {
    fa: 'مهاجرت داده: از جدول قدیمی به schema نرمال',
    en: 'Data migration: from the legacy table to the normalized schema',
    de: 'Datenmigration: von der Legacy-Tabelle zum normalisierten Schema',
  },
  hint: {
    fa: 'اول مشتریان و محصولات یکتا را با `INSERT INTO ... VALUES` یا `SELECT DISTINCT` درج کنید؛ بعد با `INSERT INTO orders ... SELECT` از `legacy_orders` ردیف‌ بسازید که customer_id و product_id را با زیرکوئریِ جست‌وجو روی نام از جدول‌های جدید بگیرید.',
    en: 'First insert the distinct customers and products (via `INSERT INTO ... VALUES` or `SELECT DISTINCT`); then build the order rows with `INSERT INTO orders ... SELECT` from `legacy_orders`, resolving customer_id and product_id with lookup subqueries on name against the new tables.',
    de: 'Fügen Sie zuerst die eindeutigen Kunden und Produkte ein (per `INSERT INTO ... VALUES` oder `SELECT DISTINCT`); erzeugen Sie dann die Bestellzeilen mit `INSERT INTO orders ... SELECT` aus `legacy_orders` und lösen Sie customer_id und product_id per Lookup-Subquery auf Name gegen die neuen Tabellen auf.',
  },
  schema: legacySchema + '\n' + normalizedSchema,
  seed: '',
  solution: `INSERT INTO customers (id, name, city) VALUES
  (1, 'Ada Lovelace', 'London'),
  (2, 'Alan Turing', 'Manchester'),
  (3, 'Grace Hopper', 'New York');

INSERT INTO products (id, name, price) VALUES
  (1, 'Keyboard', 89.5),
  (2, 'Mouse', 24.0),
  (3, 'SQL Handbook', 39.9);

INSERT INTO orders (id, customer_id, product_id, quantity)
SELECT id,
       (SELECT id FROM customers WHERE name = customer_name),
       (SELECT id FROM products WHERE name = product_name),
       quantity
FROM legacy_orders;

SELECT id, customer_id, product_id, quantity FROM orders ORDER BY id;`,
  golfPar: 4,
  difficulty: 4,
  goal: {
    type: 'table',
    table: 'orders',
    columns: ['id', 'customer_id', 'product_id', 'quantity'],
    rows: [
      [1, 1, 1, 1],
      [2, 1, 2, 2],
      [3, 2, 1, 1],
      [4, 3, 3, 1],
      [5, 1, 1, 3],
    ],
    orderMatters: false,
    requires: ['insert', 'select'],
  },
  altSolutions: [
    {
      note: {
        fa: 'ids را دستی نمی‌نویسید: `ROW_NUMBER() OVER (ORDER BY MIN(id))` روی گروه‌های DISTINCT، به هر مشتری و هر محصول یک شمارهٔ یکتا می‌دهد — همان الگویی که مهاجرت‌های واقعی با دادهٔ زیاد به آن نیاز دارند.',
        en: 'Instead of hand-writing ids: `ROW_NUMBER() OVER (ORDER BY MIN(id))` over the DISTINCT groups assigns every customer and product a unique number — the pattern real migrations with lots of data need.',
        de: 'Statt ids von Hand zu schreiben: `ROW_NUMBER() OVER (ORDER BY MIN(id))` über die DISTINCT-Gruppen verleiht jedem Kunden und Produkt eine eindeutige Nummer — das Muster, das echte Migrationen mit vielen Daten brauchen.',
      },
      sql: `INSERT INTO customers (id, name, city)
SELECT ROW_NUMBER() OVER (ORDER BY MIN(id)), customer_name, customer_city
FROM legacy_orders GROUP BY customer_name, customer_city;

INSERT INTO products (id, name, price)
SELECT ROW_NUMBER() OVER (ORDER BY MIN(id)), product_name, product_price
FROM legacy_orders GROUP BY product_name, product_price;

INSERT INTO orders (id, customer_id, product_id, quantity)
SELECT id,
       (SELECT id FROM customers WHERE name = customer_name),
       (SELECT id FROM products WHERE name = product_name),
       quantity
FROM legacy_orders;

SELECT id, customer_id, product_id, quantity FROM orders ORDER BY id;`,
    },
  ],
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## نرمال‌سازی بدون مهاجرت، نصفه است',
          'در مرحلهٔ قبل schema تمیز را ساختید؛ حالا دادهٔ قدیمی هنوز در `legacy_orders` است. مهاجرت دستی (تایپ کردن دوبارهٔ ردیف‌ها) هم کند است هم خطرناک — **`INSERT ... SELECT`** همان کاری را می‌کند که کوئری‌های تحلیلی می‌کنند، ولی به‌جای خواندن، می‌نویسد.',
        ],
        en: [
          '## Normalization without migration is half a job',
          'You built the clean schema last level; the legacy data still sits in `legacy_orders`. Retyping the rows by hand is slow and dangerous — **`INSERT ... SELECT`** does exactly what your analytical queries do, except it writes instead of reads.',
        ],
        de: [
          '## Normalisierung ohne Migration ist halbe Arbeit',
          'Sie haben im letzten Level das saubere Schema gebaut; die Legacy-Daten liegen noch in `legacy_orders`. Die Zeilen von Hand neu einzutragen ist langsam und gefährlich — **`INSERT ... SELECT`** tut genau das, was Ihre Analyse-Abfragen tun, nur dass es schreibt statt liest.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## نگاشت متن به کلید: زیرکوئریِ جست‌وجو (lookup)',
          'جدول قدیمی مشتری را با **نام** می‌شناسد؛ جدول جدید با **id**. پل بین این دو، یک زیرکوئری همبسته در ستون SELECT است:',
          '```sql',
          'INSERT INTO orders (id, customer_id, product_id, quantity)',
          'SELECT id,',
          '       (SELECT id FROM customers WHERE name = customer_name),',
          '       (SELECT id FROM products WHERE name = product_name),',
          '       quantity',
          'FROM legacy_orders;',
          '```',
          'برای هر ردیف قدیمی، دو زیرکوئری id متناظر را از جدول‌های جدید برمی‌دارند. ids جدید را خودتان انتخاب کنید (اینجا ۱..۳ به ترتیب اولین دیده‌شدن) — فقط باید با زیرکوئری‌ها یکی بخوانند.',
          '> ⚠️ اگر نامی در `legacy_orders` counterpart نداشت، زیرکوئری NULL برمی‌گرداند و NOT NULL ردیف را رد می‌کند — در دادهٔ واقعی قبل از مهاجرت، ردیف‌های یتیم را با `SELECT ... WHERE ... IS NULL` شکار کنید.',
        ],
        en: [
          '## Mapping text to keys: the lookup subquery',
          'The legacy table knows customers by **name**; the new one by **id**. The bridge is a correlated subquery in the SELECT list:',
          '```sql',
          'INSERT INTO orders (id, customer_id, product_id, quantity)',
          'SELECT id,',
          '       (SELECT id FROM customers WHERE name = customer_name),',
          '       (SELECT id FROM products WHERE name = product_name),',
          '       quantity',
          'FROM legacy_orders;',
          '```',
          'For each legacy row, the two subqueries fetch the matching id from the new tables. You choose the new ids yourself (here 1..3 in first-appearance order) — they just have to agree with the subqueries.',
          '> ⚠️ If a name in `legacy_orders` had no counterpart, the subquery would return NULL and NOT NULL would reject the row — in real data, hunt orphans first with `SELECT ... WHERE ... IS NULL` before migrating.',
        ],
        de: [
          '## Text auf Schlüssel abbilden: die Lookup-Subquery',
          'Die Legacy-Tabelle kennt Kunden am **Namen**; die neue am **id**. Die Brücke ist eine korrelierte Subquery in der SELECT-Liste:',
          '```sql',
          'INSERT INTO orders (id, customer_id, product_id, quantity)',
          'SELECT id,',
          '       (SELECT id FROM customers WHERE name = customer_name),',
          '       (SELECT id FROM products WHERE name = product_name),',
          '       quantity',
          'FROM legacy_orders;',
          '```',
          'Für jede Legacy-Zeile holen die zwei Subqueries die passende id aus den neuen Tabellen. Die neuen ids wählen Sie selbst (hier 1..3 in der Reihenfolge des ersten Auftretens) — sie müssen nur mit den Subqueries übereinstimmen.',
          '> ⚠️ Hätte ein Name in `legacy_orders` kein Gegenstück, gäbe die Subquery NULL zurück und NOT NULL würde die Zeile abweisen — in echten Daten finden Sie Waisen zuerst mit `SELECT ... WHERE ... IS NULL`, bevor Sie migrieren.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'هر پنج ردیف `legacy_orders` را به schema نرمال منتقل کنید: سه مشتری و سه محصول یکتا را با idهای دلخواه (اما سازگار) درج کنید، بعد با یک `INSERT ... SELECT` همهٔ سفارش‌ها را با نگاشت نام→id بسازید، و در پایان `SELECT id, customer_id, product_id, quantity FROM orders ORDER BY id` را اجرا کنید.',
        ],
        en: [
          '## Challenge Objective',
          'Migrate all five `legacy_orders` rows into the normalized schema: insert the three distinct customers and three distinct products with ids of your choice (but consistent), then create all orders with a single `INSERT ... SELECT` using name→id mapping, and finish by running `SELECT id, customer_id, product_id, quantity FROM orders ORDER BY id`.',
        ],
        de: [
          '## Ziel der Übung',
          'Migrieren Sie alle fünf `legacy_orders`-Zeilen in das normalisierte Schema: Einfügen Sie die drei unterschiedlichen Kunden und drei unterschiedlichen Produkte mit ids nach Wahl (aber konsistent), erzeugen Sie dann alle Bestellungen mit einem einzigen `INSERT ... SELECT` per Name→id-Mapping und beenden Sie mit `SELECT id, customer_id, product_id, quantity FROM orders ORDER BY id`.',
        ],
      },
    },
  ],
};

export const modelingLevels: Level[] = [modAnomaly, modMigrate];
