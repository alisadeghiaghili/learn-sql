import type { Locale } from '../i18n';

export type TrilingualText = Record<Locale, string>;

export interface ConceptStep {
  heading: TrilingualText;
  body: TrilingualText;
}

export interface ConceptQuestion {
  prompt: TrilingualText;
  options: TrilingualText[];
  correctIndex: number;
  explanation: TrilingualText;
}

export interface ConceptLesson {
  id: string;
  title: TrilingualText;
  subtitle: TrilingualText;
  steps: ConceptStep[];
  questions: ConceptQuestion[];
}

export interface ConceptPlacement {
  lessonId: string;
  sequenceId: string;
  where: 'before' | 'after';
}

export const CONCEPT_PLACEMENTS: ConceptPlacement[] = [
  { lessonId: 'concept-what-is-sql', sequenceId: 'intro', where: 'before' },
  { lessonId: 'concept-tables-schema', sequenceId: 'intro', where: 'before' },
  { lessonId: 'concept-exec-order', sequenceId: 'intro', where: 'after' },
  { lessonId: 'concept-null-logic', sequenceId: 'filters', where: 'after' },
  { lessonId: 'concept-keys-fanout', sequenceId: 'joins', where: 'after' },
  { lessonId: 'concept-where-having', sequenceId: 'groups', where: 'after' },
  { lessonId: 'concept-btree-sargable', sequenceId: 'performance', where: 'before' },
  { lessonId: 'concept-acid-isolation', sequenceId: 'transactions', where: 'before' },
];

