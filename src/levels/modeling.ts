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

/**
 * M3 (R6 content roadmap) — 3NF is not the ceiling: BCNF and the moment
 * when denormalization is the *right* answer. A composite-key table where a
 * non-superkey column (instructor) determines another (room).
 */
const signupSchema = `
CREATE TABLE course_signups (
  student_id INTEGER NOT NULL,
  course_id INTEGER NOT NULL,
  instructor TEXT NOT NULL,
  room TEXT NOT NULL
);

INSERT INTO course_signups (student_id, course_id, instructor, room) VALUES
  (1, 101, 'Dr. Reed', 'B2'),
  (2, 101, 'Dr. Reed', 'B2'),
  (1, 102, 'Dr. Patel', 'C1'),
  (3, 102, 'Dr. Patel', 'C1'),
  (2, 103, 'Dr. Reed', 'B2');
`;

export const modBcnf: Level = {
  id: 'mod-bcnf',
  name: {
    fa: 'از 3NF تا BCNF: وقتی کلید مرکب کافی نیست',
    en: 'From 3NF to BCNF: when a composite key is not enough',
    de: 'Von 3NF zu BCNF: wenn ein zusammengesetzter Schlüssel nicht genügt',
  },
  hint: {
    fa: 'وابستگی `instructor → room` را ببین: instructor کلید ردیف‌ها نیست (کلید، ترکیب student_id و course_id است) ولی room را تعیین می‌کند. جدول را بشکن: `instructor_rooms(instructor, room)` برای واقعیتِ «هر معلم، یک کلاس» و `enrollments(student_id, course_id, instructor)` برای خودِ ثبت‌نام.',
    en: 'Look at the dependency `instructor → room`: instructor is not the row key (the key is student_id + course_id) yet it determines room. Split the table: `instructor_rooms(instructor, room)` for the "each instructor, one room" fact and `enrollments(student_id, course_id, instructor)` for the signups themselves.',
    de: 'Achten Sie auf die Abhängigkeit `instructor → room`: instructor ist nicht der Zeilenschlüssel (der Schlüssel ist student_id + course_id), bestimmt aber trotzdem room. Teilen Sie die Tabelle: `instructor_rooms(instructor, room)` für den Fakt „jeder Dozent, ein Raum" und `enrollments(student_id, course_id, instructor)` für die Anmeldungen selbst.',
  },
  schema: signupSchema,
  seed: '',
  solution: `CREATE TABLE instructor_rooms (
  instructor TEXT PRIMARY KEY,
  room TEXT NOT NULL
);

INSERT INTO instructor_rooms (instructor, room)
SELECT DISTINCT instructor, room FROM course_signups;

CREATE TABLE enrollments (
  student_id INTEGER NOT NULL,
  course_id INTEGER NOT NULL,
  instructor TEXT NOT NULL REFERENCES instructor_rooms(instructor),
  PRIMARY KEY (student_id, course_id)
);

INSERT INTO enrollments (student_id, course_id, instructor)
SELECT DISTINCT student_id, course_id, instructor FROM course_signups;`,
  golfPar: 4,
  difficulty: 5,
  goal: {
    type: 'schema',
    tables: ['instructor_rooms', 'enrollments'],
    columns: {
      instructor_rooms: ['instructor', 'room'],
      enrollments: ['student_id', 'course_id', 'instructor'],
    },
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## 3NF سقف نرمال‌سازی نیست — BCNF هست',
          'در مرحلهٔ اول یاد گرفتی 3NF بگویی: «هیچ ستون غیرکلیدی به ستون غیرکلیدِ *دیگر* وابسته نباشد». قاعدهٔ سخت‌گیرانه‌تر، **BCNF** است: «برای هر وابستگی X → Y، خودِ X باید ابرکلید (superkey) باشد.»',
          'در `course_signups` کلید ردیف‌ها ترکیب `(student_id, course_id)` است. ولی وابستگی `instructor → room` هم وجود دارد (هر معلم همیشه در همان کلاس تدریس می‌کند) و instructor به‌تنهایی ابرکلید **نیست** — نقض BCNF.',
          'عملی‌اش چیست؟ اگر Dr. Reed کلاسش را به B3 ببرد، باید `room` را در **همه** ردیف‌هایش UPDATE کنی (آنومی به‌روزرسانی روی ستونی که ربطی به ثبت‌نام ندارد!). و تا وقتی هیچ دانشجویی ثبت‌نام نکرده، نمی‌توانی فقط «کلاس Dr. Gold» را ثبت کنی (آنومی درج).',
        ],
        en: [
          '## 3NF is not the ceiling — BCNF is',
          'In the first level you learned 3NF: "no non-key column may depend on another *non-key* column". The stricter rule is **BCNF**: "for every dependency X → Y, X itself must be a superkey."',
          'In `course_signups` the row key is the pair `(student_id, course_id)`. But the dependency `instructor → room` also holds (each instructor always teaches in the same room), and instructor alone is **not** a superkey — a BCNF violation.',
          'What does that cost in practice? If Dr. Reed moves to room B3, you must UPDATE `room` in **every** one of her rows (an update anomaly on a column unrelated to signups!). And until some student signs up, you cannot record "Dr. Gold teaches in C4" at all (an insert anomaly).',
        ],
        de: [
          '## 3NF ist nicht die Decke — BCNF ist es',
          'Im ersten Level haben Sie 3NF gelernt: „Keine Nicht-Schlüsselspalte darf von einer anderen *Nicht-Schlüssel*spalte abhängen." Die strengere Regel ist **BCNF**: „Für jede Abhängigkeit X → Y muss X selbst ein Superkey sein."',
          'In `course_signups` ist der Zeilenschlüssel das Paar `(student_id, course_id)`. Aber es gilt auch die Abhängigkeit `instructor → room` (jeder Dozent unterrichtet immer im selben Raum), und instructor allein ist **kein** Superkey — ein BCNF-Verstoß.',
          'Was kostet das in der Praxis? Zieht Dr. Reed nach Raum B3 um, müssen Sie `room` in **allen** ihren Zeilen updaten (eine Update-Anomalie bei einer Spalte, die nichts mit Anmeldungen zu tun hat!). Und solange sich kein Student angemeldet hat, können Sie „Dr. Gold unterrichtet in C4" überhaupt nicht festhalten (eine Insert-Anomalie).',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## شکستن + یک صداقت مهم: گاهی denormalize درست است',
          'درمان BCNF همان الگوی تکراری ماست: هر وابستگی، یک جدول. `instructor_rooms(instructor, room)` واقعیتِ «معلم↔کلاس» را نگه می‌دارد و `enrollments(student_id, course_id, instructor)` ثبت‌نام خالص می‌شود — حالا room فقط در یک جا زندگی می‌کند.',
          '> 💡 اما این را هم بدانی: نرمال‌سازی صددرصد هدف نیست. در سیستم‌های گزارش‌گیری پرخوان یا cacheها، **عمداً** داده را تکرار می‌کنند (denormalize) تا کوئری‌ها سریع‌تر بمانند. مهارت واقعی یعنی بدان قاعده چیست، بداند نقضش چه دردی دارد، و آگاهانه تصمیم بگیری کجا زیرش می‌روی.',
        ],
        en: [
          '## Decompose + one honesty note: sometimes denormalizing is right',
          'The BCNF cure is our recurring pattern: every dependency, one table. `instructor_rooms(instructor, room)` holds the "instructor↔room" fact and `enrollments(student_id, course_id, instructor)` is the pure signup — now room lives in exactly one place.',
          '> 💡 But know this too: normalization is not a 100% goal. Read-heavy reporting systems and caches **deliberately** duplicate data (denormalize) to keep queries fast. The real skill is knowing what the rule is, knowing what breaking it costs, and consciously deciding where to bend it.',
        ],
        de: [
          '## Aufteilen + eine Ehrlichkeitsnotiz: manchmal ist Denormalisieren richtig',
          'Die BCNF-Kur ist unser wiederkehrendes Muster: jede Abhängigkeit, eine Tabelle. `instructor_rooms(instructor, room)` hält den Fakt „Dozent↔Raum" und `enrollments(student_id, course_id, instructor)` ist die reine Anmeldung — jetzt lebt room an genau einem Ort.',
          '> 💡 Aber wissen Sie auch das: Normalisierung ist nicht zu 100 % das Ziel. Leselastige Berichtssysteme und Caches **absichtlich** duplizieren Daten (denormalisieren), damit Abfragen schnell bleiben. Die echte Fähigkeit besteht darin, die Regel zu kennen, die Kosten ihres Bruchs zu kennen und bewusst zu entscheiden, wo man sie biegt.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'جدول `course_signups` را به BCNF بشکنید: جدول `instructor_rooms(instructor, room)` بسازید (با `instructor` به‌عنوان کلید) و دادهٔ یکتای معلم→کلاس را با `SELECT DISTINCT` از جدول قدیمی منتقل کنید؛ بعد جدول `enrollments(student_id, course_id, instructor)` بسازید (کلید مرکب `student_id + course_id`، با FK به `instructor_rooms`) و ثبت‌نام‌های یکتا را با `INSERT ... SELECT` منتقل کنید. جدول قدیمی را می‌توانید دست‌نخورده بگذارید — مرحله فقط ساختار جدید را می‌سنجد.',
        ],
        en: [
          '## Challenge Objective',
          'Decompose `course_signups` into BCNF: create `instructor_rooms(instructor, room)` (with `instructor` as the key) and move the distinct instructor→room data over with `SELECT DISTINCT`; then create `enrollments(student_id, course_id, instructor)` (composite key `student_id + course_id`, FK to `instructor_rooms`) and move the distinct signups with `INSERT ... SELECT`. You may leave the old table untouched — this level only checks the new structure.',
        ],
        de: [
          '## Ziel der Übung',
          'Zerlegen Sie `course_signups` in BCNF: Erstellen Sie `instructor_rooms(instructor, room)` (mit `instructor` als Schlüssel) und übertragen Sie die eindeutigen Dozent→Raum-Daten per `SELECT DISTINCT`; erstellen Sie dann `enrollments(student_id, course_id, instructor)` (zusammengesetzter Schlüssel `student_id + course_id`, FK zu `instructor_rooms`) und übertragen Sie die eindeutigen Anmeldungen per `INSERT ... SELECT`. Die alte Tabelle dürfen Sie unberührt lassen — dieser Level prüft nur die neue Struktur.',
        ],
      },
    },
  ],
};

export const modelingLevels: Level[] = [modAnomaly, modMigrate, modBcnf];
