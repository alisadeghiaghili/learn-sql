/**
 * DML — modifying data: INSERT, UPDATE, DELETE, and UPSERT.
 * Each solution performs the mutation then SELECTs to show the new state.
 * Fluently localized in Persian (fa), English (en), and German (de).
 */
import type { Level } from './types';

export const insertOne: Level = {
  id: 'dml-insert',
  name: {
    fa: 'درج یک ردیف (INSERT)',
    en: 'INSERT Single Row',
    de: 'Einzelne Zeile einfügen (INSERT)',
  },
  hint: {
    fa: 'کاربر `Ada` را با شناسه ۱ در جدول `users` درج کنید، سپس جدول را بخوانید.',
    en: 'Insert `Ada` with id 1 into `users`, then read the table.',
    de: 'Füge `Ada` mit ID 1 in `users` ein, dann die Tabelle lesen.',
  },
  schema: 'CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);',
  seed: '',
  solution: "INSERT INTO users (id, name) VALUES (1, 'Ada'); SELECT id, name FROM users;",
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['id', 'name'],
    rows: [[1, 'Ada']],
    orderMatters: false,
    requires: ['insert', 'select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## دستکاری داده‌ها با دستورات DML',
          'دستورات **DML (Data Manipulation Language)** محتوای ردیف‌ها را تغییر می‌دهند.',
          'دستور `INSERT INTO` ردیف‌های جدید به جدول اضافه می‌کند:',
          '```sql',
          "INSERT INTO users (id, name) VALUES (1, 'Ada');",
          '```',
          'همواره نام ستون‌های هدف را مشخص کنید تا در صورت تغییر ساختار جدول، کدهای شما دچار خطا نشوند.',
        ],
        en: [
          '## Data Manipulation Language (INSERT)',
          '**DML (Data Manipulation Language)** modifies the record dataset inside tables.',
          '`INSERT INTO` appends new records:',
          '```sql',
          "INSERT INTO users (id, name) VALUES (1, 'Ada');",
          '```',
          'Explicitly specifying destination column names protects your queries against future schema changes.',
        ],
        de: [
          '## Datenmanipulationssprache (INSERT)',
          '**DML (Data Manipulation Language)** modifiziert den Inhalt von Tabellenzeilen.',
          '`INSERT INTO` fügt neue Datensätze hinzu:',
          '```sql',
          "INSERT INTO users (id, name) VALUES (1, 'Ada');",
          '```',
          'Die explizite Angabe der Zielspalten schützt vor Fehlern bei zukünftigen Schemaänderungen.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'کاربری با شناسه ۱ و نام "Ada" در جدول `users` درج کرده و سپس ردیف‌های جدول را با `SELECT` برگردانید.',
        ],
        en: [
          '## Challenge Objective',
          'Insert Ada (id 1) into `users`, then return the updated table rows.',
        ],
        de: [
          '## Ziel der Übung',
          'Fügen Sie Ada (ID 1) in `users` ein und fragen Sie die Tabelle anschließend ab.',
        ],
      },
    },
  ],
};

