/**
 * Intro sequence — SELECT fundamentals.
 * Natural, engaging pedagogy with visual mental models,
 * common pitfalls, and fluent trilingual support (fa, en, de).
 */

import { shopSchema, shopSeed } from '../shopSchema';
import type { Level } from '../types';

export const selectAll: Level = {
  id: 'intro-select-all',
  name: {
    fa: 'استخراج کامل اطلاعات (SELECT *)',
    en: 'Retrieve Everything (SELECT *)',
    de: 'Alles abfragen (SELECT *)',
  },
  hint: {
    fa: 'با `SELECT *` همه‌ی ردیف‌ها و ستون‌های جدول `customers` را یکجا بیاور.',
    en: 'Use `SELECT *` to bring every row and column of the `customers` table at once.',
    de: 'Nutze `SELECT *`, um alle Zeilen und Spalten der Tabelle `customers` auf einmal zu holen.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: 'SELECT * FROM customers;',
  golfPar: 1,
  difficulty: 1,
  goal: {
    type: 'result',
    columns: ['id', 'name', 'city', 'signup_year'],
    rows: [
      [1, 'Ada Lovelace', 'London', 2019],
      [2, 'Alan Turing', 'Manchester', 2020],
      [3, 'Grace Hopper', 'New York', 2018],
      [4, 'Edsger Dijkstra', 'Rotterdam', 2021],
      [5, 'Barbara Liskov', 'Los Angeles', 2022],
    ],
    orderMatters: false,
  },
  challenges: [
    {
      id: 'all-products',
      name: { fa: 'همه‌ی محصولات', en: 'All products', de: 'Alle Produkte' },
      task: {
        fa: 'همه‌ی ردیف‌ها و ستون‌های جدول محصولات (`products`) را استخراج کن.',
        en: 'Retrieve every row and column of the `products` table.',
        de: 'Rufe alle Zeilen und Spalten der Tabelle `products` ab.',
      },
      hint: {
        fa: 'دقیقاً مثل مرحله‌ی قبل، فقط نام جدول عوض می‌شود: `products`.',
        en: 'Exactly like the main goal — only the table changes: `products`.',
        de: 'Genauso wie beim Hauptziel — nur die Tabelle wechselt: `products`.',
      },
      solution: 'SELECT * FROM products;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['id', 'name', 'price', 'category'],
        rows: [
          [1, 'Keyboard', 89.5, 'Hardware'],
          [2, 'Mouse', 24, 'Hardware'],
          [3, 'SQL Handbook', 39.9, 'Books'],
          [4, 'Monitor', 249, 'Hardware'],
          [5, 'Query Tuning', 45, 'Books'],
        ],
        orderMatters: false,
      },
    },
    {
      id: 'all-orders',
      name: { fa: 'همه‌ی سفارش‌ها', en: 'All orders', de: 'Alle Bestellungen' },
      task: {
        fa: 'همه‌ی ردیف‌ها و ستون‌های جدول سفارش‌ها (`orders`) را استخراج کن.',
        en: 'Retrieve every row and column of the `orders` table.',
        de: 'Rufe alle Zeilen und Spalten der Tabelle `orders` ab.',
      },
      hint: {
        fa: 'این داده‌ها سه جدول دارند: `customers`، `products` و `orders` — این چالش جدول سوم است.',
        en: 'This dataset has three tables: `customers`, `products` and `orders` — this challenge is the third one.',
        de: 'Dieser Datensatz hat drei Tabellen: `customers`, `products` und `orders` — diese Challenge ist die dritte.',
      },
      solution: 'SELECT * FROM orders;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['id', 'customer_id', 'product_id', 'quantity', 'order_date'],
        rows: [
          [1, 1, 1, 1, '2024-01-12'],
          [2, 1, 3, 2, '2024-02-03'],
          [3, 2, 4, 1, '2024-02-14'],
          [4, 3, 2, 3, '2024-03-01'],
          [5, 3, 5, 1, '2024-03-18'],
          [6, 4, 1, 2, '2024-04-02'],
          [7, 5, 3, 1, '2024-04-21'],
          [8, 2, 5, 2, '2024-05-05'],
          [9, 1, 4, 1, '2024-05-19'],
          [10, 4, 2, 1, '2024-06-01'],
        ],
        orderMatters: false,
      },
    },
  ],
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## پیش از اولین کوئری: چرا پایگاه‌داده؟ 📚',
          'تصور کنید مشخصات مشتریان در چند فایل اکسل پراکنده است: «Ada» یک‌جا با شهر London و در شیت دیگری با شهر Manchester ثبت شده. کدام‌یک درست است؟ دادهٔ تکراری و ناسازگار — و با یک میلیون رکورد، عملاً غیرقابل جستجو. پایگاه‌داده همین مشکل را حل می‌کند: یک منبع واحد، بدون تکرار، همیشه سازگار.',
          '### مدل ذهنی: یک کتابخانه',
          'پایگاه‌داده را مثل یک **کتابخانهٔ بزرگ با قفسه‌های برچسب‌خورده** تصور کنید. هر قفسه یک **جدول (Table)** است — مثل قفسهٔ مشتریان به نام `customers`. هر **ردیف (Row)** یک پروندهٔ کامل است (یک مشتری) و هر **ستون (Column)** یک برگهٔ مشخص از آن پرونده (نام، شهر، سال عضویت).',
          '### همین حالا روی صفحه ببینید 👀',
          'در پنل «طرح پایگاه‌داده» روی نام `customers` کلیک کنید: نام جدول به ویرایشگر اضافه می‌شود و در همان پنل، ستون‌ها و تعداد ردیف‌ها را می‌بینید. برچسب **PK** کنار ستون `id` یعنی **کلید اصلی**: کد یکتای هر ردیف که هرگز تکرار نمی‌شود.',
        ],
        en: [
          '## Before Your First Query: Why a Database? 📚',
          'Picture customer details scattered across spreadsheet files: "Ada" appears once with city London and again in another sheet with city Manchester. Which one is right? Duplicate, inconsistent data — and at a million rows, effectively unsearchable. Databases solve exactly this: one source of truth, no duplication, always consistent.',
          '### The Mental Model: A Library',
          'Think of a database as an **organized library with labeled shelves**. Each shelf is a **Table** — like the customer shelf named `customers`. Each **row** is one complete file (one customer) and each **column** is one specific sheet of that file (name, city, signup year).',
          '### See It on Screen Right Now 👀',
          'In the "Database Schema" panel, click the name `customers`: the table name is inserted into the editor, and the same panel shows its columns and row count. The **PK** badge next to `id` means **primary key**: the unique code of each row, never repeated.',
        ],
        de: [
          '## Vor Deiner Ersten Abfrage: Warum eine Datenbank? 📚',
          'Stell dir Kundendaten vor, verstreut über mehrere Tabellen: „Ada" steht einmal mit Stadt London und in einem anderen Blatt noch einmal mit Stadt Manchester. Was stimmt jetzt? Doppelte, widersprüchliche Daten — bei einer Million Zeilen praktisch unsuchbar. Datenbanken lösen genau dieses Problem: eine einzige Quelle, ohne Duplikate, immer konsistent.',
          '### Das Mentale Modell: Eine Bibliothek',
          'Stell dir eine Datenbank wie eine **geordnete Bibliothek mit beschrifteten Regalen** vor. Jedes Regal ist eine **Tabelle** — zum Beispiel das Kundenregal `customers`. Jede **Zeile** ist eine komplette Akte (ein Kunde) und jede **Spalte** ein bestimmtes Blatt dieser Akte (Name, Stadt, Beitrittsjahr).',
          '### Jetzt Selbst Sehen 👀',
          'Klicke im Panel „Datenbankschema" auf den Namen `customers`: Der Tabellenname wird in den Editor eingefügt, und dasselbe Panel zeigt Spalten und Zeilenanzahl. Das **PK**-Badge neben `id` bedeutet **Primärschlüssel**: der eindeutige Code jeder Zeile, der niemals wiederholt wird.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## اولین کوئری شما: `SELECT *` ⚙️',
          '```sql',
          'SELECT * FROM customers;',
          '```',
          '- `SELECT`: چه ستون‌هایی می‌خواهید — `*` یعنی «همهٔ ستون‌ها».',
          '- `FROM customers`: از کدام جدول داده استخراج شود.',
          '- `;`: پایان رسمی دستور.',
          '> 💡 SQL **توصیفی** است: فقط می‌گویید «چه داده‌ای می‌خواهید»؛ موتور پایگاه‌داده خودش «چگونه» واکشی را بهینه می‌کند.',
          '## مأموریت این مرحله 🎯',
          'همهٔ ردیف‌ها و ستون‌های جدول مشتریان (`customers`) را با `SELECT *` استخراج کنید و دکمه **اجرا (Run SQL)** یا کلیدهای `Ctrl + Enter` را بزنید.',
        ],
        en: [
          '## Your First Query: `SELECT *` ⚙️',
          '```sql',
          'SELECT * FROM customers;',
          '```',
          '- `SELECT`: which columns you want — `*` means "every column".',
          '- `FROM customers`: which table to read from.',
          '- `;`: formally ends the statement.',
          '> 💡 SQL is **declarative**: you say *what data you want*; the engine figures out *how* to fetch it.',
          '## Challenge Objective 🎯',
          'Retrieve every row and column from the `customers` table using `SELECT *`. Press **Run SQL** or hit `Ctrl + Enter`.',
        ],
        de: [
          '## Deine Erste Abfrage: `SELECT *` ⚙️',
          '```sql',
          'SELECT * FROM customers;',
          '```',
          '- `SELECT`: welche Spalten du möchtest — `*` bedeutet „alle Spalten".',
          '- `FROM customers`: aus welcher Tabelle gelesen wird.',
          '- `;`: beendet die Anweisung.',
          '> 💡 SQL ist **deklarativ**: Du sagst nur, *welche Daten* du willst; die Engine findselt selbst heraus, *wie*.',
          '## Ziel der Übung 🎯',
          'Rufe mit `SELECT *` alle Zeilen und Spalten aus der Tabelle `customers` ab. Drücke **SQL ausführen** oder `Strg + Enter`.',
        ],
      },
    },
  ],
};

