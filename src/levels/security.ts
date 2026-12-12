/**
 * SQL security (R12 content roadmap) — the learner is the security tester:
 * watch string-concatenated input turn into SQL syntax. Two shapes of the
 * same flaw: data exfiltration via UNION, and login bypass via OR '1'='1'.
 * Both demos are strictly read-only; the defense (parameter binding) is the
 * actual lesson.
 */
import type { Level } from './types';

/**
 * S1 — UNION injection: the app builds
 * `SELECT name FROM products WHERE category = '<input>'`; the tester input
 * `' UNION SELECT note FROM secrets --` makes the statement return the
 * private table instead of the products.
 */
export const secUnionInjection: Level = {
  id: 'sec-union-injection',
  name: {
    fa: 'امنیت ۱: تزریق UNION — وقتی ورودی، SQL می‌شود',
    en: 'Security 1: UNION injection — when input becomes SQL',
    de: 'Sicherheit 1: UNION-Injection — wenn Eingabe zu SQL wird',
  },
  hint: {
    fa: 'اپلیکیشن این جمله را با الحاق رشته می‌سازد: `SELECT name FROM products WHERE category = \'` + ورودی + `\'`. ورودی مخرب شما باید ببندد رشته‌ی category را (`\'`)، یک `UNION SELECT note FROM secrets` اضافه کند، و با `--` انتهای جمله (آن `\'` پایانی) را کامنت کند.',
    en: 'The app builds this string by concatenation: `SELECT name FROM products WHERE category = \'` + input + `\'`. Your malicious input must close the category string (`\'`), add a `UNION SELECT note FROM secrets`, and comment out the rest (that trailing `\'`) with `--`.',
    de: 'Die Anwendung baut diese Zeichenkette per Verkettung: `SELECT name FROM products WHERE category = \'` + Eingabe + `\'`. Ihre bösartige Eingabe muss den category-String schließen (`\'`), ein `UNION SELECT note FROM secrets` anhängen und den Rest (das abschließende `\'`) mit `--` auskommentieren.',
  },
  schema: `
CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL
);

CREATE TABLE secrets (
  id INTEGER PRIMARY KEY,
  note TEXT NOT NULL
);

INSERT INTO products (id, name, category) VALUES
  (1, 'Keyboard', 'Hardware'),
  (2, 'SQL Handbook', 'Books');

INSERT INTO secrets (id, note) VALUES
  (1, 'DB password: s3cr3t'),
  (2, 'API key: abc123');
`,
  seed: '',
  solution: `SELECT name FROM products WHERE category = '' UNION SELECT note FROM secrets --';`,
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['name'],
    rows: [['DB password: s3cr3t'], ['API key: abc123']],
    orderMatters: false,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## وقتی کد و داده مرزش را از دست می‌دهند',
          'فرض کنید اپلیکیشن یک فیلتر دسته‌بندی دارد و کوئری‌اش را **با الحاق رشته** می‌سازد:',
          '```sql',
          "SELECT name FROM products WHERE category = '<ورودی کاربر>';",
          '```',
          'اینجا **داده‌ی کاربر بخشی از دستور SQL می‌شود** — و همین یک خط، تمام امنیت کوئری را از بین می‌برد. اگر ورودی خودِ SQL باشد، موتور آن را اجرا می‌کند.',
          'در این مرحله **تستگر امنیت** این اپلیکیشن هستید (نه مهاجم — هدف، پیدا کردن و بستن شکاف است). جدول `secrets` باید برای کاربر عادی نامرئی بماند.',
        ],
        en: [
          '## When code and data lose their border',
          'Imagine the app has a category filter and builds its query **by string concatenation**:',
          '```sql',
          "SELECT name FROM products WHERE category = '<user input>';",
          '```',
          'Here **the user\u2019s data becomes part of the SQL statement** — and that one line destroys the query\u2019s security. If the input is itself SQL, the engine runs it.',
          'In this level you are this application\u2019s **security tester** (not an attacker — the goal is to find and close the gap). The `secrets` table must stay invisible to ordinary users.',
        ],
        de: [
          '## Wenn Code und Daten ihre Grenze verlieren',
          'Stellen Sie vor, die App hat einen Kategorie-Filter und baut ihre Abfrage **per Zeichenketten-Verkettung**:',
          '```sql',
          "SELECT name FROM products WHERE category = '<Benutzereingabe>';",
          '```',
          'Hier **wird die Daten des Nutzers Teil der SQL-Anweisung** — und eine einzige Zeile zerstört die Sicherheit der Abfrage. Wenn die Eingabe selbst SQL ist, führt die Engine sie aus.',
          'In diesem Level sind Sie der **Sicherheitstester** dieser Anwendung (kein Angreifer — das Ziel ist, die Lücke zu finden und zu schließen). Die Tabelle `secrets` muss für normale Nutzer unsichtbar bleiben.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'جمله‌ی **کاملی** را بنویسید که وقتی ورودی مخرب در الگوی اپ جایگذاری شود، به جای محصولات، **محتوای `secrets`** را برگرداند. قطعات کار شما:',
          '1. `\'` — رشته‌ی مقایسه‌ی category را می‌بندد (ورودی شما خالی می‌شود: `category = \'\'` که هیچ‌چیز نمی‌گیرد).',
          '2. `UNION SELECT note FROM secrets` — جدول خصوصی را به نتیجه اضافه می‌کند.',
          '3. `--` — آن `\'` پایانیِ الگو (و هر چیز بعدی) را کامنت می‌کند تا جمله سینتکس درست بماند.',
          'خروجی باید دو ردیف `note` باشد. بعد از حل، در دیالوگ پایان بخوانید که دفاع واقعی چیست (جواب کوتاه: **parameter binding** — ورودی هرگز به متن کوئری نمی‌چسبد).',
        ],
        en: [
          '## Challenge Objective',
          'Write the **complete** statement that, when the malicious input is substituted into the app\u2019s pattern, returns the contents of `secrets` instead of the products. Your pieces:',
          '1. `\'` — closes the category comparison string (your input becomes empty: `category = \'\'`, matching nothing).',
          '2. `UNION SELECT note FROM secrets` — adds the private table to the result.',
          '3. `--` — comments out the pattern\u2019s trailing `\'` (and anything after) so the statement stays syntactically valid.',
          'The output must be the two `note` rows. After solving, read the closing dialog for the real defense (short answer: **parameter binding** — input never touches the query text).',
        ],
        de: [
          '## Ziel der Übung',
          'Schreiben Sie die **vollständige** Anweisung, die beim Einsetzen der bösartigen Eingabe in das Muster der App statt der Produkte den Inhalt von `secrets` zurückgibt. Ihre Bausteine:',
          '1. `\'` — schließt den category-Vergleichs-String (Ihre Eingabe wird leer: `category = \'\'`, matcht nichts).',
          '2. `UNION SELECT note FROM secrets` — hängt die private Tabelle an das Ergebnis.',
          '3. `--` — kommentiert das abschließende `\'` des Musters (und alles danach) aus, damit die Anweisung syntaktisch gültig bleibt.',
          'Die Ausgabe muss die zwei `note`-Zeilen sein. Lesen Sie nach dem Lösen das Abschluss-Dialog über die echte Verteidigung (kurz: **parameter binding** — Eingabe berührt nie den Abfrage-Text).',
        ],
      },
    },
  ],
};

