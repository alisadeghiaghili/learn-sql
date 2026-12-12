/**
 * Dialect tour — the same three jobs (string building, date formatting,
 * auto-increment keys) solved in SQLite, with the MySQL/PostgreSQL/SQL
 * Server equivalents shown in the dialogs. The goal is portable instinct:
 * know that these things differ, and know where to look.
 */

import { shopSchema, shopSeed } from './shopSchema';
import type { Level } from './types';

/**
 * D1 — string concatenation: `||` vs CONCAT().
 */
export const dialectStrings: Level = {
  id: 'dialect-strings',
  name: {
    fa: 'تور دیالکت ۱: الحاق رشته (|| در برابر CONCAT)',
    en: 'Dialect tour 1: string concatenation (|| vs CONCAT)',
    de: 'Dialekt-Tour 1: Verkettung von Zeichen (|| vs CONCAT)',
  },
  hint: {
    fa: 'در SQLite الحاق با `||` انجام می‌شود: `name || \' (\' || city || \')\'`.',
    en: 'In SQLite, concatenate with `||`: `name || \' (\' || city || \')\'`.',
    de: 'In SQLite wird mit `||` verkettet: `name || \' (\' || city || \')\'`.',
  },
  schema: `
CREATE TABLE people (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL
);
`,
  seed: `
INSERT INTO people (id, name, city) VALUES
  (1, 'Ada Lovelace', 'London'),
  (2, 'Alan Turing', 'Manchester');
`,
  solution: `SELECT name || ' (' || city || ')' AS label
FROM people
ORDER BY id;`,
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['label'],
    rows: [['Ada Lovelace (London)'], ['Alan Turing (Manchester)']],
    orderMatters: true,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## یک کار، سه نحو',
          '«نام را با شهر در پرانتز بساز» — در SQLite (و PostgreSQL و Oracle) با اپراتور `||`:',
          '```sql',
          "SELECT name || ' (' || city || ')' FROM people;",
          '```',
          'در **MySQL** همان کار `CONCAT(name, \' (\', city, \')\')` است و اپراتور `||` به‌صورت پیش‌فرض *یا* عملگر منطقی OR است (مگر با `PIPES_AS_CONCAT`)! در **SQL Server** هم `CONCAT(...)` یا `+` (با مراقبت از NULLها).',
          '> 💡 درس: اپراتورها و توابع پایه بین دیالکت‌ها یکسان نیستند. کد portable یا از `CONCAT` استفاده می‌کند (که در PostgreSQL از نسخه ۱۴ هم هست) یا لایهٔ سازگاری دارد.',
        ],
        en: [
          '## One job, three syntaxes',
          '"Build name with city in parentheses" — in SQLite (and PostgreSQL and Oracle) that is the `||` operator:',
          '```sql',
          "SELECT name || ' (' || city || ')' FROM people;",
          '```',
          'In **MySQL** the same job is `CONCAT(name, \' (\', city, \')\')`, and `||` defaults to the logical OR operator (unless `PIPES_AS_CONCAT` is on)! **SQL Server** uses `CONCAT(...)` or `+` (mind the NULLs).',
          '> 💡 Lesson: base operators and functions differ across dialects. Portable code either uses `CONCAT` (also in PostgreSQL since 14) or a compatibility layer.',
        ],
        de: [
          '## Eine Aufgabe, drei Syntaxe',
          '„Name mit Stadt in Klammern bauen“ — in SQLite (und PostgreSQL und Oracle) ist das der `||`-Operator:',
          '```sql',
          "SELECT name || ' (' || city || ')' FROM people;",
          '```',
          'In **MySQL** ist dieselbe Aufgabe `CONCAT(name, \' (\', city, \')\')`, und `||` ist standardmäßig der logische ODER-Operator (außer bei `PIPES_AS_CONCAT`)! **SQL Server** nutzt `CONCAT(...)` oder `+` (Achtung vor NULL).',
          '> 💡 Lektion: Basisoperatoren und -funktionen unterscheiden sich zwischen Dialekten. Portabler Code nutzt entweder `CONCAT` (ab PostgreSQL 14 auch dort) oder eine Kompatibilitätsschicht.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'برای هر شخص، برچسب `نام (شهر)` را با اپراتور الحاق SQLite بسازید و در ستون `label` برگردانید.'],
        en: ['## Challenge Objective', 'For each person build the label `name (city)` with the SQLite concatenation operator and return it in a `label` column.'],
        de: ['## Ziel der Übung', 'Bauen Sie pro Person das Label `name (stadt)` mit dem SQLite-Verkettungsoperator und geben Sie es in der Spalte `label` zurück.'],
      },
    },
  ],
};