export const insertMany: Level = {
  id: 'dml-insert-many',
  name: {
    fa: 'درج گروهی (Bulk INSERT)',
    en: 'Bulk Multi-row INSERT',
    de: 'Mehrere Zeilen einfügen (Bulk INSERT)',
  },
  hint: {
    fa: 'هر سه کاربر را در یک `INSERT` (با چند توپل مقدار) درج کنید، سپس به ترتیب `id` نمایش دهید.',
    en: 'In one `INSERT` (multi-value tuples) add all three users, then show them ordered by `id`.',
    de: 'Füge alle drei Benutzer in einem `INSERT` (Mehrwert-Tupel) ein, dann sortiert nach `id` ausgeben.',
  },
  schema: 'CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);',
  seed: '',
  solution:
    "INSERT INTO users (id, name) VALUES (1, 'Ada'), (2, 'Alan'), (3, 'Grace'); SELECT id, name FROM users ORDER BY id;",
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['id', 'name'],
    rows: [
      [1, 'Ada'],
      [2, 'Alan'],
      [3, 'Grace'],
    ],
    orderMatters: true,
    requires: ['insert', 'select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## بهینه‌سازی سرعت با درج گروهی',
          'به جای ارسال چند دستور `INSERT` جداگانه، می‌توانید چند ردیف را با کاما از هم جدا کرده و در قالب یک تراکنش واحد درج کنید:',
          '```sql',
          "INSERT INTO users (id, name) VALUES",
          "  (1, 'Ada'),",
          "  (2, 'Alan'),",
          "  (3, 'Grace');",
          '```',
          '> ⚡ **نکته عملکرد:** این روش به شدت سریع‌تر از اجرای تک‌تک دستورات است زیرا هزینه لاگ تراکنش را به حداقل می‌رساند.',
        ],
        en: [
          '## Optimizing Ingestion with Multi-row INSERT',
          'Rather than issuing separate sequential INSERT statements, comma-separate value tuples into a single command:',
          '```sql',
          "INSERT INTO users (id, name) VALUES",
          "  (1, 'Ada'),",
          "  (2, 'Alan'),",
          "  (3, 'Grace');",
          '```',
          '> ⚡ **Performance Note:** Bulk batching significantly minimizes transaction log overhead and disk sync latency.',
        ],
        de: [
          '## Performance-Optimierung durch Bulk-INSERT',
          'Statt einzelne INSERTs auszuführen, können Wertepaare kommagetrennt in einem einzigen Befehl übergeben werden:',
          '```sql',
          "INSERT INTO users (id, name) VALUES",
          "  (1, 'Ada'),",
          "  (2, 'Alan'),",
          "  (3, 'Grace');",
          '```',
          '> ⚡ **Performance-Tipp:** Dies ist drastisch schneller, da Transaktions- und Dateisystem-Overhead minimiert werden.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'هر سه کاربر (Ada, Alan, Grace) را در یک دستور `INSERT` واحد اضافه کرده و جدول را به ترتیب `id` نمایش دهید.',
        ],
        en: [
          '## Challenge Objective',
          'Insert Ada, Alan, and Grace within a single statement, returning all users ordered by `id`.',
        ],
        de: [
          '## Ziel der Übung',
          'Fügen Sie Ada, Alan und Grace in einer einzigen Anweisung ein und geben Sie die Tabelle sortiert nach `id` aus.',
        ],
      },
    },
  ],
};

export const update: Level = {
  id: 'dml-update',
  name: {
    fa: 'ویرایش داده‌ها (UPDATE)',
    en: 'UPDATE Records',
    de: 'Datensätze aktualisieren (UPDATE)',
  },
  hint: {
    fa: 'شهر `Ada` را با `UPDATE` به Paris تغییر دهید (فقط با شرط `WHERE name = \'Ada\'`)، سپس همه را بخوانید.',
    en: 'Change `Ada`\'s city to Paris with `UPDATE` (only with `WHERE name = \'Ada\'`), then read all rows.',
    de: 'Ändere Adas Stadt mit `UPDATE` auf Paris (nur mit `WHERE name = \'Ada\'`), dann alle Zeilen lesen.',
  },
  schema: 'CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, city TEXT);',
  seed: "INSERT INTO users VALUES (1, 'Ada', 'London'), (2, 'Alan', 'Manchester');",
  solution:
    "UPDATE users SET city = 'Paris' WHERE name = 'Ada'; SELECT name, city FROM users ORDER BY id;",
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['name', 'city'],
    rows: [
      ['Ada', 'Paris'],
      ['Alan', 'Manchester'],
    ],
    orderMatters: true,
    requires: ['update', 'select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## ویرایش ردیف‌ها با UPDATE',
          'دستور `UPDATE` مقادیر فیلدهای موجود را اصلاح می‌کند:',
          '```sql',
          "UPDATE users SET city = 'Paris' WHERE name = 'Ada';",
          '```',
          '> ⚠️ **خطر فاجعه‌بار:** هرگز شرط `WHERE` را فراموش نکنید! نبود `WHERE` باعث می‌شود تمام ردیف‌های جدول ویرایش شوند.',
        ],
        en: [
          '## Modifying Records with UPDATE',
          '`UPDATE` mutates existing column values in place:',
          '```sql',
          "UPDATE users SET city = 'Paris' WHERE name = 'Ada';",
          '```',
          '> ⚠️ **Critical Safety Rule:** Always double-check your `WHERE` predicate. Omitting it will blindly overwrite every row in the table.',
        ],
        de: [
          '## Datensätze ändern mit UPDATE',
          '`UPDATE` modifiziert bestehende Spaltenwerte:',
          '```sql',
          "UPDATE users SET city = 'Paris' WHERE name = 'Ada';",
          '```',
          '> ⚠️ **Wichtiger Sicherheitshinweis:** Vergessen Sie niemals die `WHERE`-Klausel, sonst werden ausnahmslos alle Zeilen überschrieben.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'شهر کاربری به نام Ada را به Paris تغییر داده و سپس نام و شهر تمام کاربران را به ترتیب `id` نمایش دهید.',
        ],
        en: [
          '## Challenge Objective',
          'Change Ada\'s city to Paris, then return `name` and `city` for all users ordered by `id`.',
        ],
        de: [
          '## Ziel der Übung',
          'Ändern Sie Adas Stadt auf Paris und geben Sie anschließend `name` und `city` aller Benutzer sortiert nach `id` aus.',
        ],
      },
    },
  ],
};