export const CONCEPT_LESSONS: ConceptLesson[] = [
  {
    id: 'concept-what-is-sql',
    title: {
      en: 'What Is SQL & Why Databases?',
      fa: 'SQL چیست و چرا از دیتابیس استفاده می‌کنیم؟',
      de: 'Was ist SQL & warum Datenbanken?',
    },
    subtitle: {
      en: 'Why software relies on relational databases instead of spreadsheets, and how SQL talks to them',
      fa: 'چرا نرم‌افزارها به‌جای فایل اکسل از دیتابیس رابطه‌ای استفاده می‌کنند و نقش SQL چیست',
      de: 'Warum Software relationale Datenbanken statt Tabellenkalkulationen nutzt und wie SQL funktioniert',
    },
    steps: [
      {
        heading: {
          en: '1. Why store data in a database instead of a spreadsheet or file?',
          fa: '۱. چرا داده‌ها را به‌جای فایل یا اکسل در دیتابیس نگه می‌داریم؟',
          de: '1. Warum Daten in einer Datenbank statt in einer Datei speichern?',
        },
        body: {
          en: 'Spreadsheets work for one person and a few thousand rows. Real applications need thousands of users reading and writing simultaneously, strict rules so bad data cannot slip in, crash recovery, and fast lookups across millions of rows — that is what a database management system (DBMS) provides.',
          fa: 'فایل‌های اکسل و CSV برای یک نفر و چند هزار ردیف کافی‌اند. اما نرم‌افزارهای واقعی به خواندن و نوشتن همزمان هزاران کاربر، قوانین سخت‌گیرانه برای جلوگیری از داده خراب، بازیابی پس از خطا و جستجوی سریع میان میلیون‌ها رکورد نیاز دارند؛ این دقیقاً کاری است که دیتابیس انجام می‌دهد.',
          de: 'Tabellenkalkulationen reichen für eine Person und einige tausend Zeilen. Echte Anwendungen brauchen gleichzeitigen Zugriff vieler Nutzer, strenge Datenregeln, Ausfallsicherheit und schnelle Suche über Millionen Zeilen — genau das leistet ein DBMS.',
        },
      },
      {
        heading: {
          en: '2. SQL is a declarative language',
          fa: '۲. SQL یک زبان اعلانی (Declarative) است',
          de: '2. SQL ist eine deklarative Sprache',
        },
        body: {
          en: 'SQL (Structured Query Language) is the standard language for asking questions and modifying data in relational databases (PostgreSQL, MySQL, SQLite, SQL Server). Unlike Python or Java, you describe WHAT result you want, and the database planner figures out HOW to fetch it efficiently.',
          fa: 'SQL زبان استاندارد برای پرس‌وجو و مدیریت داده در دیتابیس‌های رابطه‌ای (مثل PostgreSQL، MySQL و SQLite) است. برخلاف پایتون یا جاوا، در SQL فقط می‌گویید «چه نتیجه‌ای» می‌خواهید و موتور دیتابیس خودش تصمیم می‌گیرد «چطور» آن را سریع پیدا کند.',
          de: 'SQL (Structured Query Language) ist die Standardsprache für relationale Datenbanken (PostgreSQL, MySQL, SQLite, SQL Server). Anders als in Python oder Java beschreibt man WAS man möchte — der Datenbankplaner entscheidet WIE es effizient geladen wird.',
        },
      },
    ],
    questions: [
      {
        prompt: {
          en: 'Which statement best describes why a web application uses a relational database instead of a single CSV file?',
          fa: 'کدام گزینه بهترین دلیل استفاده یک اپلیکیشن از دیتابیس رابطه‌ای به‌جای یک فایل CSV است؟',
          de: 'Welche Aussage beschreibt am besten, warum eine Web-App eine relationale Datenbank statt einer CSV-Datei nutzt?',
        },
        options: [
          {
            en: 'Databases handle concurrent users, enforce data integrity, and search millions of rows fast',
            fa: 'دیتابیس دسترسی همزمان کاربران را مدیریت می‌کند، یکپارچگی داده را تضمین می‌کند و جستجوی سریع دارد',
            de: 'Datenbanken verwalten gleichzeitige Zugriffe, sichern Datenintegrität und suchen sehr schnell',
          },
          {
            en: 'CSV files cannot store text or numbers',
            fa: 'فایل‌های CSV نمی‌توانند متن یا عدد ذخیره کنند',
            de: 'CSV-Dateien können keinen Text oder Zahlen speichern',
          },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Concurrency control, integrity constraints, transactions, and indexes are the core reasons databases exist.',
          fa: 'مدیریت همزمانی، قیود یکپارچگی، تراکنش‌ها و ایندکس‌ها دلیل اصلی وجود دیتابیس‌ها هستند.',
          de: 'Nebenläufigkeitskontrolle, Integritätsregeln, Transaktionen und Indizes sind die Hauptgründe für Datenbanken.',
        },
      },
      {
        prompt: {
          en: 'What does it mean that SQL is a "declarative" language?',
          fa: 'اینکه می‌گوییم SQL یک زبان «اعلانی» (Declarative) است به چه معناست؟',
          de: 'Was bedeutet es, dass SQL eine „deklarative“ Sprache ist?',
        },
        options: [
          {
            en: 'You specify the desired result, and the database engine chooses the execution plan',
            fa: 'شما نتیجه مطلوب را توصیف می‌کنید و موتور دیتابیس روش و مسیر اجرا را انتخاب می‌کند',
            de: 'Man beschreibt das gewünschte Ergebnis und die Datenbank-Engine wählt den Ausführungsplan',
          },
          {
            en: 'You must manually write for-loops to scan every row on disk',
            fa: 'باید دستی حلقه for بنویسید تا تک‌تک ردیف‌ها را روی دیسک اسکن کنید',
            de: 'Man muss manuell Schleifen schreiben, um jede Zeile auf der Festplatte zu lesen',
          },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Because SQL is declarative, the query optimizer can automatically pick indexes and join algorithms for you.',
          fa: 'به‌خاطر اعلانی بودن SQL، بهینه‌ساز کوئری می‌تواند خودش بهترین ایندکس و الگوریتم اتصال را انتخاب کند.',
          de: 'Weil SQL deklarativ ist, kann der Query-Optimizer automatisch passende Indizes und Join-Strategien wählen.',
        },
      },
    ],
  },
  {
    id: 'concept-tables-schema',
    title: {
      en: 'Tables, Rows, Columns & Schema',
      fa: 'جدول، ردیف، ستون و اسکیما (Schema)',
      de: 'Tabellen, Zeilen, Spalten & Schema',
    },
    subtitle: {
      en: 'The building blocks of every relational database you will query',
      fa: 'بلوک‌های سازنده هر دیتابیس رابطه‌ای که قرار است روی آن کوئری بزنید',
      de: 'Die Grundbausteine jeder relationalen Datenbank',
    },
    steps: [
      {
        heading: {
          en: '1. Tables, rows, and columns',
          fa: '۱. جدول، ردیف و ستون',
          de: '1. Tabellen, Zeilen und Spalten',
        },
        body: {
          en: 'A relational database organizes data into Tables (e.g. customers, orders, products). Each Row (record) represents one entity (one customer), and each Column (field) represents one attribute (name, email, city) with a defined data type (TEXT, INTEGER, REAL).',
          fa: 'دیتابیس رابطه‌ای داده‌ها را در «جدول‌ها» (مثل customers و orders) مرتب می‌کند. هر «ردیف» (Row) نماینده یک موجودیت است (مثلاً یک مشتری) و هر «ستون» (Column) یک ویژگی از آن (مثل نام، ایمیل، شهر) با نوع داده مشخص است.',
          de: 'Eine relationale Datenbank gliedert Daten in Tabellen (z. B. customers, orders). Jede Zeile (Row) steht für ein Objekt (einen Kunden), jede Spalte (Column) für ein Attribut (Name, E-Mail, Stadt) mit festem Datentyp.',
        },
      },
      {
        heading: {
          en: '2. What is a Schema?',
          fa: '۲. اسکیما (Schema) چیست؟',
          de: '2. Was ist ein Schema?',
        },
        body: {
          en: 'The Schema is the blueprint of the database: the list of all tables, their columns, data types, keys, and constraints (like NOT NULL or UNIQUE). Splitting data into related tables (instead of one giant table) avoids repeating the same customer address on every single order.',
          fa: '«اسکیما» نقشه معماری دیتابیس است: فهرست تمام جدول‌ها، ستون‌ها، نوع داده‌ها، کلیدها و محدودیت‌ها (مثل NOT NULL یا UNIQUE). تقسیم داده‌ها بین چند جدول مرتبط جلوی تکرار اطلاعات (مثل تکرار آدرس مشتری در هر سفارش) را می‌گیرد.',
          de: 'Das Schema ist der Bauplan der Datenbank: alle Tabellen, Spalten, Datentypen, Schlüssel und Constraints (wie NOT NULL oder UNIQUE). Das Aufteilen in verknüpfte Tabellen vermeidet doppelte Daten.',
        },
      },
    ],
    questions: [
      {
        prompt: {
          en: 'In a `customers` table, what does a single row represent?',
          fa: 'در جدول `customers`، یک ردیف (Row) نماینده چیست؟',
          de: 'Wofür steht eine einzelne Zeile (Row) in einer `customers`-Tabelle?',
        },
        options: [
          { en: 'One individual customer record', fa: 'اطلاعات یک مشتری مشخص', de: 'Ein einzelner Kundendatensatz' },
          { en: 'One attribute shared by all customers, such as email', fa: 'یک ویژگی مشترک بین همه مشتریان، مثل ایمیل', de: 'Ein Attribut aller Kunden, z. B. E-Mail' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Rows are individual records (entities); columns are the attributes describing each record.',
          fa: 'ردیف‌ها رکوردهای مجزا هستند و ستون‌ها ویژگی‌هایی هستند که هر رکورد را توصیف می‌کنند.',
          de: 'Zeilen sind einzelne Datensätze; Spalten sind die Attribute jedes Datensatzes.',
        },
      },
      {
        prompt: {
          en: 'What is a database "schema"?',
          fa: '«اسکیما» (Schema) در دیتابیس چیست؟',
          de: 'Was ist ein Datenbank-„Schema“?',
        },
        options: [
          {
            en: 'The structural blueprint defining tables, columns, data types, and constraints',
            fa: 'نقشه ساختاری که جدول‌ها، ستون‌ها، نوع داده‌ها و قیود را تعریف می‌کند',
            de: 'Der Bauplan, der Tabellen, Spalten, Datentypen und Constraints festlegt',
          },
          {
            en: 'The temporary result returned by a SELECT query',
            fa: 'نتیجه موقتی که یک کوئری SELECT برمی‌گرداند',
            de: 'Das temporäre Ergebnis einer SELECT-Abfrage',
          },
        ],
        correctIndex: 0,
        explanation: {
          en: 'The schema panel on the left side of LearnSQL shows this blueprint live so you always know which tables and columns exist.',
          fa: 'پنل Schema در سمت چپ محیط LearnSQL همین نقشه را زنده نشان می‌دهد تا همیشه بدانید چه جدول‌ها و ستون‌هایی دارید.',
          de: 'Das Schema-Panel links in LearnSQL zeigt diesen Bauplan live an.',
        },
      },
    ],
  },
  {
    id: 'concept-exec-order',
    title: {
      en: 'Query Execution Order vs Writing Order',
      fa: 'ترتیب نوشتن در برابر ترتیب اجرای کوئری',
      de: 'Ausführungsreihenfolge vs. Schreibreihenfolge',
    },
    subtitle: {
      en: 'Why SQL evaluates FROM and WHERE before SELECT',
      fa: 'چرا SQL ابتدا FROM و WHERE را اجرا می‌کند و سپس سراغ SELECT می‌رود',
      de: 'Warum SQL FROM und WHERE vor SELECT auswertet',
    },
    steps: [
      {
        heading: {
          en: '1. Writing order is not execution order',
          fa: '۱. ترتیب نوشتن با ترتیب اجرا یکی نیست',
          de: '1. Schreibreihenfolge ist nicht Ausführungsreihenfolge',
        },
        body: {
          en: 'You write SELECT first, then FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT. The database engine evaluates them logically as: FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT.',
          fa: 'شما کوئری را با SELECT شروع می‌کنید، اما موتور دیتابیس آن را به ترتیب منطقی FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT اجرا می‌کند.',
          de: 'Man schreibt SELECT zuerst, doch die Datenbank wertet logisch in dieser Reihenfolge aus: FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT.',
        },
      },
      {
        heading: {
          en: '2. Why aliases fail in WHERE',
          fa: '۲. چرا نام مستعار (Alias) در WHERE کار نمی‌کند',
          de: '2. Warum Aliase in WHERE nicht funktionieren',
        },
        body: {
          en: 'Because WHERE runs before SELECT, column aliases created in SELECT do not exist yet when WHERE filters rows. ORDER BY runs after SELECT, so aliases work there.',
          fa: 'چون WHERE قبل از SELECT اجرا می‌شود، نام مستعاری که در SELECT تعریف کرده‌اید هنوز ساخته نشده است. اما ORDER BY بعد از SELECT اجرا می‌شود و می‌تواند از Alias استفاده کند.',
          de: 'Da WHERE vor SELECT läuft, existieren Spaltenaliase aus SELECT beim Filtern noch nicht. ORDER BY läuft nach SELECT und kennt die Aliase.',
        },
      },
    ],
    questions: [
      {
        prompt: {
          en: 'Which clause is evaluated first in a standard SELECT query?',
          fa: 'در یک کوئری SELECT استاندارد، کدام بخش از نظر منطقی زودتر اجرا می‌شود؟',
          de: 'Welche Klausel wird in einer Standard-SELECT-Abfrage logisch zuerst ausgewertet?',
        },
        options: [
          { en: 'SELECT', fa: 'SELECT', de: 'SELECT' },
          { en: 'FROM', fa: 'FROM', de: 'FROM' },
          { en: 'WHERE', fa: 'WHERE', de: 'WHERE' },
        ],
        correctIndex: 1,
        explanation: {
          en: 'The engine must locate the source tables in FROM before it can filter rows in WHERE or project columns in SELECT.',
          fa: 'موتور دیتابیس ابتدا باید جداول مبدا را در FROM مشخص کند و سپس روی ردیف‌ها فیلتر یا انتخاب ستون انجام دهد.',
          de: 'Die Engine muss zuerst die Quelltabellen in FROM bestimmen, bevor sie filtert oder Spalten projiziert.',
        },
      },
      {
        prompt: {
          en: 'Why does referencing a SELECT alias inside ORDER BY usually work while referencing it in WHERE fails?',
          fa: 'چرا استفاده از Alias تعریف‌شده در SELECT معمولاً در ORDER BY کار می‌کند ولی در WHERE خطا می‌دهد؟',
          de: 'Warum funktioniert ein SELECT-Alias meist in ORDER BY, scheitert aber in WHERE?',
        },
        options: [
          {
            en: 'ORDER BY is evaluated after SELECT, whereas WHERE runs before SELECT',
            fa: 'ORDER BY بعد از SELECT اجرا می‌شود، اما WHERE قبل از SELECT اجرا می‌شود',
            de: 'ORDER BY wird nach SELECT ausgewertet, WHERE hingegen davor',
          },
          {
            en: 'WHERE only supports numeric columns',
            fa: 'WHERE فقط از ستون‌های عددی پشتیبانی می‌کند',
            de: 'WHERE unterstützt nur numerische Spalten',
          },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Logical evaluation order determines which symbols are in scope for each clause.',
          fa: 'ترتیب منطقی اجرا تعیین می‌کند در هر مرحله چه ستون‌ها و نام‌های مستعاری در دسترس باشند.',
          de: 'Die logische Auswertungsreihenfolge bestimmt, welche Symbole in welcher Klausel sichtbar sind.',
        },
      },
    ],
  },
  {
    id: 'concept-null-logic',
    title: {
      en: 'Three-Valued Logic & NULL',
      fa: 'منطق سه‌ارزشی و رفتار NULL',
      de: 'Dreiwertige Logik & NULL',
    },
    subtitle: {
      en: 'Why NULL = NULL is UNKNOWN, not TRUE',
      fa: 'چرا NULL = NULL مقدار UNKNOWN برمی‌گرداند نه TRUE',
      de: 'Warum NULL = NULL UNKNOWN statt TRUE ergibt',
    },
    steps: [
      {
        heading: {
          en: '1. NULL means missing or unknown',
          fa: '۱. NULL یعنی مقدار نامعلوم یا غایب',
          de: '1. NULL bedeutet fehlend oder unbekannt',
        },
        body: {
          en: 'NULL is not zero and not an empty string. Comparing anything to NULL with =, !=, <, or > yields UNKNOWN. WHERE only keeps rows that evaluate to TRUE.',
          fa: 'NULL نه صفر است و نه رشته خالی. مقایسه هر مقداری با NULL با عملگرهای = یا != نتیجه UNKNOWN می‌دهد و WHERE فقط ردیف‌هایی را نگه می‌دارد که نتیجه شرط برایشان TRUE باشد.',
          de: 'NULL ist weder 0 noch ein leerer String. Jeder Vergleich mit =, !=, < oder > ergibt UNKNOWN. WHERE behält nur Zeilen mit TRUE.',
        },
      },
      {
        heading: {
          en: '2. Safe NULL checks and NOT IN traps',
          fa: '۲. بررسی امن NULL و دام NOT IN',
          de: '2. Sichere NULL-Prüfungen und die NOT-IN-Falle',
        },
        body: {
          en: 'Always use IS NULL or IS NOT NULL to test for missing values. Also watch out for NOT IN (subquery): if the subquery returns even one NULL, the whole predicate becomes UNKNOWN and returns zero rows.',
          fa: 'برای بررسی نبود مقدار همیشه از IS NULL یا IS NOT NULL استفاده کنید. همچنین در NOT IN اگر زیرکوئری حتی یک مقدار NULL برگرداند، کل شرط UNKNOWN می‌شود و هیچ ردیفی برنمی‌گردد.',
          de: 'Nutze immer IS NULL oder IS NOT NULL. Vorsicht bei NOT IN: liefert die Unterabfrage auch nur ein NULL, wird das gesamte Prädikat UNKNOWN und liefert 0 Zeilen.',
        },
      },
    ],
    questions: [
      {
        prompt: {
          en: 'What does `WHERE email = NULL` return in standard SQL?',
          fa: 'شرط `WHERE email = NULL` در SQL استاندارد چه نتیجه‌ای دارد؟',
          de: 'Was liefert `WHERE email = NULL` in Standard-SQL?',
        },
        options: [
          { en: 'All rows with missing email', fa: 'همه ردیف‌هایی که ایمیل ندارند', de: 'Alle Zeilen ohne E-Mail' },
          { en: 'Zero rows, because `= NULL` evaluates to UNKNOWN', fa: 'هیچ ردیفی، چون `= NULL` مقدار UNKNOWN می‌دهد', de: 'Keine Zeilen, da `= NULL` UNKNOWN ergibt' },
        ],
        correctIndex: 1,
        explanation: {
          en: 'Use `WHERE email IS NULL` to match rows where email is missing.',
          fa: 'برای پیدا کردن ردیف‌های فاقد ایمیل باید از `WHERE email IS NULL` استفاده کنید.',
          de: 'Verwende `WHERE email IS NULL`, um fehlende Werte zu finden.',
        },
      },
      {
        prompt: {
          en: 'Why can `x NOT IN (1, 2, NULL)` return an empty result set?',
          fa: 'چرا عبارت `x NOT IN (1, 2, NULL)` می‌تواند خروجی خالی برگرداند؟',
          de: 'Warum kann `x NOT IN (1, 2, NULL)` eine leere Ergebnismenge liefern?',
        },
        options: [
          {
            en: 'It expands to `x != 1 AND x != 2 AND x != NULL`, which is never TRUE',
            fa: 'به `x != 1 AND x != 2 AND x != NULL` باز می‌شود که هرگز TRUE نمی‌شود',
            de: 'Es entspricht `x != 1 AND x != 2 AND x != NULL`, was niemals TRUE wird',
          },
          {
            en: 'SQL forbids NULL inside parentheses',
            fa: 'SQL وجود NULL داخل پرانتز را ممنوع کرده است',
            de: 'SQL verbietet NULL in Klammern',
          },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Prefer `NOT EXISTS` or filter `IS NOT NULL` inside the subquery to avoid the NULL trap.',
          fa: 'برای دوری از این دام، از `NOT EXISTS` استفاده کنید یا NULLها را در زیرکوئری فیلتر کنید.',
          de: 'Nutze `NOT EXISTS` oder filtere NULLs in der Unterabfrage heraus.',
        },
      },
    ],
  },
  {
    id: 'concept-keys-fanout',
    title: {
      en: 'Keys, Cardinality & Join Fan-out',
      fa: 'کلیدها، کاردینالیتی و دام Fan-out در Join',
      de: 'Schlüssel, Kardinalität & Join-Fan-out',
    },
    subtitle: {
      en: 'Why joining 1:N tables can silently inflate SUM and COUNT',
      fa: 'چرا اتصال جدول‌های ۱ به چند می‌تواند SUM و COUNT را بی‌صدا چندبرابر کند',
      de: 'Warum 1:N-Joins SUM und COUNT unbemerkt aufblähen können',
    },
    steps: [
      {
        heading: {
          en: '1. Know the grain before you join',
          fa: '۱. قبل از Join دانه (Grain) هر جدول را بشناسید',
          de: '1. Kenne die Granularität vor dem Join',
        },
        body: {
          en: 'A Primary Key uniquely identifies one row; a Foreign Key points to it. Joining a 1-row customer to 5 orders produces 5 rows — that multiplication is called fan-out.',
          fa: 'کلید اصلی هر ردیف را یکتا مشخص می‌کند و کلید خارجی به آن اشاره دارد. اتصال یک مشتری به ۵ سفارش باعث تولید ۵ ردیف می‌شود؛ به این چندبرابر شدن ردیف‌ها Fan-out می‌گویند.',
          de: 'Ein Primärschlüssel identifiziert eine Zeile eindeutig; ein Fremdschlüssel verweist darauf. Ein Kunde mit 5 Bestellungen erzeugt 5 Zeilen — dieser Effekt heißt Fan-out.',
        },
      },
      {
        heading: {
          en: '2. Preventing double-counting',
          fa: '۲. جلوگیری از شمارش و جمع تکراری',
          de: '2. Doppelzählungen vermeiden',
        },
        body: {
          en: 'If you join orders to order_items and then run SUM(orders.shipping_fee), the shipping fee is added once per item instead of once per order. Aggregate each table to the target grain first (e.g. in a CTE) before joining.',
          fa: 'اگر جدول سفارش‌ها را به اقلام سفارش وصل کنید و روی هزینه ارسال سفارش SUM بزنید، هزینه ارسال به ازای هر کالا دوباره جمع می‌شود. قبل از Join، هر جدول را در یک CTE به سطح مناسب تجمیع کنید.',
          de: 'Summiert man nach einem Join mit Bestellpositionen die Versandkosten der Bestellung, werden sie pro Position gezählt. Aggregiere zuerst pro Ebene (z. B. in einer CTE).',
        },
      },
    ],
    questions: [
      {
        prompt: {
          en: 'Order #10 has shipping_fee = 5 and 3 items in order_items. What does `SUM(orders.shipping_fee)` return after joining orders to order_items?',
          fa: 'سفارش شماره ۱۰ هزینه ارسال ۵ دارد و شامل ۳ قلم کالا در order_items است. بعد از Join این دو جدول، `SUM(orders.shipping_fee)` چه عددی برمی‌گرداند؟',
          de: 'Bestellung #10 hat shipping_fee = 5 und 3 Positionen in order_items. Was liefert `SUM(orders.shipping_fee)` nach dem Join?',
        },
        options: [
          { en: '5', fa: '۵', de: '5' },
          { en: '15 (inflated 3x by fan-out)', fa: '۱۵ (۳ برابر شده بر اثر Fan-out)', de: '15 (3-fach aufgebläht durch Fan-out)' },
        ],
        correctIndex: 1,
        explanation: {
          en: 'Each of the 3 item rows repeats the parent order row, so shipping_fee = 5 is summed three times.',
          fa: 'چون ردیف سفارش به ازای هر ۳ کالا تکرار می‌شود، عدد ۵ سه بار جمع زده می‌شود.',
          de: 'Jede der 3 Positionszeilen wiederholt die Bestellzeile, daher wird 5 dreimal summiert.',
        },
      },
      {
        prompt: {
          en: 'What is the cleanest way to combine metrics from two different 1:N child tables (e.g. payments and shipments) for each order?',
          fa: 'تمیزترین راه برای ترکیب آمار دو جدول فرزند ۱ به چند مختلف (مثلاً پرداخت‌ها و مرسوله‌ها) برای هر سفارش چیست؟',
          de: 'Was ist der sauberste Weg, Kennzahlen aus zwei 1:N-Kindtabellen (z. B. Zahlungen und Lieferungen) pro Bestellung zu kombinieren?',
        },
        options: [
          {
            en: 'Join both child tables directly to orders in one flat query',
            fa: 'اتصال مستقیم هر دو جدول فرزند به orders در یک کوئری تخت',
            de: 'Beide Kindtabellen direkt in einer flachen Abfrage joinen',
          },
          {
            en: 'Pre-aggregate each child table by order_id in separate CTEs, then join',
            fa: 'تجمیع جداگانه هر جدول فرزند بر اساس order_id در CTEهای مجزا و سپس Join',
            de: 'Jede Kindtabelle zuerst per order_id in eigenen CTEs aggregieren und dann joinen',
          },
        ],
        correctIndex: 1,
        explanation: {
          en: 'Pre-aggregating reduces both sides to 1 row per order_id, eliminating Cartesian fan-out between child tables.',
          fa: 'پیش‌تجمیع باعث می‌شود هر دو طرف به یک ردیف به ازای هر order_id تبدیل شوند و ضرب دکارتی رخ ندهد.',
          de: 'Vorab-Aggregation reduziert beide Seiten auf 1 Zeile pro order_id und verhindert kartesisches Fan-out.',
        },
      },
    ],
  },
  {
    id: 'concept-where-having',
    title: {
      en: 'WHERE vs HAVING',
      fa: 'تفاوت WHERE و HAVING',
      de: 'WHERE vs. HAVING',
    },
    subtitle: {
      en: 'Filtering raw rows before grouping vs filtering groups after aggregation',
      fa: 'فیلتر ردیف‌های خام قبل از گروه‌بندی در برابر فیلتر گروه‌ها بعد از تجمیع',
      de: 'Rohe Zeilen vor der Gruppierung vs. Gruppen nach der Aggregation filtern',
    },
    steps: [
      {
        heading: {
          en: '1. WHERE filters individual rows',
          fa: '۱. WHERE ردیف‌های تکی را فیلتر می‌کند',
          de: '1. WHERE filtert einzelne Zeilen',
        },
        body: {
          en: 'WHERE runs before GROUP BY. It cannot use aggregate functions like COUNT(*) or SUM(amount), because groups do not exist yet.',
          fa: 'WHERE قبل از GROUP BY اجرا می‌شود و نمی‌تواند از توابع تجمیعی مثل COUNT یا SUM استفاده کند، چون هنوز گروهی تشکیل نشده است.',
          de: 'WHERE läuft vor GROUP BY und kann keine Aggregatfunktionen wie COUNT(*) oder SUM(amount) verwenden.',
        },
      },
      {
        heading: {
          en: '2. HAVING filters aggregated groups',
          fa: '۲. HAVING گروه‌های تجمیع‌شده را فیلتر می‌کند',
          de: '2. HAVING filtert aggregierte Gruppen',
        },
        body: {
          en: 'HAVING runs after GROUP BY. Put row-level filters (like status = "paid") in WHERE so fewer rows need to be grouped, and keep group-level filters (like COUNT(*) >= 5) in HAVING.',
          fa: 'HAVING بعد از GROUP BY اجرا می‌شود. شرط‌های سطح ردیف (مثل status = "paid") را در WHERE بگذارید تا حجم داده‌ی ورودی به گروه‌بندی کم شود، و شرط‌های سطح گروه (مثل COUNT(*) >= 5) را در HAVING.',
          de: 'HAVING läuft nach GROUP BY. Zeilenfilter gehören ins WHERE (weniger Arbeit beim Gruppieren), Gruppenfilter wie COUNT(*) >= 5 ins HAVING.',
        },
      },
    ],
    questions: [
      {
        prompt: {
          en: 'Where should `status = \'paid\'` go when counting paid orders per customer with at least 3 orders?',
          fa: 'وقتی می‌خواهیم مشتریان با حداقل ۳ سفارش پرداخت‌شده را پیدا کنیم، شرط `status = \'paid\'` باید کجا قرار بگیرد؟',
          de: 'Wohin gehört `status = \'paid\'`, wenn wir Kunden mit mindestens 3 bezahlten Bestellungen suchen?',
        },
        options: [
          { en: 'In WHERE, and `COUNT(*) >= 3` in HAVING', fa: 'در WHERE، و شرط `COUNT(*) >= 3` در HAVING', de: 'In WHERE, und `COUNT(*) >= 3` in HAVING' },
          { en: 'Both conditions inside HAVING', fa: 'هر دو شرط داخل HAVING', de: 'Beide Bedingungen in HAVING' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Filtering status in WHERE discards unpaid rows early before GROUP BY even runs.',
          fa: 'فیلتر کردن status در WHERE باعث می‌شود سفارش‌های پرداخت‌نشده قبل از گروه‌بندی حذف شوند.',
          de: 'Das Filtern von status im WHERE verwirft unbezahlte Zeilen bereits vor GROUP BY.',
        },
      },
      {
        prompt: {
          en: 'What happens if you write `WHERE SUM(total) > 100`?',
          fa: 'اگر بنویسید `WHERE SUM(total) > 100` چه اتفاقی می‌افتد؟',
          de: 'Was passiert bei `WHERE SUM(total) > 100`?',
        },
        options: [
          { en: 'It raises a SQL error because aggregates are not allowed in WHERE', fa: 'خطای SQL می‌دهد چون توابع تجمیعی در WHERE مجاز نیستند', de: 'SQL-Fehler, da Aggregate in WHERE nicht erlaubt sind' },
          { en: 'It automatically converts WHERE into HAVING', fa: 'به‌طور خودکار WHERE را به HAVING تبدیل می‌کند', de: 'WHERE wird automatisch in HAVING umgewandelt' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Aggregate predicates belong in HAVING (after GROUP BY).',
          fa: 'شرط‌های مبتنی بر توابع تجمیعی باید در HAVING نوشته شوند.',
          de: 'Aggregat-Prädikate gehören in HAVING (nach GROUP BY).',
        },
      },
    ],
  },
  {
    id: 'concept-btree-sargable',
    title: {
      en: 'B-Tree Indexes & Sargability',
      fa: 'ایندکس B-Tree و شرط‌های Sargable',
      de: 'B-Tree-Indizes & Sargability',
    },
    subtitle: {
      en: 'Why wrapping an indexed column in a function forces a full table scan',
      fa: 'چرا قرار دادن ستون ایندکس‌شده داخل تابع باعث Full Table Scan می‌شود',
      de: 'Warum Funktionen auf indizierten Spalten einen Full Table Scan erzwingen',
    },
    steps: [
      {
        heading: {
          en: '1. A B-Tree index is a sorted lookup tree',
          fa: '۱. ایندکس B-Tree یک ساختار مرتب‌شده برای جستجوی سریع است',
          de: '1. Ein B-Tree-Index ist ein sortierter Suchbaum',
        },
        body: {
          en: 'Like a phone book sorted by last name, a B-Tree index lets the engine jump directly to matching values in O(log N) time instead of scanning every row in O(N).',
          fa: 'مثل دفترچه تلفنی که بر اساس نام خانوادگی مرتب شده، ایندکس B-Tree به دیتابیس اجازه می‌دهد با پیچیدگی O(log N) مستقیم سراغ رکورد هدف برود، نه اینکه کل جدول را اسکن کند.',
          de: 'Wie ein sortiertes Telefonbuch ermöglicht ein B-Tree-Index direkten Zugriff in O(log N) statt eines vollständigen Scans in O(N).',
        },
      },
      {
        heading: {
          en: '2. Keep predicates Sargable',
          fa: '۲. شرط‌ها را Sargable بنویسید',
          de: '2. Prädikate sargable halten',
        },
        body: {
          en: 'Writing `WHERE strftime("%Y", created_at) = "2026"` hides the raw column inside a function, so the planner cannot use an index on created_at. Rewrite it as a range: `created_at >= "2026-01-01" AND created_at < "2027-01-01"`.',
          fa: 'نوشتن `WHERE strftime("%Y", created_at) = "2026"` ستون را داخل تابع پنهان می‌کند و مانع استفاده از ایندکس می‌شود. به‌جای آن از بازه مستقیم `created_at >= "2026-01-01" AND created_at < "2027-01-01"` استفاده کنید.',
          de: '`WHERE strftime("%Y", created_at) = "2026"` versteckt die Spalte in einer Funktion und verhindert die Indexnutzung. Besser ist ein Bereich: `created_at >= "2026-01-01" AND created_at < "2027-01-01"`.',
        },
      },
    ],
    questions: [
      {
        prompt: {
          en: 'Given an index on `orders(created_at)`, which predicate can use the B-Tree index directly?',
          fa: 'با فرض وجود ایندکس روی `orders(created_at)`، کدام شرط می‌تواند مستقیم از ایندکس B-Tree استفاده کند؟',
          de: 'Bei einem Index auf `orders(created_at)` — welches Prädikat kann den B-Tree-Index direkt nutzen?',
        },
        options: [
          { en: '`WHERE created_at >= \'2026-01-01\' AND created_at < \'2026-02-01\'`', fa: '`WHERE created_at >= \'2026-01-01\' AND created_at < \'2026-02-01\'`', de: '`WHERE created_at >= \'2026-01-01\' AND created_at < \'2026-02-01\'`' },
          { en: '`WHERE substr(created_at, 1, 7) = \'2026-01\'`', fa: '`WHERE substr(created_at, 1, 7) = \'2026-01\'`', de: '`WHERE substr(created_at, 1, 7) = \'2026-01\'`' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Range comparisons on the bare indexed column are sargable; wrapping the column in `substr()` prevents a normal B-Tree lookup.',
          fa: 'مقایسه بازه‌ای روی خود ستون Sargable است؛ اما قرار دادن ستون داخل `substr()` مانع جستجوی مستقیم در B-Tree می‌شود.',
          de: 'Bereichsvergleiche auf der rohen Spalte sind sargable; `substr()` auf der Spalte verhindert die normale Indexsuche.',
        },
      },
      {
        prompt: {
          en: 'Why shouldn\'t you add an index to every single column in a table?',
          fa: 'چرا نباید روی تک‌تک ستون‌های یک جدول ایندکس ساخت؟',
          de: 'Warum sollte man nicht jede einzelne Spalte einer Tabelle indizieren?',
        },
        options: [
          {
            en: 'Every INSERT, UPDATE, and DELETE must also maintain each index, slowing writes and consuming disk space',
            fa: 'هر INSERT، UPDATE و DELETE باید تمام ایندکس‌ها را هم به‌روزرسانی کند که سرعت نوشتن را کم و فضا را اشغال می‌کند',
            de: 'Jedes INSERT, UPDATE und DELETE muss jeden Index mitpflegen, was Schreibvorgänge verlangsamt und Speicher kostet',
          },
          {
            en: 'SQLite only allows one index per table',
            fa: 'SQLite فقط اجازه یک ایندکس برای هر جدول را می‌دهد',
            de: 'SQLite erlaubt nur einen Index pro Tabelle',
          },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Indexes trade write speed and storage for faster reads — create them purposefully for real query patterns.',
          fa: 'ایندکس‌ها سرعت خواندن را به قیمت کندتر شدن نوشتن و مصرف فضا بالا می‌برند؛ پس فقط بر اساس الگوی واقعی کوئری‌ها ایندکس بسازید.',
          de: 'Indizes beschleunigen Lesezugriffe auf Kosten von Schreibgeschwindigkeit und Speicherplatz.',
        },
      },
    ],
  },
  {
    id: 'concept-acid-isolation',
    title: {
      en: 'ACID & Transaction Isolation',
      fa: 'تضمین‌های ACID و ایزولاسیون تراکنش',
      de: 'ACID & Transaktionsisolation',
    },
    subtitle: {
      en: 'Atomicity, Consistency, Isolation, Durability — and why concurrent writes clash',
      fa: 'اتمیک بودن، سازگاری، ایزولاسیون، پایداری و دلیل تداخل نوشتن‌های همزمان',
      de: 'Atomicity, Consistency, Isolation, Durability — und warum parallele Schreibzugriffe kollidieren',
    },
    steps: [
      {
        heading: {
          en: '1. All-or-nothing with BEGIN / COMMIT / ROLLBACK',
          fa: '۱. همه یا هیچ با BEGIN / COMMIT / ROLLBACK',
          de: '1. Alles oder nichts mit BEGIN / COMMIT / ROLLBACK',
        },
        body: {
          en: 'Atomicity guarantees that a multi-step operation (like debiting account A and crediting account B) either succeeds completely on COMMIT or leaves zero trace on ROLLBACK.',
          fa: 'اصل Atomicity تضمین می‌کند یک عملیات چندمرحله‌ای (مثل برداشت از حساب A و واریز به حساب B) یا به‌طور کامل با COMMIT ثبت می‌شود یا با ROLLBACK هیچ اثری باقی نمی‌گذارد.',
          de: 'Atomicity garantiert, dass mehrstufige Operationen (z. B. Abbuchung + Gutschrift) entweder komplett per COMMIT gelten oder per ROLLBACK spurlos zurückgerollt werden.',
        },
      },
      {
        heading: {
          en: '2. Isolation protects against concurrency bugs',
          fa: '۲. ایزولاسیون جلوی خطاهای همزمانی را می‌گیرد',
          de: '2. Isolation schützt vor Nebenläufigkeitsfehlern',
        },
        body: {
          en: 'Without proper isolation, two transactions reading the same balance and updating it can cause a Lost Update, where one transaction silently overwrites the other\'s change.',
          fa: 'بدون ایزولاسیون مناسب، اگر دو تراکنش همزمان یک موجودی را بخوانند و تغییر دهند، خطای Lost Update رخ می‌دهد و تغییر یکی به‌طور خاموش روی دیگری بازنویسی می‌شود.',
          de: 'Ohne passende Isolation können zwei parallele Transaktionen ein Lost Update verursachen, bei dem eine Änderung die andere überschreibt.',
        },
      },
    ],
    questions: [
      {
        prompt: {
          en: 'Which ACID property guarantees that a failed transfer does not leave money deducted from one account without crediting the other?',
          fa: 'کدام ویژگی ACID تضمین می‌کند در یک انتقال وجه ناموفق، پول از یک حساب کم نشود بدون اینکه به حساب دیگر واریز شود؟',
          de: 'Welche ACID-Eigenschaft garantiert, dass bei einer fehlgeschlagenen Überweisung kein Geld „verschwindet“?',
        },
        options: [
          { en: 'Atomicity', fa: 'Atomicity (اتمیک بودن)', de: 'Atomicity (Atomarität)' },
          { en: 'Durability', fa: 'Durability (پایداری)', de: 'Durability (Dauerhaftigkeit)' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Atomicity treats the entire transaction as a single indivisible unit: all statements commit together or roll back together.',
          fa: 'Atomicity کل تراکنش را یک واحد تجزیه‌ناپذیر در نظر می‌گیرد: یا همه دستورات با هم ثبت می‌شوند یا همه با هم برگردانده می‌شوند.',
          de: 'Atomicity behandelt die gesamte Transaktion als unteilbare Einheit.',
        },
      },
      {
        prompt: {
          en: 'What is a "Lost Update" anomaly?',
          fa: 'خطای «Lost Update» (به‌روزرسانی گمشده) چیست؟',
          de: 'Was ist eine „Lost Update“-Anomalie?',
        },
        options: [
          {
            en: 'Two concurrent transactions read the same value and the second write silently overwrites the first',
            fa: 'دو تراکنش همزمان یک مقدار را می‌خوانند و نوشتن دومی به‌طور خاموش تغییر اولی را پاک می‌کند',
            de: 'Zwei parallele Transaktionen lesen denselben Wert und der zweite Schreibvorgang überschreibt den ersten',
          },
          {
            en: 'Forgetting to include a WHERE clause in an UPDATE statement',
            fa: 'فراموش کردن بند WHERE در دستور UPDATE',
            de: 'Das Vergessen der WHERE-Klausel in einem UPDATE',
          },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Lost updates happen under weak concurrency control when read-modify-write cycles overlap without locking or atomic SQL updates.',
          fa: 'وقتی چرخه‌های خواندن-تغییر-نوشتن بدون قفل‌گذاری یا آپدیت اتمیک همپوشانی دارند، Lost Update اتفاق می‌افتد.',
          de: 'Lost Updates entstehen, wenn parallele Read-Modify-Write-Zyklen ohne Sperren oder atomare Updates überlappen.',
        },
      },
    ],
  },
];

export function getConceptLesson(id: string): ConceptLesson | undefined {
  return CONCEPT_LESSONS.find((lesson) => lesson.id === id);
}

export function getConceptsForSequence(
  sequenceId: string,
  where: 'before' | 'after',
): ConceptLesson[] {
  return CONCEPT_PLACEMENTS.filter((p) => p.sequenceId === sequenceId && p.where === where)
    .map((p) => getConceptLesson(p.lessonId))
    .filter((l): l is ConceptLesson => l !== undefined);
}