/**
 * D2 — date formatting: strftime vs DATE_FORMAT vs to_char vs FORMAT.
 */
export const dialectDates: Level = {
  id: 'dialect-dates',
  name: {
    fa: 'تور دیالکت ۲: قالب‌بندی تاریخ',
    en: 'Dialect tour 2: date formatting',
    de: 'Dialekt-Tour 2: Datum formatieren',
  },
  hint: {
    fa: 'در SQLite `strftime(\'%Y/%m\', order_date)`؛ ماسک‌های بقیه دیالکت‌ها متفاوت‌اند — در مودال مقایسه‌شان را دیدید.',
    en: 'In SQLite use `strftime(\'%Y/%m\', order_date)`; the other dialects use different masks — compare them in the modal.',
    de: 'In SQLite nutzen Sie `strftime(\'%Y/%m\', order_date)`; andere Dialekte haben andere Masken — Vergleich im Modal.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: `SELECT id, strftime('%Y/%m', order_date) AS ym
FROM orders
ORDER BY id;`,
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['id', 'ym'],
    rows: [
      [1, '2024/01'],
      [2, '2024/02'],
      [3, '2024/02'],
      [4, '2024/03'],
      [5, '2024/03'],
      [6, '2024/04'],
      [7, '2024/04'],
      [8, '2024/05'],
      [9, '2024/05'],
      [10, '2024/06'],
    ],
    orderMatters: true,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## یک تاریخ، چهار ماسک',
          '«تاریخ را به‌شکل سال/ماه بنویس» در دیالکت‌های مختلف:',
          '- SQLite: `strftime(\'%Y/%m\', order_date)`',
          '- MySQL: `DATE_FORMAT(order_date, \'%Y/%m\')`',
          '- PostgreSQL: `to_char(order_date, \'YYYY/MM\')`',
          '- SQL Server: `FORMAT(order_date, \'yyyy/MM\')`',
          '> ⚠️ خطرناک‌ترین بخش: ماسک‌ها **قابل‌تعویض نیستند** — `%m` در MySQL/SQLite یعنی ماه، ولی در PostgreSQL ماه `MM` است و دقیقه `MI`! اگر ماسک را کپی‌پیست کنید بدون اینکه بدانید، خروجی ساکتاً خراب می‌شود.',
        ],
        en: [
          '## One date, four masks',
          '"Write the date as year/month" across dialects:',
          '- SQLite: `strftime(\'%Y/%m\', order_date)`',
          '- MySQL: `DATE_FORMAT(order_date, \'%Y/%m\')`',
          '- PostgreSQL: `to_char(order_date, \'YYYY/MM\')`',
          '- SQL Server: `FORMAT(order_date, \'yyyy/MM\')`',
          '> ⚠️ The dangerous part: the masks are **not interchangeable** — `%m` means month in MySQL/SQLite, but in PostgreSQL the month is `MM` and the minute is `MI`, an easy mix-up! Copy-pasting a mask you do not understand silently corrupts output.',
        ],
        de: [
          '## Ein Datum, vier Masken',
          '„Datum als Jahr/Monat schreiben“ über Dialekte hinweg:',
          '- SQLite: `strftime(\'%Y/%m\', order_date)`',
          '- MySQL: `DATE_FORMAT(order_date, \'%Y/%m\')`',
          '- PostgreSQL: `to_char(order_date, \'YYYY/MM\')`',
          '- SQL Server: `FORMAT(order_date, \'yyyy/MM\')`',
          '> ⚠️ Der gefährliche Teil: die Masken sind **nicht austauschbar** — `%m` heißt in MySQL/SQLite Monat, aber in PostgreSQL ist `MM` der Monat und `MI` die Minute, eine leichte Verwechslung! Wer eine unverstandene Mask kopiert, zerstört still die Ausgabe.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'برای هر سفارش، شناسه و سال/ماه تاریخش (با `/`) را با `strftime` برگردانید.'],
        en: ['## Challenge Objective', 'For each order return the id and its year/month (with `/`) using `strftime`.'],
        de: ['## Ziel der Übung', 'Gib pro Bestellung die ID und ihr Jahr/Monat (mit `/`) mit `strftime` zurück.'],
      },
    },
  ],
};