export const deleteRows: Level = {
  id: 'dml-delete',
  name: {
    fa: 'حذف ردیف‌ها (DELETE)',
    en: 'DELETE Records',
    de: 'Zeilen löschen (DELETE)',
  },
  hint: {
    fa: '`Alan` را با `DELETE` (با شرط `WHERE name = \'Alan\'`) حذف کنید، سپس باقیمانده را بخوانید.',
    en: 'Use `DELETE` (with `WHERE name = \'Alan\'`) to remove `Alan`, then read what remains.',
    de: 'Lösche `Alan` mit `DELETE` (mit `WHERE name = \'Alan\'`), dann den Rest lesen.',
  },
  schema: 'CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);',
  seed: "INSERT INTO users VALUES (1, 'Ada'), (2, 'Alan'), (3, 'Grace');",
  solution:
    "DELETE FROM users WHERE name = 'Alan'; SELECT name FROM users ORDER BY id;",
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['name'],
    rows: [
      ['Ada'],
      ['Grace'],
    ],
    orderMatters: true,
    requires: ['delete', 'select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## حذف گزینشی ردیف‌ها با DELETE',
          'دستور `DELETE FROM` ردیف‌هایی که با شرط مطابقت دارند را از جدول حذف می‌کند:',
          '```sql',
          "DELETE FROM users WHERE name = 'Alan';",
          '```',
          'درست مانند UPDATE، حذف بدون شرط کل جدول را پاک خواهد کرد.',
        ],
        en: [
          '## Removing Records with DELETE',
          '`DELETE FROM` removes records matching specific criteria:',
          '```sql',
          "DELETE FROM users WHERE name = 'Alan';",
          '```',
          'Like UPDATE, omitting the `WHERE` condition completely wipes the table.',
        ],
        de: [
          '## Zeilen löschen mit DELETE',
          '`DELETE FROM` entfernt Datensätze anhand einer Bedingung:',
          '```sql',
          "DELETE FROM users WHERE name = 'Alan';",
          '```',
          'Wie bei UPDATE leert das Weglassen der `WHERE`-Klausel die gesamte Tabelle.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'کاربری با نام Alan را از جدول حذف کرده و لیست کاربران باقی‌مانده را به ترتیب `id` نمایش دهید.',
        ],
        en: [
          '## Challenge Objective',
          'Delete Alan from `users`, then return the names of remaining users ordered by `id`.',
        ],
        de: [
          '## Ziel der Übung',
          'Löschen Sie Alan aus `users` und geben Sie die verbleibenden Namen sortiert nach `id` aus.',
        ],
      },
    },
  ],
};