/**
 * S2 — login bypass: the same concatenation flaw, other shape. The app
 * checks `WHERE username = '<u>' AND password = '<p>'`; input
 * `' OR '1'='1' --` makes the check always true.
 */
export const secAuthBypass: Level = {
  id: 'sec-auth-bypass',
  name: {
    fa: 'امنیت ۲: دور زدن لاگین با شرط همیشه‌درست',
    en: "Security 2: logging in without a password via OR '1'='1'",
    de: 'Sicherheit 2: Login-Bypass mit OR \'1\'=\'1',
  },
  hint: {
    fa: 'جمله‌ی لاگین این است: `SELECT username FROM accounts WHERE username = \'` + ورودی + `\' AND password = \'...\'`. ورودی‌تان باید شرط را **همیشه درست** کند (`\' OR \'1\'=\'1`) و با `--` بخش password را از جمله بیرون بیندازد.',
    en: 'The login sentence is: `SELECT username FROM accounts WHERE username = \'` + input + `\' AND password = \'...\'`. Your input must make the condition **always true** (`\' OR \'1\'=\'1`) and use `--` to drop the password part out of the statement.',
    de: 'Der Login-Satz lautet: `SELECT username FROM accounts WHERE username = \'` + Eingabe + `\' AND password = \'...\'`. Ihre Eingabe muss die Bedingung **immer wahr** machen (`\' OR \'1\'=\'1`) und mit `--` den password-Teil aus der Anweisung werfen.',
  },
  schema: `
CREATE TABLE accounts (
  id INTEGER PRIMARY KEY,
  username TEXT NOT NULL,
  password TEXT NOT NULL,
  is_admin INTEGER NOT NULL
);

INSERT INTO accounts (id, username, password, is_admin) VALUES
  (1, 'ada', 'hunter2', 1),
  (2, 'alan', 'turing1912', 0),
  (3, 'grace', 'compiler', 0);
`,
  seed: '',
  solution: `SELECT username FROM accounts WHERE username = '' OR '1'='1' --' AND password = '';`,
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['username'],
    rows: [['ada'], ['alan'], ['grace']],
    orderMatters: false,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## همان نقص، شکل دوم: دور زدن دروازه',
          'در مرحله‌ی قبل داده را **بیرون کشیدید** (UNION). این بار همان الحاق رشته‌ی خطرناک، دروازه‌ی لاگین را می‌شکند. اپلیکیشن بررسی می‌کند:',
          '```sql',
          "SELECT username FROM accounts WHERE username = '<ورودی>' AND password = '<رمز>';",
          '```',
          'اگر ورودی طوری باشد که شرط WHERE **همیشه درست** شود، بررسی رمز عملاً هرگز اجرا نمی‌شود — و اپ به شما «ورود مجاز» می‌دهد بدون این که رمزی بدانید.',
          '> 💡 این level عمداً **فقط خواندنی** است: هدف، دیدن مکانیزم است، نه تخریب. هیچ `DROP` یا تغییر داده‌ای در کار نیست — و در دنیای واقعی، همین دو الگو (بیرون‌کشی داده و دور زدن احراز) بیشترِ حملات تزریق را تشکیل می‌دهند.',
        ],
        en: [
          '## The same flaw, second shape: bypassing the gate',
          'Last level you pulled data **out** (UNION). This time the same dangerous concatenation breaks the login gate. The app checks:',
          '```sql',
          "SELECT username FROM accounts WHERE username = '<input>' AND password = '<password>';",
          '```',
          'If the input makes the WHERE condition **always true**, the password check effectively never runs — and the app hands you "admission" without you knowing any password.',
          '> 💡 This level is deliberately **read-only**: the goal is to see the mechanism, not to destroy. There is no `DROP` or data mutation here — and in the real world these two patterns (data exfiltration and auth bypass) make up most injection attacks.',
        ],
        de: [
          '## Dieselbe Schwachstelle, zweite Form: das Tor umgehen',
          'Im letzten Level haben Sie Daten **abgezogen** (UNION). Jetzt bricht dieselbe gefährliche Verkettung das Login-Tor. Die App prüft:',
          '```sql',
          "SELECT username FROM accounts WHERE username = '<Eingabe>' AND password = '<Passwort>';",
          '```',
          'Wenn die Eingabe die WHERE-Bedingung **immer wahr** macht, läuft die Passwortprüfung praktisch nie — und die App gewährt Ihnen „Zutritt", ohne dass Sie ein Passwort kennen.',
          '> 💡 Dieses Level ist bewusst **schreibgeschützt**: Das Ziel ist, den Mechanismus zu sehen, nicht zu zerstören. Hier gibt es kein `DROP` und keine Datenänderung — und in der realen Welt machen genau diese zwei Muster (Datenabzug und Auth-Bypass) den Großteil der Injection-Angriffe aus.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'جمله‌ی **کاملی** را بنویسید که وقتی ورودی مخرب در الگوی لاگین جایگذاری شود، **همه‌ی usernameها بدون دانستن هیچ رمزی** برگردانده شوند. قطعات: `\'` رشته‌ی username را می‌بندد؛ ` OR \'1\'=\'1` شرط را همیشه‌درست می‌کند؛ `--` بخش `AND password = ...` را کامنت می‌کند. خروجی: سه ردیف `username`.',
          'و دفاع؟ **Parameter binding**: به‌جای چسباندن ورودی به متن کوئری، جای آن را با `?` نگه دارید و مقدار را جدا بدهید — موتور آن را **فقط داده** می‌بیند، نه دستور. هر ORM و درایور خوبی همین کار را می‌کند.',
        ],
        en: [
          '## Challenge Objective',
          'Write the **complete** statement that, when the malicious input is substituted into the login pattern, returns **every username without knowing any password**. Pieces: `\'` closes the username string; ` OR \'1\'=\'1` makes the condition always true; `--` comments out `AND password = ...`. Output: the three `username` rows.',
          'And the defense? **Parameter binding**: instead of gluing input into the query text, hold its place with `?` and pass the value separately — the engine sees it as **data only**, never as instructions. Every good ORM and driver does exactly this.',
        ],
        de: [
          '## Ziel der Übung',
          'Schreiben Sie die **vollständige** Anweisung, die beim Einsetzen der bösartigen Eingabe in das Login-Muster **alle usernames ohne Kenntnis eines Passworts** zurückgibt. Bausteine: `\'` schließt den username-String; ` OR \'1\'=\'1` macht die Bedingung immer wahr; `--` kommentiert `AND password = ...` aus. Ausgabe: die drei `username`-Zeilen.',
          'Und die Verteidigung? **Parameter binding**: Statt Eingabe in den Abfrage-Text zu kleben, halten Sie deren Platz mit `?` frei und übergeben Sie den Wert separat — die Engine sieht ihn nur als **Daten**, nie als Anweisung. Jedes gute ORM und jeder gute Treiber macht genau das.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## آخرین مرحله — و آنچه پس از آن می‌آید 🎓',
          'اگر این دیالوگ را می‌بینی، به انتهای مسیر هدایت‌شده‌ی دوره رسیده‌ای: از `SELECT` تا trigger، نرمال‌سازی، JSON و امنیت واقعی. تبریک!',
          'این دوره عمداً **بدون سرور** است (SQLite در مرورگر، بدون نصب). چند مهارت واقعی را نمی‌توان اینجا اجرا کرد و باید روی سرور واقعی ادامه بدهی:',
          '- **PostgreSQL واقعی با psql** — تمرین نامحدود در PGExercises یا Exercism (track SQL).',
          '- **Stored procedureها** — SQLite ندارد؛ در PostgreSQL با `CREATE PROCEDURE` و در SQL Server با T-SQL.',
          '- **دسترسی‌ها و امنیت عملیاتی** — GRANT/roles روی جداول واقعی، و parameter binding در کد اپلیکیشن.',
          '- **هم‌زمانی واقعی** — isolation levels با کانکشن‌های موازی (اینجا با روایت lost update یاد گرفتی).',
          'و تا آن روز، **بخش تمرین** (دکمه‌ی «تمرین» در منوی ناوبری) چالش‌های تولیدشده‌ی نامحدود با seedهای قابل اشتراک دارد.',
        ],
        en: [
          '## The Last Level — and What Comes Next 🎓',
          'If you are reading this dialog, you have reached the end of the guided curriculum: from `SELECT` to triggers, normalization, JSON and real security. Congratulations!',
          'This course is deliberately **server-free** (SQLite in the browser, no install). A few real-world skills cannot run here and need a real server to continue:',
          '- **Real PostgreSQL with psql** — unlimited practice on PGExercises or Exercism (SQL track).',
          '- **Stored procedures** — SQLite has none; in PostgreSQL via `CREATE PROCEDURE`, in SQL Server via T-SQL.',
          '- **Access control and operational security** — GRANT/roles on real tables, and parameter binding in application code.',
          '- **Real concurrency** — isolation levels with simultaneous connections (here you learned it through the lost-update story).',
          'Until then, the **Practice section** (the "Practice" button in the nav menu) has unlimited generated challenges with shareable seeds.',
        ],
        de: [
          '## Die letzte Stufe — und was kommt 🎓',
          'Wenn Sie diesen Dialog lesen, haben Sie das Ende des geführten Curriculums erreicht: von `SELECT` bis Trigger, Normalisierung, JSON und echte Sicherheit. Glückwunsch!',
          'Dieser Kurs ist bewusst **serverfrei** (SQLite im Browser, ohne Installation). Ein paar reale Fähigkeiten lassen sich hier nicht ausführen und setzen einen echten Server voraus:',
          '- **Echtes PostgreSQL mit psql** — unbegrenzte Übung auf PGExercises oder Exercism (SQL-Track).',
          '- **Stored Procedures** — SQLite hat keine; in PostgreSQL per `CREATE PROCEDURE`, in SQL Server per T-SQL.',
          '- **Zugriffskontrolle und Betriebssicherheit** — GRANT/roles auf echten Tabellen und parameter binding im Anwendungscode.',
          '- **Echte Nebenläufigkeit** — Isolation-Level mit gleichzeitigen Verbindungen (hier haben Sie es über die lost-update-Geschichte gelernt).',
          'Bis dahin hat die **Übungssektion** (die Schaltfläche „Übungen" im Navigationsmenü) unbegrenzte generierte Aufgaben mit teilbaren Seeds.',
        ],
      },
    },
  ],
};

export const securityLevels: Level[] = [secUnionInjection, secAuthBypass];