/**
 * D3 — auto-increment keys: INTEGER PRIMARY KEY vs AUTO_INCREMENT vs
 * SERIAL/IDENTITY.
 */
export const dialectAutoinc: Level = {
  id: 'dialect-autoinc',
  name: {
    fa: 'تور دیالکت ۳: کلید خودافزا',
    en: 'Dialect tour 3: auto-increment keys',
    de: 'Dialekt-Tour 3: Auto-Inkrement-Schlüssel',
  },
  hint: {
    fa: 'در SQLite کافی است `id INTEGER PRIMARY KEY` بنویسید — همان rowid خودافزاست. بعد بدون ذکر id درج کنید.',
    en: 'In SQLite just write `id INTEGER PRIMARY KEY` — that is the auto-assigned rowid. Then insert without mentioning id.',
    de: 'In SQLite genügt `id INTEGER PRIMARY KEY` — das ist der automatisch vergebene rowid. Danach ohne Angabe der id einfügen.',
  },
  schema: '',
  seed: '',
  solution: `CREATE TABLE logs (
  id INTEGER PRIMARY KEY,
  msg TEXT NOT NULL
);
INSERT INTO logs (msg) VALUES ('a'), ('b');
SELECT id, msg FROM logs;`,
  golfPar: 3,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['id', 'msg'],
    rows: [
      [1, 'a'],
      [2, 'b'],
    ],
    orderMatters: false,
    requires: ['create', 'insert', 'select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## کلید خودافزا، سه اسم',
          '«ستونی که خودبه‌خود عدد بعدی را می‌گیرد» در هر دیالکت اسم و نحو خودش را دارد:',
          '- SQLite: `id INTEGER PRIMARY KEY` — همین! (معادل rowid؛ کلیدواژهٔ `AUTOINCREMENT` فقط جلوگیری از استفادهٔ مجدد شماره‌ها را اضافه می‌کند و معمولاً لازم نیست.)',
          '- MySQL: `id INT AUTO_INCREMENT PRIMARY KEY`',
          '- PostgreSQL: `id GENERATED ALWAYS AS IDENTITY` (یا قدیمی‌تر: `SERIAL`)',
          '- SQL Server: `id INT IDENTITY(1,1)`',
          '> 💡 در SQLite چون `INTEGER PRIMARY KEY` خودِ rowid است، درج بدون id یعنی «شمارهٔ بعدی را بگیر» — دقیقاً همان چیزی که این مرحله از شما می‌خواهد.',
        ],
        en: [
          '## Auto-increment keys, three names',
          '"The column that takes the next number by itself" has its own name and syntax in every dialect:',
          '- SQLite: `id INTEGER PRIMARY KEY` — that is it! (It is the rowid; the `AUTOINCREMENT` keyword only prevents number reuse and is usually unnecessary.)',
          '- MySQL: `id INT AUTO_INCREMENT PRIMARY KEY`',
          '- PostgreSQL: `id GENERATED ALWAYS AS IDENTITY` (older: `SERIAL`)',
          '- SQL Server: `id INT IDENTITY(1,1)`',
          '> 💡 Because `INTEGER PRIMARY KEY` *is* the rowid in SQLite, inserting without an id means "take the next number" — exactly what this level asks of you.',
        ],
        de: [
          '## Auto-Inkrement-Schlüssel, drei Namen',
          '„Die Spalte, die selbst die nächste Zahl vergibt“ hat in jedem Dialekt einen eigenen Namen und eine eigene Syntax:',
          '- SQLite: `id INTEGER PRIMARY KEY` — fertig! (Es ist der rowid; das Schlüsselwort `AUTOINCREMENT` verhindert nur die Wiederverwendung von Nummern und ist meist unnötig.)',
          '- MySQL: `id INT AUTO_INCREMENT PRIMARY KEY`',
          '- PostgreSQL: `id GENERATED ALWAYS AS IDENTITY` (älter: `SERIAL`)',
          '- SQL Server: `id INT IDENTITY(1,1)`',
          '> 💡 Weil `INTEGER PRIMARY KEY` in SQLite *der rowid ist*, bedeutet Einfügen ohne id „nimm die nächste Nummer“ — genau das fragt dieses Level ab.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'جدول `logs` با کلید خودافزا بسازید (پایگاه خالی است)، دو ردیف بدون ذکر id درج کنید، و `id` و `msg` را برگردانید.'],
        en: ['## Challenge Objective', 'Create the `logs` table with an auto-increment key (the database is empty), insert two rows without specifying id, and return `id` and `msg`.'],
        de: ['## Ziel der Übung', 'Erstellen Sie die Tabelle `logs` mit Auto-Inkrement-Schlüssel (die Datenbank ist leer), fügen Sie zwei Zeilen ohne id-Angabe ein und geben Sie `id` und `msg` zurück.'],
      },
    },
  ],
};