export const upsert: Level = {
  id: 'dml-upsert',
  name: {
    fa: 'درج یا ویرایش هوشمند (UPSERT)',
    en: 'UPSERT (INSERT ... ON CONFLICT)',
    de: 'UPSERT (INSERT ... ON CONFLICT)',
  },
  hint: {
    fa: 'با `INSERT ... ON CONFLICT(id) DO UPDATE` دو بازدید جدید برای Ada اضافه کنید تا مجموع ۳ شود؛ سپس `name` و `visits` را بخوانید.',
    en: 'Use `INSERT ... ON CONFLICT(id) DO UPDATE` to add 2 new visits for Ada so the total becomes 3; then read `name` and `visits`.',
    de: 'Nutze `INSERT ... ON CONFLICT(id) DO UPDATE`, um Ada 2 neue Besuche hinzuzufügen, damit die Summe 3 wird; dann `name` und `visits` lesen.',
  },
  schema: 'CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, visits INTEGER);',
  seed: "INSERT INTO users VALUES (1, 'Ada', 1);",
  solution:
    "INSERT INTO users (id, name, visits) VALUES (1, 'Ada', 2) ON CONFLICT(id) DO UPDATE SET visits = visits + excluded.visits; SELECT name, visits FROM users;",
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['name', 'visits'],
    rows: [['Ada', 3]],
    orderMatters: false,
    requires: ['insert', 'select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## الگوی مدرن UPSERT در پایگاه‌داده',
          'یک عملیات **UPSERT (Insert or Update)** در صورت عدم وجود رکورد آن را درج می‌کند و در صورت تداخل کلید، آن را به‌روزرسانی می‌نماید:',
          '```sql',
          'INSERT INTO users (id, name, visits) VALUES (1, \'Ada\', 2)',
          'ON CONFLICT(id) DO UPDATE SET visits = visits + excluded.visits;',
          '```',
          'کلمه کلیدی `excluded` به مقادیری اشاره دارد که قصد درج آن‌ها را داشتید اما با تداخل مواجه شدند.',
        ],
        en: [
          '## Modern UPSERT Logic (INSERT ON CONFLICT)',
          'An **UPSERT** atomically inserts new rows or updates conflicting keys without race conditions:',
          '```sql',
          'INSERT INTO users (id, name, visits) VALUES (1, \'Ada\', 2)',
          'ON CONFLICT(id) DO UPDATE SET visits = visits + excluded.visits;',
          '```',
          'The `excluded` pseudo-table represents the proposed values that triggered the conflict.',
        ],
        de: [
          '## Moderne UPSERT-Logik (INSERT ON CONFLICT)',
          'Ein **UPSERT** fügt Zeilen atomar ein oder aktualisiert bestehende Schlüssel im Konfliktfall ohne Race Conditions:',
          '```sql',
          'INSERT INTO users (id, name, visits) VALUES (1, \'Ada\', 2)',
          'ON CONFLICT(id) DO UPDATE SET visits = visits + excluded.visits;',
          '```',
          'Die Pseudotabelle `excluded` enthält die Werte, deren Einfügen den Konflikt ausgelöst hat.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'تعداد بازدیدهای Ada را با UPSERT و با افزودن ۲ به تعداد قبلی افزایش دهید تا مجموع آن ۳ شود؛ سپس `name` و `visits` را نمایش دهید.',
        ],
        en: [
          '## Challenge Objective',
          'Upsert Ada with 2 additional visits so her total becomes 3; return `name` and `visits`.',
        ],
        de: [
          '## Ziel der Übung',
          'Erhöhen Sie Adas Besuche per UPSERT um 2 auf insgesamt 3 und geben Sie `name` und `visits` aus.',
        ],
      },
    },
  ],
};

/**
 * RETURNING: get the inserted rows back from the INSERT itself, no second
 * SELECT needed. Dialect note included (not available on MySQL 8.0).
 */