export const selectColumns: Level = {
  id: 'intro-select-columns',
  name: {
    fa: 'تصویربرداری و انتخاب ستون‌ها (Projection)',
    en: 'Column Projection',
    de: 'Spaltenprojektion (SELECT cols)',
  },
  hint: {
    fa: 'فقط دو ستون `name` و `city` را از `customers` انتخاب کن (نام هر کدام را با کاما جدا کن).',
    en: 'Pick only the `name` and `city` columns from `customers` (separate each name with a comma).',
    de: 'Wähle nur die Spalten `name` und `city` aus `customers` (jeden Namen mit einem Komma trennen).',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: 'SELECT name, city FROM customers;',
  golfPar: 1,
  difficulty: 1,
  goal: {
    type: 'result',
    columns: ['name', 'city'],
    rows: [
      ['Ada Lovelace', 'London'],
      ['Alan Turing', 'Manchester'],
      ['Grace Hopper', 'New York'],
      ['Edsger Dijkstra', 'Rotterdam'],
      ['Barbara Liskov', 'Los Angeles'],
    ],
    orderMatters: false,
  },
  challenges: [
    {
      id: 'product-name-price',
      name: { fa: 'نام و قیمت کالاها', en: 'Product name & price', de: 'Produktname & Preis' },
      task: {
        fa: 'از جدول محصولات فقط دو ستون `name` و `price` را انتخاب کن.',
        en: 'Pick only the `name` and `price` columns from the `products` table.',
        de: 'Wähle nur die Spalten `name` und `price` aus der Tabelle `products`.',
      },
      hint: {
        fa: 'همان برش عمودی مرحله، فقط روی جدول `products` — نام ستون‌ها را با کاما جدا کن.',
        en: 'The same vertical slice as the main goal, now on `products` — separate the column names with a comma.',
        de: 'Derselbe vertikale Schnitt wie beim Hauptziel, jetzt auf `products` — trenne die Spaltennamen mit einem Komma.',
      },
      solution: 'SELECT name, price FROM products;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name', 'price'],
        rows: [
          ['Keyboard', 89.5],
          ['Mouse', 24],
          ['SQL Handbook', 39.9],
          ['Monitor', 249],
          ['Query Tuning', 45],
        ],
        orderMatters: false,
      },
    },
    {
      id: 'customer-cities',
      name: { fa: 'شهر مشتری‌ها', en: 'Customer cities', de: 'Kundenstädte' },
      task: {
        fa: 'از جدول مشتریان فقط ستون `city` را انتخاب کن.',
        en: 'Select only the `city` column from the `customers` table.',
        de: 'Wähle nur die Spalte `city` aus der Tabelle `customers`.',
      },
      hint: {
        fa: 'وقتی فقط یک ستون می‌خواهی، بعد از `SELECT` فقط نام همان ستون را بنویس.',
        en: 'When you need a single column, write just its name after `SELECT`.',
        de: 'Wenn du nur eine Spalte brauchst, schreibe nach `SELECT` einfach deren Namen.',
      },
      solution: 'SELECT city FROM customers;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['city'],
        rows: [['London'], ['Manchester'], ['New York'], ['Rotterdam'], ['Los Angeles']],
        orderMatters: false,
      },
    },
  ],
  startDialog: [
    {
      type: 'modal',
      diagram: 'select-projection',
      markdowns: {
        fa: [
          '## برش عمودی داده‌ها (Projection) ✂️',
          'تصور کنید به جای ورق زدن کل پرونده افراد، فقط می‌خواهید یک فهرست تماس شامل **نام** و **شهر** تهیه کنید.',
          'در ریاضیات و پایگاه‌داده، به عمل انتخاب ستون‌های خاص و دور انداختن ستون‌های اضافه، **Projection (تصویربرداری عمودی)** می‌گویند.',
          'به دیاگرام بالا نگاه کنید: ستون‌های `id` و `signup_year` فیلتر شده و تنها ستون‌های `name` و `city` به خروجی منتقل شده‌اند.',
        ],
        en: [
          '## Vertical Slicing (Projection) ✂️',
          'Imagine preparing a quick directory list: you only need each customer\'s **name** and **city**, ignoring administrative IDs and signup years.',
          'In relational algebra, filtering specific columns vertically while discarding unneeded attributes is called **Projection**.',
          'Look at the schematic above: columns `id` and `signup_year` are dropped, streaming only `name` and `city` to the client.',
        ],
        de: [
          '## Vertikales Zuschneiden (Projektion) ✂️',
          'Wenn Sie lediglich ein Verzeichnis mit **Name** und **Stadt** benötigen, müssen Sie nicht die gesamte Akte laden.',
          'In der relationalen Algebra bezeichnet man das gezielte Auswählen von Spalten als **Projektion**.',
          'Im obigen Schaubild sehen Sie: `id` und `signup_year` werden verworfen, nur `name` und `city` gelangen in das Ergebnis.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## قواعد نگارش و ترتیب ستون‌ها 📋',
          'کافی است نام ستون‌های مورد نظر را با کاما انگلیسی `,` از یکدیگر جدا کنید:',
          '```sql',
          'SELECT name, city FROM customers;',
          '```',
          '### نکات حرفه‌ای:',
          '- ترتیبی که در بخش `SELECT` می‌نویسید، ترتیب ستون‌ها در جدول خروجی را معین می‌کند (`city, name` با `name, city` متفاوت است).',
          '- انتخاب صریح ستون‌ها باعث می‌شود موتور پایگاه داده بتواند از ایندکس‌های پوششی (Covering Index) استفاده کند و مجبور به خواندن کل ردیف از جدول اصلی نشود. (ایندکس‌ها ساختارهای مجزا روی جدول هستند، نه «حافظه رم»!)',
        ],
        en: [
          '## Syntax Conventions & Column Ordering 📋',
          'Separate desired attributes with standard commas `,`:',
          '```sql',
          'SELECT name, city FROM customers;',
          '```',
          '### Key Engineering Principles:',
          '- The sequence listed in `SELECT` dictates the exact column order of the output grid.',
          '- Selecting only the necessary columns allows storage engines to utilize covering indexes and minimize memory bandwidth consumption.',
        ],
        de: [
          '## Syntaxregeln & Spaltenreihenfolge 📋',
          'Trennen Sie die gewünschten Spaltennamen einfach durch Kommas `,`:',
          '```sql',
          'SELECT name, city FROM customers;',
          '```',
          '### Wichtige Grundlagen:',
          '- Die Reihenfolge im `SELECT` bestimmt direkt die Spaltenanordnung der Ausgabe.',
          '- Das gezielte Anfordern notwendiger Spalten spart Speicherbandbreite und ermöglicht effiziente Index-Scans.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله 🎯',
          'تنها دو ستون `name` و `city` را از جدول `customers` انتخاب کرده و کوئری را اجرا کنید.',
        ],
        en: [
          '## Challenge Objective 🎯',
          'Return strictly the `name` and `city` columns from `customers`.',
        ],
        de: [
          '## Ziel der Übung 🎯',
          'Geben Sie ausschließlich die Spalten `name` und `city` aus der Tabelle `customers` zurück.',
        ],
      },
    },
  ],
};