/**
 * D4 (R9 content roadmap) — the big picture: dialect differences are small
 * and learnable; the portable toolkit (COALESCE/CASE/UPPER) works everywhere.
 * Dialog-driven, with the list of common differences the owner asked for.
 */
export const dialectPortable: Level = {
  id: 'dialect-portable',
  name: {
    fa: 'تور دیالکت ۴: تفاوت‌ها کوچک‌اند — قابل انتقال بنویس',
    en: 'Dialect tour 4: the differences are small — write portably',
    de: 'Dialekt-Tour 4: Die Unterschiede sind klein — portabel schreiben',
  },
  hint: {
    fa: 'از جعبه‌ابزار مشترک استفاده کنید: `COALESCE(nickname, name)` به‌جای IFNULL (که در SQL Server نیست)، `CASE WHEN` برای رده‌بندی (همه‌جا هست) و `UPPER` برای یکدست‌سازی متن. هیچ‌کدام مخصوص یک دیالکت نیستند.',
    en: 'Use the shared toolbox: `COALESCE(nickname, name)` instead of IFNULL (which SQL Server lacks), `CASE WHEN` for the tier (it is everywhere), and `UPPER` for consistent text. None of these belongs to one dialect only.',
    de: 'Nutzen Sie die gemeinsame Werkzeugkiste: `COALESCE(nickname, name)` statt IFNULL (das SQL Server fehlt), `CASE WHEN` für die Stufe (ist überall) und `UPPER` für einheitlichen Text. Keins davon gehört nur zu einem Dialekt.',
  },
  schema: `
CREATE TABLE staff (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  nickname TEXT,
  hire_year INTEGER NOT NULL
);

INSERT INTO staff (id, name, nickname, hire_year) VALUES
  (1, 'Ada Lovelace', NULL, 2012),
  (2, 'Alan Turing', 'Al', 2016),
  (3, 'Grace Hopper', NULL, 2009);
`,
  seed: '',
  solution: `SELECT UPPER(COALESCE(nickname, name)) AS display_name,
       CASE WHEN hire_year < 2015 THEN 'veteran' ELSE 'newcomer' END AS tenure
FROM staff
ORDER BY id;`,
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['display_name', 'tenure'],
    rows: [
      ['ADA LOVELACE', 'veteran'],
      ['AL', 'newcomer'],
      ['GRACE HOPPER', 'veteran'],
    ],
    orderMatters: true,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## خبر خوب: تفاوت دیالکت‌ها از آنچه به نظر می‌رسد کوچک‌تر است',
          'هر بار که یک تفاوت جدید یاد می‌گیرید، حس می‌کنید SQL چهار زبان جداست. ولی واقعیت نزدیک‌تر است: **مفاهیم مرکزی یکی هستند** — SELECT، JOIN، GROUP BY، CASE، COALESCE در هر چهار دیالکت بزرگ یک معنی دارند. تفاوت‌ها در **لبه‌ها**اند: اپراتورها، توابع تاریخ، کلید خودافزا، نقل‌قول و صفحه‌بندی.',
          'فهرست تفاوت‌های رایج (که در این تور تا حالا دیدید):',
          '- **الحاق رشته:** SQLite/PostgreSQL با `||`؛ MySQL با `CONCAT`؛ SQL Server با `+` یا `CONCAT`.',
          '- **قالب تاریخ:** SQLite با `strftime`؛ PostgreSQL با `to_char`؛ MySQL با `DATE_FORMAT`؛ SQL Server با `FORMAT`.',
          '- **کلید خودافزا:** SQLite با `AUTOINCREMENT`؛ PostgreSQL با `IDENTITY`/`SERIAL`؛ MySQL با `AUTO_INCREMENT`؛ SQL Server با `IDENTITY(1,1)`.',
          '- **صفحه‌بندی:** SQLite/PostgreSQL با `LIMIT ... OFFSET ...`؛ MySQL با `LIMIT ... OFFSET ...` (یا `LIMIT m, n`)؛ SQL Server با `TOP n` یا `FETCH FIRST n ROWS ONLY`.',
          '- **جایگزین NULL:** `COALESCE` در همه هست؛ `IFNULL` فقط SQLite/MySQL؛ `ISNULL` فقط SQL Server.',
          '- **تجمیع رشته:** SQLite/MySQL با `GROUP_CONCAT`؛ PostgreSQL/SQL Server با `STRING_AGG`.',
          '- **نقل‌قول نام:** PostgreSQL با `"`؛ MySQL با `` ` ``؛ SQL Server با `[...]` یا `"`؛ SQLite با `"`.',
          'مهارت واقعی حفظ کردن این جدول نیست — **نقشه‌ی مفاهیم** است: بدانید «قالب تاریخ» یک مفهوم است و هر دیالکت نام ابزار خودش را دارد. بعد در مستندات همان دیالکت، دو دقیقه جستجو کافی است.',
        ],
        en: [
          '## Good news: dialect differences are smaller than they look',
          'Every time you learn a new difference, SQL feels like four separate languages. But the reality is closer: **the central concepts are identical** — SELECT, JOIN, GROUP BY, CASE, COALESCE mean the same thing in all four major dialects. The differences live at the **edges**: operators, date functions, auto-increment keys, quoting, pagination.',
          'The list of common differences (the ones this tour has shown you so far):',
          '- **String concatenation:** SQLite/PostgreSQL use `||`; MySQL uses `CONCAT`; SQL Server uses `+` or `CONCAT`.',
          '- **Date formatting:** SQLite uses `strftime`; PostgreSQL `to_char`; MySQL `DATE_FORMAT`; SQL Server `FORMAT`.',
          '- **Auto-increment keys:** SQLite `AUTOINCREMENT`; PostgreSQL `IDENTITY`/`SERIAL`; MySQL `AUTO_INCREMENT`; SQL Server `IDENTITY(1,1)`.',
          '- **Pagination:** SQLite/PostgreSQL `LIMIT ... OFFSET ...`; MySQL `LIMIT ... OFFSET ...` (or `LIMIT m, n`); SQL Server `TOP n` or `FETCH FIRST n ROWS ONLY`.',
          '- **NULL fallback:** `COALESCE` is everywhere; `IFNULL` is SQLite/MySQL only; `ISNULL` is SQL Server only.',
          '- **String aggregation:** SQLite/MySQL `GROUP_CONCAT`; PostgreSQL/SQL Server `STRING_AGG`.',
          '- **Name quoting:** PostgreSQL `"`; MySQL `` ` ``; SQL Server `[...]` or `"`; SQLite `"`.',
          'The real skill is not memorizing this table — it is the **concept map**: know that "date formatting" is one concept and each dialect has its own tool name. Then a two-minute search in that dialect\u2019s docs is enough.',
        ],
        de: [
          '## Gute Nachricht: Dialekt-Unterschiede sind kleiner, als sie aussehen',
          'Jeden Tag lernt man einen neuen Unterschied, und SQL fühlt sich wie vier getrennte Sprachen an. Die Realität ist aber näher: **Die Kernkonzepte sind identisch** — SELECT, JOIN, GROUP BY, CASE, COALESCE bedeuten in allen vier großen Dialekten dasselbe. Die Unterschiede leben an den **Rändern**: Operatoren, Datumsfunktionen, Auto-Inkrement-Schlüssel, Anführungszeichen, Paginierung.',
          'Die Liste der gängigen Unterschiede (die diese Tour bisher gezeigt hat):',
          '- **Textverkettung:** SQLite/PostgreSQL mit `||`; MySQL mit `CONCAT`; SQL Server mit `+` oder `CONCAT`.',
          '- **Datumsformatierung:** SQLite mit `strftime`; PostgreSQL mit `to_char`; MySQL mit `DATE_FORMAT`; SQL Server mit `FORMAT`.',
          '- **Auto-Inkrement-Schlüssel:** SQLite `AUTOINCREMENT`; PostgreSQL `IDENTITY`/`SERIAL`; MySQL `AUTO_INCREMENT`; SQL Server `IDENTITY(1,1)`.',
          '- **Paginierung:** SQLite/PostgreSQL `LIMIT ... OFFSET ...`; MySQL `LIMIT ... OFFSET ...` (oder `LIMIT m, n`); SQL Server `TOP n` oder `FETCH FIRST n ROWS ONLY`.',
          '- **NULL-Ersatz:** `COALESCE` ist überall; `IFNULL` nur SQLite/MySQL; `ISNULL` nur SQL Server.',
          '- **Textaggregation:** SQLite/MySQL `GROUP_CONCAT`; PostgreSQL/SQL Server `STRING_AGG`.',
          '- **Namen in Anführungszeichen:** PostgreSQL `"`; MySQL `` ` ``; SQL Server `[...]` oder `"`; SQLite `"`.',
          'Die echte Fähigkeit ist nicht, diese Tabelle auswendig zu lernen — es ist die **Konzeptkarte**: zu wissen, dass „Datumsformatierung" ein Konzept ist und jeder Dialekt seinen eigenen Werkzeugnamen hat. Dann genügen zwei Minuten Suche in der Dokumentation dieses Dialekts.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'گزارشی از `staff` بسازید که **فقط با ابزارهای مشترک بین همه‌ی دیالکت‌ها** نوشته شده باشد: ستون `display_name` = نام بزرگ‌شده‌ی فرد (اگر nickname نداشت، نام خودش — با `COALESCE` و `UPPER`) و ستون `tenure` = اگر سال استخدام قبل از ۲۰۱۵ بود `\'veteran\'` وگرنه `\'newcomer\'` (با `CASE`). به‌ترتیب id.',
        ],
        en: [
          '## Challenge Objective',
          'Build a report from `staff` written **only with tools shared by every dialect**: the `display_name` column = the person\u2019s name uppercased (their own name if there is no nickname — via `COALESCE` and `UPPER`) and the `tenure` column = `\'veteran\'` if hired before 2015, otherwise `\'newcomer\'` (via `CASE`). Ordered by id.',
        ],
        de: [
          '## Ziel der Übung',
          'Erstellen Sie einen Bericht aus `staff`, der **nur mit Werkzeugen geschrieben ist, die alle Dialekte teilen**: Die Spalte `display_name` = der Name der Person in Großbuchstaben (der eigene Name, falls kein Spitzname existiert — per `COALESCE` und `UPPER`) und die Spalte `tenure` = `\'veteran\'`, wenn die Einstellung vor 2015 war, sonst `\'newcomer\'` (per `CASE`). Sortiert nach id.',
        ],
      },
    },
  ],
};

export const dialectLevels: Level[] = [dialectStrings, dialectDates, dialectAutoinc, dialectPortable];