export const insertReturning: Level = {
  id: 'dml-returning',
  name: {
    fa: 'بازگرداندن ردیف‌های درج‌شده (RETURNING)',
    en: 'Return the inserted rows (RETURNING)',
    de: 'Eingefügte Zeilen zurückgeben (RETURNING)',
  },
  hint: {
    fa: 'بعد از VALUES clauses، `RETURNING id, name` بیاورید تا خودِ INSERT ردیف‌های ساخته‌شده را برگرداند.',
    en: 'Append `RETURNING id, name` after the VALUES clauses so the INSERT itself returns the created rows.',
    de: 'Hängen Sie nach den VALUES-Klauseln `RETURNING id, name` an, damit der INSERT selbst die erzeugten Zeilen zurückgibt.',
  },
  schema: 'CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL);',
  seed: '',
  solution: "INSERT INTO users (name) VALUES ('Ada'), ('Alan') RETURNING id, name;",
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['id', 'name'],
    rows: [
      [1, 'Ada'],
      [2, 'Alan'],
    ],
    orderMatters: false,
    requires: ['insert'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## RETURNING: یک رفت‌وبرگشت کمتر',
          'الگوی رایج تا امروز: INSERT، بعد SELECT جداگانه برای دیدن نتیجه. اما وقتی خودِ دستور می‌داند چه ردیف‌هایی ساخته (و با چه idهایی)، چرا دوباره بگردیم؟',
          '```sql',
          "INSERT INTO users (name) VALUES ('Ada') RETURNING id, name;",
          '```',
          '> 💡 `RETURNING` هر ستونی از ردیف‌های تحت تأثیر را برمی‌گرداند — برای UPDATE و DELETE هم کار می‌کند («چه ردیف‌هایی عوض شدند؟» بدون اسنپ‌شات قبل/بعد).',
          '> ⚠️ **نکتهٔ دیالکت:** SQLite (از ۳.۳۵)، PostgreSQL، SQL Server و Oracle دارند؛ **MySQL 8.0 ندارد** (MARIA DB دارد). کد portable باید این وابستگی را بداند.',
        ],
        en: [
          '## RETURNING: one round-trip less',
          'The pattern so far: INSERT, then a separate SELECT to see the result. But when the statement itself knows which rows it created (and with which ids), why search again?',
          '```sql',
          "INSERT INTO users (name) VALUES ('Ada') RETURNING id, name;",
          '```',
          '> 💡 `RETURNING` returns any column of the affected rows — it works with UPDATE and DELETE too ("which rows changed?" without before/after snapshots).',
          '> ⚠️ **Dialect note:** SQLite (since 3.35), PostgreSQL, SQL Server and Oracle have it; **MySQL 8.0 does not** (MariaDB does). Portable code must know this dependency.',
        ],
        de: [
          '## RETURNING: eine Round-Trip weniger',
          'Das bisherige Muster: INSERT, dann ein separates SELECT für das Ergebnis. Aber wenn die Anweisung selbst weiß, welche Zeilen sie erzeugt hat (und mit welchen IDs), warum noch einmal suchen?',
          '```sql',
          "INSERT INTO users (name) VALUES ('Ada') RETURNING id, name;",
          '```',
          '> 💡 `RETURNING` gibt beliebige Spalten der betroffenen Zeilen zurück — funktioniert auch mit UPDATE und DELETE („welche Zeilen haben sich geändert?“ ohne Vorher/Nachher-Snapshots).',
          '> ⚠️ **Dialekt-Hinweis:** SQLite (seit 3.35), PostgreSQL, SQL Server und Oracle haben es; **MySQL 8.0 nicht** (MariaDB schon). Portabler Code muss diese Abhängigkeit kennen.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'با یک `INSERT` چندمقداری، کاربران Ada و Alan را درج کنید و **خودِ دستور** ردیف‌های ساخته‌شده (`id` و `name`) را برگرداند.'],
        en: ['## Challenge Objective', 'Insert Ada and Alan with one multi-value `INSERT` and have **the statement itself** return the created rows (`id` and `name`).'],
        de: ['## Ziel der Übung', 'Fügen Sie Ada und Alan mit einem Mehrwerte-`INSERT` ein und lassen Sie **die Anweisung selbst** die erzeugten Zeilen (`id` und `name`) zurückgeben.'],
      },
    },
  ],
};

/**
 * Foreign keys in action: SQLite does not enforce them by default, the
 * PRAGMA turns enforcement on per connection, and ON DELETE CASCADE decides
 * what happens to children when a parent row dies.
 */