export const whereBasic: Level = {
  id: 'intro-where',
  name: {
    fa: 'فیلتر ردیف‌ها با شرط (WHERE)',
    en: 'Horizontal Row Filtering (WHERE)',
    de: 'Zeilen filtern mit WHERE',
  },
  hint: {
    fa: 'با `WHERE` فقط مشتریانی را نگه دار که `city` آن‌ها دقیقاً لندن است و نامشان را بیاور. (به یاد داشته باش: مقادیر متنی داخل کوتیشن تکی!)',
    en: 'Use `WHERE` to keep only customers whose `city` is exactly London, and bring their names. (Remember: text values go inside single quotes!)',
    de: 'Nutze `WHERE`, um nur Kunden zu behalten, deren `city` exakt London ist, und gib ihre Namen aus. (Merke: Textwerte gehören in einfache Anführungszeichen!)',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: "SELECT name FROM customers WHERE city = 'London';",
  golfPar: 1,
  difficulty: 1,
  goal: {
    type: 'result',
    columns: ['name'],
    rows: [['Ada Lovelace']],
    orderMatters: false,
  },
  challenges: [
    {
      id: 'recent-signups',
      name: { fa: 'عضویت‌های جدید', en: 'Recent signups', de: 'Neue Mitgliedschaften' },
      task: {
        fa: 'نام مشتریانی را برگردان که از سال ۲۰۲۱ (شامل) به بعد عضو شده‌اند: `signup_year >= 2021`.',
        en: 'Return the names of customers who signed up in 2021 or later: `signup_year >= 2021`.',
        de: 'Gib die Namen der Kunden zurück, die 2021 oder später beigetreten sind: `signup_year >= 2021`.',
      },
      hint: {
        fa: 'عدد را بدون کوتیشن بنویس و عملگر `>=` را فراموش نکن — سال ۲۰۲۱ هم جزء است.',
        en: 'Write the number without quotes and use `>=` — the year 2021 itself counts.',
        de: 'Schreibe die Zahl ohne Anführungszeichen und nutze `>=` — das Jahr 2021 selbst zählt auch.',
      },
      solution: 'SELECT name FROM customers WHERE signup_year >= 2021;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name'],
        rows: [['Edsger Dijkstra'], ['Barbara Liskov']],
        orderMatters: false,
      },
    },
    {
      id: 'oldest-signup',
      name: { fa: 'قدیمی‌ترین عضویت', en: 'Oldest membership', de: 'Ältestes Mitgliedschaft' },
      task: {
        fa: 'نام مشتریانی را برگردان که در سال ۲۰۱۸ عضو شده‌اند: `signup_year = 2018`.',
        en: 'Return the names of customers who signed up in 2018: `signup_year = 2018`.',
        de: 'Gib die Namen der Kunden zurück, die 2018 beigetreten sind: `signup_year = 2018`.',
      },
      hint: {
        fa: 'همان الگوی مرحله با یک مقدار متفاوت — فقط عدد شرط عوض می‌شود.',
        en: 'The same pattern as the main goal with a different value — only the condition number changes.',
        de: 'Das gleiche Muster wie das Hauptziel mit anderem Wert — nur die Bedingungszahl ändert sich.',
      },
      solution: 'SELECT name FROM customers WHERE signup_year = 2018;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name'],
        rows: [['Grace Hopper']],
        orderMatters: false,
      },
    },
  ],
  startDialog: [
    {
      type: 'modal',
      diagram: 'where-filter',
      markdowns: {
        fa: [
          '## فیلتر کردن افقی داده‌ها (Selection) 🔍',
          'اگر انتخاب ستون‌ها یک «برش عمودی» باشد، بند `WHERE` مثل یک «الک افقی» عمل می‌کند!',
          'موتور پایگاه‌داده ردیف به ردیف جلو می‌رود و از هر ردیف می‌پرسد: «آیا شرط من درباره تو درست است؟»',
          '- اگر پاسخ `TRUE` باشد: ردیف حفظ می‌شود.',
          '- اگر پاسخ `FALSE` یا `UNKNOWN` (مثلا‌ً مقایسه با NULL) باشد: ردیف دور ریخته می‌شود.',
          'در دیاگرام بالا، تنها ردیف مربوط به Ada در شهر London شرط را برآورده کرده و عبور می‌کند.',
        ],
        en: [
          '## Horizontal Slicing & Predicates 🔍',
          'While column projection is a vertical slice, the `WHERE` clause is a **horizontal sieve**.',
          'The engine evaluates rows against your Boolean condition:',
          '- If the predicate evaluates to `TRUE`: the row is kept.',
          '- If it evaluates to `FALSE` or `UNKNOWN` (e.g. a comparison with NULL): the row is discarded.',
          'In the schematic above, only Ada in London satisfies the test and reaches the result.',
        ],
        de: [
          '## Horizontales Sieben von Daten 🔍',
          'Während die Spaltenauswahl ein vertikaler Schnitt ist, fungiert die `WHERE`-Klausel als **horizontales Filtersieb**.',
          'Jede Zeile wird anhand des Prädikats geprüft:',
          '- Ist die Bedingung `TRUE`: Zeile wird beibehalten.',
          '- Ist sie `FALSE` oder `UNKNOWN` (z. B. ein Vergleich mit NULL): Zeile wird verworfen.',
          'Im Diagramm oben besteht nur Ada in London die Prüfung.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## قوانین کوتیشن و عملگرهای مقایسه 💡',
          '```sql',
          "SELECT name FROM customers WHERE city = 'London';",
          '```',
          '### نکات طلایی و خطاهای رایج:',
          "- **رشته‌های متنی حتماً داخل کوتیشن تکی (`'...'`):** کلماتی مانند `'London'` که داده متنی هستند باید در کوتیشن تکی باشند. اگر بدون کوتیشن بنویسید، SQL فکر می‌کند نام یک ستون است و خطای `no such column` می‌دهد!",
          '- **اعداد به کوتیشن نیاز ندارند:** مانند `signup_year = 2020`.',
          '- **عملگرهای مقایسه‌ای:** `=`, `!=` (یا `<>`), `>`, `<`, `>=`, `<=`.',
        ],
        en: [
          '## Syntax Precision & Common Pitfalls 💡',
          '```sql',
          "SELECT name FROM customers WHERE city = 'London';",
          '```',
          '### Golden Rules:',
          "- **Text literals always take single quotes (`'...'`):** Words like `'London'` are data values. Writing `WHERE city = London` causes a `no such column: London` error!",
          '- **Numeric values never take quotes:** e.g. `signup_year = 2020`.',
          '- **Comparison Operators:** `=`, `!=` (or `<>`), `>`, `<`, `>=`, `<=`.',
        ],
        de: [
          '## Syntax-Details & typische Stolpersteine 💡',
          '```sql',
          "SELECT name FROM customers WHERE city = 'London';",
          '```',
          '### Wichtige Regeln:',
          "- **Textliterale immer in einfachen Anführungszeichen (`'...'`):** `'London'` ist ein Wert. Ohne Anführungszeichen sucht SQL nach einer Spalte namens `London`!",
          '- **Zahlenwerte ohne Anführungszeichen:** z. B. `signup_year = 2020`.',
          '- **Vergleichsoperatoren:** `=`, `!=` (oder `<>`), `>`, `<`, `>=`, `<=`.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله 🎯',
          'نام مشتریانی را بیابید که شهر آن‌ها دقیقاً لندن (`city = \'London\'`) است.',
        ],
        en: [
          '## Challenge Objective 🎯',
          'Return the name of customers whose city is exactly London (`city = \'London\'`).',
        ],
        de: [
          '## Ziel der Übung 🎯',
          'Geben Sie den Namen aller Kunden aus, deren Stadt exakt London (`city = \'London\'`) ist.',
        ],
      },
    },
  ],
};