export const fkCascade: Level = {
  id: 'dml-fk-cascade',
  name: {
    fa: 'کلید خارجی، PRAGMA و CASCADE',
    en: 'Foreign keys, the PRAGMA, and CASCADE',
    de: 'Fremdschlüssel, das PRAGMA und CASCADE',
  },
  hint: {
    fa: 'اول `PRAGMA foreign_keys = ON;` (وگرنه SQLite قیود را اجرا نمی‌کند)، بعد `DELETE FROM authors WHERE id = 2;` و در پایان جدول `books` را بخوانید.',
    en: 'First `PRAGMA foreign_keys = ON;` (otherwise SQLite will not enforce the constraints), then `DELETE FROM authors WHERE id = 2;`, and finally read the `books` table.',
    de: 'Zuerst `PRAGMA foreign_keys = ON;` (sonst erzwingt SQLite die Bedingungen nicht), dann `DELETE FROM authors WHERE id = 2;` und zuletzt die Tabelle `books` lesen.',
  },
  schema: `
CREATE TABLE authors (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  author_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE CASCADE
);
`,
  seed: `
INSERT INTO authors (id, name) VALUES (1, 'Ada Lovelace'), (2, 'Alan Turing');
INSERT INTO books (id, author_id, title) VALUES
  (1, 1, 'Book A'),
  (2, 1, 'Book B'),
  (3, 2, 'Book C');
`,
  solution: `PRAGMA foreign_keys = ON;
DELETE FROM authors WHERE id = 2;
SELECT id, author_id, title FROM books;`,
  golfPar: 3,
  difficulty: 3,
  goal: {
    type: 'table',
    table: 'books',
    columns: ['id', 'author_id', 'title'],
    rows: [
      [1, 1, 'Book A'],
      [2, 1, 'Book B'],
    ],
    orderMatters: false,
    requires: ['pragma', 'delete'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## کلید خارجی چه قولی می‌دهد؟',
          '`FOREIGN KEY (author_id) REFERENCES authors(id)` یعنی: «هر `author_id` در `books` باید در `authors` وجود داشته باشد.» ردیف یتیم ممنوع.',
          '> ⚠️ **دام بزرگ SQLite:** برخلاف PostgreSQL و MySQL، SQLite این قیود را به‌صورت پیش‌فرض **اجرا نمی‌کند**! enforcement به‌ازای هر اتصال با `PRAGMA foreign_keys = ON;` روشن می‌شود. بدون آن، `INSERT` با `author_id = 99` بدون هیچ خطایی ردیف یتیم می‌سازد.',
          'اولین آزمایش‌تان همین باشد: بدون PRAGMA یک کتاب با `author_id = 99` درج کنید — هیچ خطایی نمی‌گیرید! بعد PRAGMA را روشن کنید و دوباره تلاش کنید: این‌بار خطای `FOREIGN KEY constraint failed` می‌گیرید. (اگر ردیف یتیم ساختید، بعداً پاکش کنید.)',
        ],
        en: [
          '## What does a foreign key promise?',
          '`FOREIGN KEY (author_id) REFERENCES authors(id)` means: "every `author_id` in `books` must exist in `authors`." Orphan rows are forbidden.',
          '> ⚠️ **The big SQLite trap:** unlike PostgreSQL and MySQL, SQLite does **not enforce** these constraints by default! Enforcement is per connection via `PRAGMA foreign_keys = ON;`. Without it, an `INSERT` with `author_id = 99` creates an orphan row with no error at all.',
          'Make that your first experiment: insert a book with `author_id = 99` without the PRAGMA — no error! Then turn the PRAGMA on and retry: now you get `FOREIGN KEY constraint failed`. (If you created an orphan row, delete it afterwards.)',
        ],
        de: [
          '## Was verspricht ein Fremdschlüssel?',
          '`FOREIGN KEY (author_id) REFERENCES authors(id)` bedeutet: „Jedes `author_id` in `books` muss in `authors` existieren.“ Verwaiste Zeilen sind verboten.',
          '> ⚠️ **Die große SQLite-Falle:** Anders als PostgreSQL und MySQL erzwingt SQLite diese Bedingungen standardmäßig **nicht**! Enforcement gilt pro Verbindung über `PRAGMA foreign_keys = ON;`. Ohne ihn erzeugt ein `INSERT` mit `author_id = 99` ohne Fehler eine verwaiste Zeile.',
          'Machen Sie das zum ersten Experiment: Buch mit `author_id = 99` ohne PRAGMA einfügen — kein Fehler! Dann PRAGMA einschalten und wiederholen: jetzt kommt `FOREIGN KEY constraint failed`. (Falls eine verwaiste Zeile entstand, danach löschen.)',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## وقتی والد حذف شد: CASCADE',
          'اگر ردیفی که دیگران به آن ارجاع می‌دهند حذف شود، سرنوشت فرزندان را شما تعیین می‌کنید:',
          '- `ON DELETE CASCADE`: فرزندان هم حذف می‌شوند (کتاب‌های نویسنده هم از قفسه کنار می‌روند).',
          '- `ON DELETE SET NULL`: کلید والد NULL می‌شود (کتاب می‌ماند، بی‌نویسنده).',
          '- `NO ACTION`/`RESTRICT` (پیش‌فرض): حذف والد ممنوع می‌شود.',
          'مأموریت: enforcement را روشن کنید، نویسندهٔ ۲ را حذف کنید و کتاب‌های باقی‌مانده را ببینید — کتاب «Book C» با CASCADE حذف می‌شود.',
        ],
        en: [
          '## When the parent dies: CASCADE',
          'If a row that others reference is deleted, you decide the children\u2019s fate:',
          '- `ON DELETE CASCADE`: the children are deleted too (the author\u2019s books leave the shelf as well).',
          '- `ON DELETE SET NULL`: the parent key becomes NULL (the book stays, authorless).',
          '- `NO ACTION`/`RESTRICT` (the default): deleting the parent is forbidden.',
          'Mission: turn enforcement on, delete author 2, and look at the remaining books — "Book C" disappears with CASCADE.',
        ],
        de: [
          '## Wenn der Elternteil stirbt: CASCADE',
          'Wird eine referenzierte Zeile gelöscht, bestimmen Sie das Schicksal der Kinder:',
          '- `ON DELETE CASCADE`: die Kinder werden mit gelöscht (die Bücher des Autors verlassen das Regal ebenfalls).',
          '- `ON DELETE SET NULL`: der Elternschlüssel wird NULL (das Buch bleibt, ohne Autor).',
          '- `NO ACTION`/`RESTRICT` (Standard): Löschen des Elternteils ist verboten.',
          'Auftrag: Enforcement einschalten, Autor 2 löschen und die verbleibenden Bücher ansehen — „Book C“ verschwindet mit CASCADE.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'با `PRAGMA foreign_keys = ON` enforcement را روشن کنید، نویسندهٔ شناسهٔ ۲ را حذف کنید، و سپس وضعیت نهایی جدول `books` را برگردانید.'],
        en: ['## Challenge Objective', 'Turn enforcement on with `PRAGMA foreign_keys = ON`, delete author id 2, and return the final state of the `books` table.'],
        de: ['## Ziel der Übung', 'Schalten Sie Enforcement mit `PRAGMA foreign_keys = ON` ein, löschen Sie Autor-ID 2 und geben Sie den Endzustand der Tabelle `books` zurück.'],
      },
    },
  ],
};

/**
 * The professional habit: preview the blast radius with SELECT (same WHERE)
 * before mutating, then mutate, then show the final state.
 */
export const selectFirstHabit: Level = {
  id: 'dml-select-first',
  name: {
    fa: 'عادت حرفه‌ای: SELECT قبل از UPDATE',
    en: 'The professional habit: SELECT before UPDATE',
    de: 'Die professionelle Gewohnheit: SELECT vor UPDATE',
  },
  hint: {
    fa: 'اول با همان `WHERE` ردیف‌های تحت تأثیر را SELECT کنید (پیش‌نمایش)، بعد UPDATE را بزنید، و در پایان وضعیت نهایی جدول را برگردانید.',
    en: 'First SELECT the affected rows with the same `WHERE` (preview), then run the UPDATE, and finally return the table\u2019s final state.',
    de: 'Wählen Sie zuerst die betroffenen Zeilen mit demselben `WHERE` (Vorschau), führen Sie dann das UPDATE aus und geben Sie zuletzt den Endzustand der Tabelle zurück.',
  },
  schema: `
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL
);
`,
  seed: `
INSERT INTO users (id, name, role) VALUES
  (1, 'Ada Lovelace', 'admin'),
  (2, 'Alan Turing', 'user'),
  (3, 'Grace Hopper', 'admin');
`,
  solution: `SELECT id, name, role FROM users WHERE role = 'admin';
UPDATE users SET role = 'user' WHERE role = 'admin';
SELECT id, name, role FROM users ORDER BY id;`,
  golfPar: 3,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['id', 'name', 'role'],
    rows: [
      [1, 'Ada Lovelace', 'user'],
      [2, 'Alan Turing', 'user'],
      [3, 'Grace Hopper', 'user'],
    ],
    orderMatters: true,
    requires: ['select', 'update'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## اول نگاه کن، بعد دست بزن',
          '`UPDATE` و `DELETE` تنها دستورهایی هستند که می‌توانند داده را **برگردان‌ناپذیر** خراب کنند. عادت حرفه‌ای‌ها همیشه سه‌مرحله‌ای است:',
          '```sql',
          "-- ۱. پیش‌نمایش: چه ردیف‌هایی تحت تأثیر قرار می‌گیرند؟",
          "SELECT id, name, role FROM users WHERE role = 'admin';",
          '-- ۲. تغییر',
          "UPDATE users SET role = 'user' WHERE role = 'admin';",
          '-- ۳. بررسی نهایی',
          'SELECT id, name, role FROM users ORDER BY id;',
          '```',
          '> 💡 اگر مرحلهٔ ۱ بیشتر از آنچه انتظار داشتید ردیف نشان داد، همان‌جا می‌فهمید — قبل از اینکه دیر شود. در محیط production این الگو را داخل تراکنش (`BEGIN`/`COMMIT`) هم می‌پیچند.',
          '> ⚠️ و هشدار همیشگی: `UPDATE` یا `DELETE` **بدون WHERE** یعنی کل جدول. این کوئری را فقط در sandbox تمرین کنید!',
        ],
        en: [
          '## Look first, then touch',
          '`UPDATE` and `DELETE` are the only statements that can irreversibly corrupt data. The professional habit is always three steps:',
          '```sql',
          "-- 1. Preview: which rows are affected?",
          "SELECT id, name, role FROM users WHERE role = 'admin';",
          '-- 2. Mutate',
          "UPDATE users SET role = 'user' WHERE role = 'admin';",
          '-- 3. Verify',
          'SELECT id, name, role FROM users ORDER BY id;',
          '```',
          '> 💡 If step 1 shows more rows than expected, you find out right there — before it is too late. In production this pattern is usually wrapped in a transaction (`BEGIN`/`COMMIT`) as well.',
          '> ⚠️ And the eternal warning: an `UPDATE` or `DELETE` **without WHERE** means the whole table. Practice this only in the sandbox!',
        ],
        de: [
          '## Erst schauen, dann anfassen',
          '`UPDATE` und `DELETE` sind die einzigen Anweisungen, die Daten unwiderruflich zerstören können. Die professionelle Gewohnheit ist immer dreistufig:',
          '```sql',
          '-- 1. Vorschau: welche Zeilen sind betroffen?',
          "SELECT id, name, role FROM users WHERE role = 'admin';",
          '-- 2. Ändern',
          "UPDATE users SET role = 'user' WHERE role = 'admin';",
          '-- 3. Prüfen',
          'SELECT id, name, role FROM users ORDER BY id;',
          '```',
          '> 💡 Wenn Schritt 1 mehr Zeilen zeigt als erwartet, erfahren Sie es sofort — bevor es zu spät ist. In Produktion wird dieses Muster meist zusätzlich in eine Transaktion (`BEGIN`/`COMMIT`) gewickelt.',
          '> ⚠️ Und die ewige Warnung: ein `UPDATE` oder `DELETE` **ohne WHERE** bedeutet die ganze Tabelle. Üben Sie das nur im Sandbox!',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'همهٔ کاربرانِ `admin` را به `user` تنزل دهید — اما با الگوی سه‌مرحله‌ای: پیش‌نمایش SELECT، بعد UPDATE، و در پایان وضعیت نهایی جدول را برگردانید.'],
        en: ['## Challenge Objective', 'Demote every `admin` user to `user` — but with the three-step pattern: SELECT preview, then UPDATE, and finally return the table\u2019s final state.'],
        de: ['## Ziel der Übung', 'Stufen Sie alle `admin`-Benutzer zu `user` herab — aber mit dem dreistufigen Muster: SELECT-Vorschau, dann UPDATE, und zuletzt den Endzustand der Tabelle zurückgeben.'],
      },
    },
  ],
};

export const dmlLevels: Level[] = [insertOne, insertMany, update, deleteRows, upsert, insertReturning, fkCascade, selectFirstHabit];