export const orderLimit: Level = {
  id: 'intro-order-limit',
  name: {
    fa: 'مرتب‌سازی و برش نتایج (ORDER BY و LIMIT)',
    en: 'Sorting & Slicing (ORDER BY & LIMIT)',
    de: 'Sortieren & Begrenzen (ORDER BY & LIMIT)',
  },
  hint: {
    fa: 'کالاها را به ترتیب نزولی قیمت (`DESC`) بچین و فقط دو تای اول (`LIMIT 2`) نگه دار؛ نام و قیمت هرکدام را بیاور.',
    en: 'Sort the products by price descending (`DESC`) and keep only the first two (`LIMIT 2`); bring their name and price.',
    de: 'Sortiere die Produkte nach Preis absteigend (`DESC`) und behalte nur die ersten zwei (`LIMIT 2`); gib ihren Namen und Preis aus.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    'SELECT name, price FROM products ORDER BY price DESC LIMIT 2;',
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['name', 'price'],
    rows: [
      ['Monitor', 249],
      ['Keyboard', 89.5],
    ],
    orderMatters: true,
  },
  challenges: [
    {
      id: 'cheapest-two',
      name: { fa: 'دوی ارزان‌ترین', en: 'Two cheapest', de: 'Die zwei Günstigsten' },
      task: {
        fa: 'نام و قیمت دو کالای **ارزان‌تر** را برگردان: مرتب‌سازی صعودی قیمت (`ASC`) و `LIMIT 2`.',
        en: 'Return the name and price of the two **cheapest** products: sort by price ascending (`ASC`) and `LIMIT 2`.',
        de: 'Gib Namen und Preis der zwei **günstigsten** Produkte zurück: aufsteigend nach Preis sortieren (`ASC`) und `LIMIT 2`.',
      },
      hint: {
        fa: 'عکسِ مرحله: این بار ترتیب صعودی می‌خواهی — `ASC` یا حذف `DESC`.',
        en: 'The mirror of the main goal: this time you need ascending order — `ASC` or simply dropping `DESC`.',
        de: 'Das Gegenstück zum Hauptziel: diesmal brauchst du aufsteigende Reihenfolge — `ASC` oder einfach weglassen von `DESC`.',
      },
      solution: 'SELECT name, price FROM products ORDER BY price ASC LIMIT 2;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name', 'price'],
        rows: [
          ['Mouse', 24],
          ['SQL Handbook', 39.9],
        ],
        orderMatters: true,
      },
    },
    {
      id: 'newest-three',
      name: { fa: 'سه عضو جدید', en: 'Three newest members', de: 'Die drei neuesten Mitglieder' },
      task: {
        fa: 'نام و سال عضویت سه مشتری **جدیدتر** را برگردان: `ORDER BY signup_year DESC LIMIT 3`.',
        en: 'Return the name and signup year of the three **newest** customers: `ORDER BY signup_year DESC LIMIT 3`.',
        de: 'Gib Namen und Beitrittsjahr der drei **neuesten** Kunden zurück: `ORDER BY signup_year DESC LIMIT 3`.',
      },
      hint: {
        fa: 'ستون‌های این چالش `name` و `signup_year` هستند — از جدول `customers`. newest یعنی بیشترین سال.',
        en: 'This challenge uses the `name` and `signup_year` columns from `customers` — newest means the largest year.',
        de: 'Diese Challenge nutzt die Spalten `name` und `signup_year` aus `customers` — newest heißt die größte Jahreszahl.',
      },
      solution: 'SELECT name, signup_year FROM customers ORDER BY signup_year DESC LIMIT 3;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name', 'signup_year'],
        rows: [
          ['Barbara Liskov', 2022],
          ['Edsger Dijkstra', 2021],
          ['Alan Turing', 2020],
        ],
        orderMatters: true,
      },
    },
  ],
  startDialog: [
    {
      type: 'modal',
      diagram: 'order-limit',
      markdowns: {
        fa: [
          '## چرا پایگاه داده ترتیب ذاتی ندارد؟ 🎲',
          'در تئوری مجموعه‌ها و پایگاه‌های داده رابطه‌ای، جدول‌ها مثل یک **کیسه مهره** هستند؛ هیچ ترتیب اول یا آخری به صورت پیش‌فرض وجود ندارد!',
          'اگر بدون `ORDER BY` کوئری بزنید، پایگاه داده حق دارد ردیف‌ها را با هر ترتیبی که مایل است بازگرداند.',
          '### مدل ذهنی ترکیب ORDER BY و LIMIT:',
          '1. ابتدا تمام ردیف‌ها در حافظه بر اساس معیار شما از بیشترین به کمترین چیده می‌شوند.',
          '2. سپس دستور `LIMIT n` مثل یک گیوتین عمل کرده و فقط `n` تای اول را نگه می‌دارد.',
        ],
        en: [
          '## Why Tables Have No Inherent Order 🎲',
          'In relational set theory, a table is an **unordered bag of records**. Unless explicitly ordered, record order is non-deterministic.',
          'Running queries without `ORDER BY` means results could arrive in arbitrary sequence depending on storage internals.',
          '### The Mental Model of ORDER BY + LIMIT:',
          '1. Rows are sorted deterministically along the requested column dimension.',
          '2. `LIMIT n` slices exactly the top `n` elements from the head of the sorted stream.',
        ],
        de: [
          '## Warum Tabellen keine feste Reihenfolge haben 🎲',
          'In der relationalen Mengentheorie ist eine Tabelle eine **ungeordnete Menge**. Ohne Sortieranweisung ist die Zeilenfolge zufällig.',
          'Erst `ORDER BY` stellt eine verlässliche Reihenfolge sicher.',
          '### Das Zusammenspiel von ORDER BY und LIMIT:',
          '1. Die Zeilen werden nach dem angegebenen Kriterium sortiert.',
          '2. `LIMIT n` schneidet exakt die ersten `n` Zeilen ab.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## کلیدواژه‌های ASC و DESC 📊',
          '```sql',
          'SELECT name, price FROM products',
          'ORDER BY price DESC',
          'LIMIT 2;',
          '```',
          '- `ASC` (Ascending): صعودی از کم به زیاد / از A به Z (حالت پیش‌فرض).',
          '- `DESC` (Descending): نزولی از زیاد به کم / از Z به A.',
          '> ⚡ **الگوی Top-N در دنیای واقعی:** پیدا کردن «گران‌ترین کالاها»، «پرفروش‌ترین ماه‌ها» یا «پرافتخارترین بازیکنان» همیشه با ترکیب `ORDER BY col DESC LIMIT n` انجام می‌شود.',
        ],
        en: [
          '## Directional Sorting & Top-N Patterns 📊',
          '```sql',
          'SELECT name, price FROM products',
          'ORDER BY price DESC',
          'LIMIT 2;',
          '```',
          '- `ASC` (Ascending): Lowest to highest / A-Z (default behavior).',
          '- `DESC` (Descending): Highest to lowest / Z-A.',
          '> ⚡ **The Ubiquitous Top-N Pattern:** Finding "highest priced items", "top sales performers", or "latest events" is universally implemented using `ORDER BY col DESC LIMIT n`.',
        ],
        de: [
          '## Sortierrichtung & Top-N Muster 📊',
          '```sql',
          'SELECT name, price FROM products',
          'ORDER BY price DESC',
          'LIMIT 2;',
          '```',
          '- `ASC`: Aufsteigend (Standard).',
          '- `DESC`: Absteigend (vom Höchsten zum Niedrigsten).',
          '> ⚡ **Das Top-N Muster:** Typische Abfragen wie „die 2 teuersten Produkte“ basieren stets auf `ORDER BY col DESC LIMIT n`.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله 🎯',
          'نام و قیمت ۲ محصول گران‌قیمت کاتالوگ فروشگاه را با مرتب‌سازی نزولی قیمت استخراج کنید.',
        ],
        en: [
          '## Challenge Objective 🎯',
          'Return the `name` and `price` of the two most expensive products by ordering price descending and limiting to 2.',
        ],
        de: [
          '## Ziel der Übung 🎯',
          'Geben Sie Name und Preis der beiden teuersten Produkte aus, indem Sie absteigend nach Preis sortieren und das Ergebnis auf 2 begrenzen.',
        ],
      },
    },
  ],
};

/**
 * OFFSET and pagination: LIMIT alone is the first page; OFFSET skips ahead.
 * Also reinforces the deterministic-ORDER-BY requirement for stable pages.
 */
export const offsetPagination: Level = {
  id: 'intro-offset',
  name: {
    fa: 'صفحه‌بندی با LIMIT و OFFSET',
    en: 'Pagination with LIMIT and OFFSET',
    de: 'Paginierung mit LIMIT und OFFSET',
  },
  hint: {
    fa: 'اول با `ORDER BY name` مرتب کنید، بعد `LIMIT 2 OFFSET 2` دو ردیفِ بعدی را بگیرید (ردیف‌های ۳ و ۴).',
    en: 'Sort with `ORDER BY name` first, then take the next two rows with `LIMIT 2 OFFSET 2` (rows 3 and 4).',
    de: 'Zuerst mit `ORDER BY name` sortieren, dann mit `LIMIT 2 OFFSET 2` die nächsten zwei Zeilen nehmen (Zeilen 3 und 4).',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: `SELECT name FROM customers ORDER BY name LIMIT 2 OFFSET 2;`,
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['name'],
    rows: [['Barbara Liskov'], ['Edsger Dijkstra']],
    orderMatters: true,
    requires: ['select'],
  },
  challenges: [
    {
      id: 'page-three',
      name: { fa: 'صفحه‌ی سوم', en: 'Page three', de: 'Seite drei' },
      task: {
        fa: 'ردیف‌های چهارم و پنجمِ نام‌ها را برگردان: `ORDER BY name LIMIT 2 OFFSET 3`.',
        en: 'Return the 4th and 5th rows by name: `ORDER BY name LIMIT 2 OFFSET 3`.',
        de: 'Gib die vierte und fünfte Zeile (nach Name sortiert) zurück: `ORDER BY name LIMIT 2 OFFSET 3`.',
      },
      hint: {
        fa: 'با `ORDER BY name` نام‌ها مرتب می‌شوند و `OFFSET 3` از سه ردیف اول می‌گذرد — دو ردیف بعدی می‌آیند.',
        en: '`ORDER BY name` sorts the names and `OFFSET 3` skips the first three rows — the next two come out.',
        de: '`ORDER BY name` sortiert die Namen und `OFFSET 3` überspringt die ersten drei Zeilen — die nächsten zwei kommen heraus.',
      },
      solution: 'SELECT name FROM customers ORDER BY name LIMIT 2 OFFSET 3;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name'],
        rows: [['Edsger Dijkstra'], ['Grace Hopper']],
        orderMatters: true,
        requires: ['select'],
      },
    },
    {
      id: 'first-three-products',
      name: { fa: 'سه کالای اول', en: 'First three products', de: 'Die ersten drei Produkte' },
      task: {
        fa: 'سه نام اولِ کالاهای مرتب‌ش بر اساس نام را برگردان: `SELECT name FROM products ORDER BY name LIMIT 3`.',
        en: 'Return the first three product names sorted alphabetically: `SELECT name FROM products ORDER BY name LIMIT 3`.',
        de: 'Gib die ersten drei Produktnamen alphabetisch sortiert zurück: `SELECT name FROM products ORDER BY name LIMIT 3`.',
      },
      hint: {
        fa: 'این بار بدون OFFSET — فقط مرتب‌سازی و برش. حواست باشد `products` است نه `customers`.',
        en: 'No OFFSET this time — just sorting and slicing. Note it is `products`, not `customers`.',
        de: 'Diesmal ohne OFFSET — nur Sortierung und Schnitt. Achtung: `products`, nicht `customers`.',
      },
      solution: 'SELECT name FROM products ORDER BY name LIMIT 3;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name'],
        rows: [['Keyboard'], ['Monitor'], ['Mouse']],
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
          '## صفحه‌بندی: LIMIT کافی نیست',
          'فرض کنید ۱۰۰۰ مشتری دارید و می‌خواهید صفحه‌به‌صفحه (۲ نفری) نشان دهید. `LIMIT 2` همیشه **اولین** دو ردیف را می‌دهد — برای صفحهٔ دوم باید از ردیف‌های اول رد شوید:',
          '```sql',
          'SELECT name FROM customers ORDER BY name LIMIT 2 OFFSET 2;',
          '```',
          '> ⚠️ **قانون حیاتی:** صفحه‌بندی فقط با `ORDER BY`ِ قطعی معنی دارد. بدون مرتب‌سازی، «صفحهٔ دوم» هر بار می‌تواند ردیف‌های متفاوتی بدهد — همان بی‌ترتیبیِ level عیب‌یابی `debug-order-missing`.',
          '> 💡 فرمول صفحهٔ n با اندازهٔ صفحهٔ s: `LIMIT s OFFSET (n-1)*s`.',
        ],
        en: [
          '## Pagination: LIMIT alone is not enough',
          'Say you have 1000 customers and want to show them 2 per page. `LIMIT 2` always returns the **first** two rows — for page two you must skip the first rows:',
          '```sql',
          'SELECT name FROM customers ORDER BY name LIMIT 2 OFFSET 2;',
          '```',
          '> ⚠️ **Critical rule:** pagination only makes sense with a deterministic `ORDER BY`. Without sorting, "page two" can return different rows every time — the same undefined order as the `debug-order-missing` level.',
          '> 💡 Page n with page size s: `LIMIT s OFFSET (n-1)*s`.',
        ],
        de: [
          '## Paginierung: LIMIT allein reicht nicht',
          'Sagen wir, Sie haben 1000 Kunden und möchten sie 2 pro Seite anzeigen. `LIMIT 2` gibt immer die **ersten** zwei Zeilen zurück — für Seite zwei müssen Sie die ersten Zeilen überspringen:',
          '```sql',
          'SELECT name FROM customers ORDER BY name LIMIT 2 OFFSET 2;',
          '```',
          '> ⚠️ **Kritische Regel:** Paginierung nur mit deterministischem `ORDER BY` sinnvoll. Ohne Sortierung kann „Seite zwei“ jedes Mal andere Zeilen liefern — dieselbe undefinierte Reihenfolge wie im Level `debug-order-missing`.',
          '> 💡 Formel für Seite n bei Seitengröße s: `LIMIT s OFFSET (n-1)*s`.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'صفحهٔ دوم (ردیف‌های ۳ و ۴)ِ مشتری‌های مرتب‌شده بر اساس نام را با `LIMIT` و `OFFSET` برگردانید.'],
        en: ['## Challenge Objective', 'Return page two (rows 3 and 4) of the customers sorted by name, using `LIMIT` and `OFFSET`.'],
        de: ['## Ziel der Übung', 'Gib Seite zwei (Zeilen 3 und 4) der nach Name sortierten Kunden mit `LIMIT` und `OFFSET` zurück.'],
      },
    },
  ],
};

export const introLevels: Level[] = [
  selectAll,
  selectColumns,
  whereBasic,
  orderLimit,
  offsetPagination,
];
