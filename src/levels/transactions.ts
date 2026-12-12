/**
 * Transactions & ACID — BEGIN/COMMIT/ROLLBACK and atomicity.
 *
 * The win checks for this sequence use the `requires` goal field so a plain
 * SELECT can no longer clear a transaction level: the learner's script must
 * actually contain BEGIN/COMMIT/ROLLBACK.
 *
 * Important engine fact taught in the lessons: on SQLite, a failing
 * statement only cancels *that* statement — the transaction stays open, and a
 * later COMMIT saves the statements that did run. PostgreSQL aborts the whole
 * transaction after an error instead. ROLLBACK is the command that undoes an
 * open transaction; it does not run automatically after a crash.
 *
 * Fluently localized in Persian (fa), English (en), and German (de).
 */
import type { Level } from './types';

export const beginCommit: Level = {
  id: 'tx-commit',
  name: {
    fa: 'تراکنش‌ها (BEGIN و COMMIT)',
    en: 'Transactions (BEGIN & COMMIT)',
    de: 'Transaktionen (BEGIN & COMMIT)',
  },
  hint: {
    fa: 'دو درج را داخل یک تراکنش نگه دارید: `BEGIN` ... `COMMIT`، سپس جدول را بخوانید.',
    en: 'Keep both inserts in one transaction: `BEGIN` ... `COMMIT`, then read the table.',
    de: 'Halte beide Einfügungen in einer Transaktion: `BEGIN` ... `COMMIT`, dann die Tabelle lesen.',
  },
  schema: 'CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);',
  seed: '',
  solution:
    "BEGIN; INSERT INTO users (id, name) VALUES (1, 'Ada'); INSERT INTO users (id, name) VALUES (2, 'Alan'); COMMIT; SELECT id, name FROM users ORDER BY id;",
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['id', 'name'],
    rows: [
      [1, 'Ada'],
      [2, 'Alan'],
    ],
    orderMatters: true,
    requires: ['begin', 'insert', 'commit', 'select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## ماهیت تراکنش (Transaction)',
          'یک **تراکنش (Transaction)** واحد انجام کار در پایگاه‌داده است و اصل «یا همه یا هیچ‌چیز» (All-or-Nothing) را تضمین می‌کند.',
          '- دستور `BEGIN`: مرز شروع تراکنش را مشخص می‌کند؛ تغییرات تا پایان تراکنش در «حالت در انتظار» می‌مانند.',
          '- دستور `COMMIT`: تمام تغییرات تراکنش را قطعی می‌کند و قابل دیدن می‌شوند.',
          '> ⚠️ **در این برنامه مرورگری:** پایگاه‌داده در حافظه مرورگر است (sql.js). «دائمی» بودن اینجا یعنی ماندگاری تا بازخوانی صفحه — `COMMIT` تغییرات را درون همین پایگاه‌داده زنده قطعی می‌کند، نه روی دیسک. در سرورهای واقعی COMMIT تغییرات را روی دیسک پایدار می‌سازد.',
        ],
        en: [
          '## The Essence of Database Transactions',
          'A **Transaction** is an indivisible logical unit of work upholding the all-or-nothing guarantee.',
          '- `BEGIN`: marks where a transaction starts; changes stay "pending" until the transaction ends.',
          '- `COMMIT`: makes all changes in the transaction permanent and visible.',
          '> ⚠️ **In this browser app:** the database lives in browser memory (sql.js). "Durable" here means surviving until the page reloads — `COMMIT` finalizes the changes inside this live in-memory database, not on disk. On a real server, COMMIT makes changes persistent on disk.',
        ],
        de: [
          '## Grundlagen von Datenbanktransaktionen',
          'Eine **Transaktion** ist eine unteilbare Arbeitseinheit, die das Alles-oder-Nichts-Prinzip garantiert.',
          '- `BEGIN`: markiert den Start; Änderungen bleiben "ausstehend", bis die Transaktion endet.',
          '- `COMMIT`: macht alle Änderungen der Transaktion dauerhaft und sichtbar.',
          '> ⚠️ **In dieser Browser-App:** Die Datenbank lebt im Browser-Speicher (sql.js). "Dauerhaft" heißt hier: übersteht das Neu-laden der Seite nicht — `COMMIT` bestätigt die Änderungen in dieser laufenden In-Memory-Datenbank, nicht auf der Festplatte. Auf einem echten Server schreibt COMMIT die Daten dauerhaft auf die Platte.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'دو کاربر `Ada` و `Alan` را در یک تراکنش درج کنید (`BEGIN`، دو `INSERT`، `COMMIT`) و سپس `id` و `name` را به ترتیب `id` نمایش دهید.',
        ],
        en: [
          '## Challenge Objective',
          'Insert `Ada` and `Alan` inside one transaction (`BEGIN`, two `INSERT`s, `COMMIT`), then show `id` and `name` ordered by `id`.',
        ],
        de: [
          '## Ziel der Übung',
          'Füge `Ada` und `Alan` in einer Transaktion ein (`BEGIN`, zwei `INSERT`s, `COMMIT`) und gib `id` und `name` sortiert nach `id` aus.',
        ],
      },
    },
  ],
};

export const atomicTransfer: Level = {
  id: 'tx-atomic',
  name: {
    fa: 'انتقال اتمیک موجودی (Atomic Transfer)',
    en: 'Atomic Fund Transfer',
    de: 'Atomare Überweisung (Atomizität)',
  },
  hint: {
    fa: 'هر دو UPDATE در یک تراکنش: `BEGIN`، کسر ۱۰۰ از Ada، واریز ۱۰۰ به Alan، `COMMIT`، سپس مانده‌ها را بخوانید.',
    en: 'Both UPDATEs in one transaction: `BEGIN`, deduct 100 from Ada, credit 100 to Alan, `COMMIT`, then read the balances.',
    de: 'Beide UPDATEs in einer Transaktion: `BEGIN`, 100 von Ada abbuchen, 100 Alan gutgeschrieben, `COMMIT`, dann die Kontostände lesen.',
  },
  schema: 'CREATE TABLE accounts (id INTEGER PRIMARY KEY, owner TEXT, balance REAL CHECK (balance >= 0));',
  seed: "INSERT INTO accounts VALUES (1, 'Ada', 200), (2, 'Alan', 100);",
  solution:
    "BEGIN; UPDATE accounts SET balance = balance - 100 WHERE owner = 'Ada'; UPDATE accounts SET balance = balance + 100 WHERE owner = 'Alan'; COMMIT; SELECT owner, balance FROM accounts ORDER BY id;",
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['owner', 'balance'],
    rows: [
      ['Ada', 100],
      ['Alan', 200],
    ],
    orderMatters: true,
    requires: ['begin', 'update', 'commit', 'select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## چرا تراکنش‌ها برای حفظ پول حیاتی هستند؟',
          'انتقال وجه بانکی دو عملیات وابسته به هم دارد:',
          '1. کسر مبلغ از حساب فرستنده (`balance - 100`).',
          '2. واریز مبلغ به حساب گیرنده (`balance + 100`).',
          'اگر سیستم در میان این دو عملیات خطا بدهد و تغییری «نیمه‌کاره» باقی بماند، پول از کل مجموعه ناپدید می‌شود. با قرار دادن هر دو در یک تراکنش، یا هر دو اعمال می‌شوند یا هیچ‌کدام.',
          '> ⚠️ **رفتار واقعی SQLite (و همین موتور):** اگر یک دستور داخل تراکنش خطا بدهد، فقط *آن دستور* کنسل می‌شود — تراکنش باز می‌ماند و `COMMIT` بعدی دستورات موفق را ذخیره می‌کند. PostgreSQL متفاوت است: پس از خطا کل تراکنش «معرَض» (aborted) می‌شود. برای لغو یک تراکنش باز، باید صریحاً `ROLLBACK` اجرا کنید؛ رول‌بک خودکار بعد از خطا رخ نمی‌دهد.',
        ],
        en: [
          '## Preserving Integrity in Financial Transfers',
          'A fund transfer requires two dependent actions:',
          '1. Deduct from the sender (`balance - 100`).',
          '2. Credit the recipient (`balance + 100`).',
          'If the system errors between them and a half-finished change remains, money disappears from the total. Wrapping both in one transaction makes them succeed together or not at all.',
          '> ⚠️ **Real SQLite behavior (and this engine):** a failing statement inside a transaction cancels *only that statement* — the transaction stays open, and a later `COMMIT` saves the statements that did run. PostgreSQL differs: after an error the whole transaction is *aborted*. To undo an open transaction you must explicitly run `ROLLBACK`; it is not automatic after an error.',
        ],
        de: [
          '## Integrität bei Finanztransfers',
          'Eine Überweisung benötigt zwei abhängige Schritte:',
          '1. Abbuchung beim Absender (`balance - 100`).',
          '2. Gutschrift beim Empfänger (`balance + 100`).',
          'Falls das System dazwischen einen Fehler wirft und eine halbfertige Änderung bleibt, verschwindet Geld aus der Gesamtsumme. Beide Schritte in einer Transaktion lassen sie zusammen gelingen oder gar nicht.',
          '> ⚠️ **Echtes SQLite-Verhalten (und diese Engine):** Eine fehlgeschlagene Anweisung in einer Transaktion hebt nur *diese Anweisung* auf — die Transaktion bleibt offen, und ein spätere `COMMIT` speichert die ausgeführten Schritte. PostgreSQL verhält sich anders: Nach einem Fehler wird die gesamte Transaktion *abgebrochen*. Zum Rückgängigmachen einer offenen Transaktion muss man explizit `ROLLBACK` ausführen; nach einem Fehler passiert es nicht automatisch.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'مبلغ ۱۰۰ واحد را در قالب یک تراکنش اتمیک از حساب Ada کسر و به حساب Alan واریز کنید (`BEGIN`، دو `UPDATE`، `COMMIT`)؛ سپس `owner` و `balance` را به ترتیب `id` نمایش دهید. جدول یک قید `CHECK (balance >= 0)` دارد — این را برای آزمایش خطا می‌توانید به کار ببرید.',
        ],
        en: [
          '## Challenge Objective',
          'Transfer 100 from Ada to Alan inside one atomic transaction (`BEGIN`, two `UPDATE`s, `COMMIT`); then show `owner` and `balance` ordered by `id`. The table has a `CHECK (balance >= 0)` constraint — feel free to experiment with breaking it.',
        ],
        de: [
          '## Ziel der Übung',
          'Überweise 100 von Ada zu Alan in einer atomaren Transaktion (`BEGIN`, zwei `UPDATE`s, `COMMIT`); gib dann `owner` und `balance` sortiert nach `id` aus. Die Tabelle hat ein `CHECK (balance >= 0)` — probiere ruhig aus, was passiert, wenn du es verletzt.',
        ],
      },
    },
  ],
};

export const rollback: Level = {
  id: 'tx-rollback',
  name: {
    fa: 'بازگردانی تغییرات (ROLLBACK)',
    en: 'ROLLBACK Operations',
    de: 'Transaktions-Rollback (ROLLBACK)',
  },
  hint: {
    fa: 'یک UPDATE داخل تراکنش انجام دهید، سپس `ROLLBACK` بزنید و نشان دهید شهر Ada هنوز London است.',
    en: 'Make one UPDATE inside a transaction, then `ROLLBACK`, and show Ada\'s city is still London.',
    de: 'Führe ein UPDATE in einer Transaktion aus, dann `ROLLBACK`, und zeige, dass Adas Stadt London bleibt.',
  },
  schema: 'CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, city TEXT);',
  seed: "INSERT INTO users VALUES (1, 'Ada', 'London');",
  solution:
    "BEGIN; UPDATE users SET city = 'Paris' WHERE name = 'Ada'; ROLLBACK; SELECT name, city FROM users;",
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['name', 'city'],
    rows: [['Ada', 'London']],
    orderMatters: false,
    requires: ['begin', 'update', 'rollback', 'select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## لغو تغییرات با دستور ROLLBACK',
          'دستور `ROLLBACK` تمام تغییرات اعمال‌شده پس از `BEGIN` را لغو کرده و پایگاه‌داده را به وضعیت دقیق قبل از شروع تراکنش بازمی‌گرداند.',
          '> ⚠️ **نکته مهم:** `ROLLBACK` یک دستور است که *شما* اجرا می‌کنید — نه چیزی که بعد از قطعی یا خطا به‌طور خودکار اجرا شود. در SQLite، خطای یک دستور فقط آن دستور را کنسل می‌کند و تراکنش باز می‌ماند؛ اگر نخواهید تغییرات موفق ذخیره شوند، باید صریحاً `ROLLBACK` بنویسید. (در PostgreSQL، خطا کل تراکنش را abort می‌کند و `COMMIT` بعدی آن را رول‌بک می‌کند.)',
        ],
        en: [
          '## Discarding Mutations with ROLLBACK',
          '`ROLLBACK` discards all pending uncommitted changes since `BEGIN`, returning tables to their exact pre-transaction state.',
          '> ⚠️ **Important:** `ROLLBACK` is a command *you* issue — it does not run automatically after a crash or error. On SQLite, a statement error cancels only that statement and the transaction stays open; if you don\'t want the successful changes saved, you must explicitly write `ROLLBACK`. (On PostgreSQL, an error aborts the whole transaction and a following `COMMIT` performs the rollback.)',
        ],
        de: [
          '## Änderungen verwerfen mit ROLLBACK',
          '`ROLLBACK` macht alle unbestätigten Änderungen seit `BEGIN` rückgängig und stellt den Zustand vor der Transaktion wieder her.',
          '> ⚠️ **Wichtig:** `ROLLBACK` ist ein Befehl, *den du ausführst* — er läuft nicht automatisch nach einem Absturz oder Fehler. In SQLite hebt ein Fehler nur diese Anweisung auf, die Transaktion bleibt offen; willst du die erfolgreichen Änderungen nicht speichern, musst du explizit `ROLLBACK` schreiben. (In PostgreSQL bricht ein Fehler die gesamte Transaktion ab, und ein folgendes `COMMIT` führt den Rollback aus.)',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'درون یک تراکنش شهر Ada را به Paris تغییر دهید و سپس `ROLLBACK` اجرا کنید؛ در نهایت نشان دهید که شهر او همچنان London است (`name` و `city`).',
        ],
        en: [
          '## Challenge Objective',
          'Inside a transaction, change Ada\'s city to Paris, then run `ROLLBACK`; finally show that her city is still London (`name`, `city`).',
        ],
        de: [
          '## Ziel der Übung',
          'Ändere in einer Transaktion Adas Stadt auf Paris, führe dann `ROLLBACK` aus; zeige abschließend, dass ihre Stadt London bleibt (`name`, `city`).',
        ],
      },
    },
  ],
};

export const acidConcepts: Level = {
  id: 'tx-acid',
  name: {
    fa: 'اصل اتمیک بودن (Atomicity) در عمل',
    en: 'Atomicity in Practice',
    de: 'Atomizität in der Praxis',
  },
  hint: {
    fa: 'یک انتقال را داخل تراکنش شروع کنید، با واریز به حسابی نامعتبر آن را شکست دهید، `ROLLBACK` بزنید و نشان دهید کل موجودی هنوز ۳۰۰ است.',
    en: 'Start a transfer in a transaction, fail it by crediting a nonexistent account, `ROLLBACK`, and show the total balance is still 300.',
    de: 'Starte eine Überweisung in einer Transaktion, bringe sie zum Scheitern, indem du ein nicht vorhandenes Konto gutschreibst, `ROLLBACK`, und zeige, dass das Gesamtguthaben 300 bleibt.',
  },
  schema: 'CREATE TABLE accounts (id INTEGER PRIMARY KEY, owner TEXT, balance REAL);',
  seed: "INSERT INTO accounts VALUES (1, 'Ada', 200), (2, 'Alan', 100);",
  solution:
    "BEGIN; UPDATE accounts SET balance = balance - 50 WHERE owner = 'Ada'; UPDATE accounts SET balance = balance + 50 WHERE owner = 'Ghost'; ROLLBACK; SELECT SUM(balance) AS total, COUNT(*) AS n FROM accounts;",
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['total', 'n'],
    rows: [[300, 2]],
    orderMatters: false,
    requires: ['begin', 'update', 'rollback', 'select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## چهار رکن ACID — و آنچه در مرورگر قابل آزمایش است',
          '- **Atomicity (اتمیک بودن):** همه عملیات تراکنش با هم اعمال می‌شوند یا هیچ‌کدام — «یا همه یا هیچ‌چیز».',
          '- **Consistency (سازگاری):** داده‌ها قبل و بعد از تراکنش همه قیود (Constraints) را برآورده می‌کنند.',
          '- **Isolation (انزوا):** تراکنش‌های همزمان در کار یکدیگر تداخل نمی‌کنند — این نیاز به چند اتصال هم‌زمان دارد و در این برنامه‌ی تک‌اتصالِ مرورگری قابل نمایش نیست.',
          '- **Durability (ماندگاری):** پس از COMMIT، داده‌ها با قطعی برق/سرور باقی می‌مانند — پایگاه‌داده‌ی ما در حافظه‌ی مرورگر است و با رفرش صفحه پاک می‌شود، بنابراین ماندگاری اینجا «شبیه‌سازی» شده و نه واقعیت.',
          'در این مرحله روی **Atomicity** تمرین می‌کنیم: اگر عملی نیمی اجرا شود و تراکنش را رول‌بک کنید، کل مجموعه دست‌نخورده می‌ماند.',
        ],
        en: [
          '## The Four ACID Pillars — and which ones a browser can test',
          '- **Atomicity:** all operations in a transaction take effect together or none do — all-or-nothing.',
          '- **Consistency:** data satisfies every constraint before and after the transaction.',
          '- **Isolation:** concurrent transactions do not interfere — this needs multiple simultaneous connections, which this single-connection browser app cannot show.',
          '- **Durability:** committed data survives crashes and power loss — our database lives in browser memory and vanishes on reload, so durability is *simulated* here, not real.',
          'This level practises **Atomicity**: if an operation is only half applied and you roll the transaction back, the whole dataset stays untouched.',
        ],
        de: [
          '## Die vier ACID-Säulen — und was ein Browser testen kann',
          '- **Atomizität:** alle Operationen einer Transaktion greifen gemeinsam oder gar nicht — Alles-oder-Nichts.',
          '- **Konsistenz:** Daten erfüllen alle Bedingungen vor und nach der Transaktion.',
          '- **Isolation:** parallele Transaktionen stören sich nicht — das braucht mehrere gleichzeitige Verbindungen, die diese einzelne Browser-Verbindung nicht zeigen kann.',
          '- **Dauerhaftigkeit:** bestätigte Daten überstehen Abstürze — unsere Datenbank lebt im Browser-Speicher und verschwindet beim Neuladen, also ist Dauerhaftigkeit hier *simuliert*, nicht echt.',
          'Dieses Level übt **Atomizität**: Wenn eine Operation nur halb ausgeführt wurde und du die Transaktion zurückrollst, bleibt der gesamte Datensatz unangetastet.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'یک انتقال ۵۰ واحدی از Ada شروع کنید: `BEGIN`، کسر ۵۰ از Ada، سپس واریز ۵۰ به حسابی که وجود ندارد (`owner = \'Ghost\'` — هیچ ردیفی با این نام نیست، پس UPDATE صفر ردیف تغییر می‌دهد و تراکنش باز می‌ماند). حالا `ROLLBACK` بزنید و نشان دهید مجموع کل موجودی هنوز ۳۰۰ با ۲ حساب است: `SUM(balance) AS total` و `COUNT(*) AS n`.',
          'سپس در میز کار آزاد امتحان کنید: اگر به‌جای رول‌بک، `COMMIT` می‌زدید، چه اتفاقی می‌افتاد؟ (کل موجودی به ۲۵۰ می‌رسد — پول از کل مجموعه ناپدید می‌شود!)',
        ],
        en: [
          '## Challenge Objective',
          'Start a 50-unit transfer from Ada: `BEGIN`, deduct 50 from Ada, then credit 50 to a nonexistent account (`owner = \'Ghost\'` — no such row exists, so the UPDATE changes 0 rows and the transaction stays open). Now `ROLLBACK` and show the total balance is still 300 across 2 accounts: `SUM(balance) AS total` and `COUNT(*) AS n`.',
          'Then in the sandbox try what would have happened with `COMMIT` instead of ROLLBACK (the total drops to 250 — money vanishes from the whole system!).',
        ],
        de: [
          '## Ziel der Übung',
          'Starte eine 50er-Überweisung von Ada: `BEGIN`, 50 von Ada abbuchen, dann 50 auf ein nicht vorhandenes Konto gutschreiben (`owner = \'Ghost\'` — keine solche Zeile vorhanden, das UPDATE ändert 0 Zeilen und die Transaktion bleibt offen). Jetzt `ROLLBACK` und zeige, dass das Gesamtguthaben 300 über 2 Konten bleibt: `SUM(balance) AS total` und `COUNT(*) AS n`.',
          'Versuch dann im Sandkasten, was passiert wäre bei `COMMIT` statt ROLLBACK (die Summe sinkt auf 250 — Geld verschwindet aus dem Gesamtsystem!).',
        ],
      },
    },
  ],
};

/**
 * T5 (R8 content roadmap) — isolation, told as a story and replayed on one
 * connection: the classic lost update. Two "sessions" read the same balance,
 * both compute from the stale value, and the second write silently erases
 * the first. A real server with proper isolation would block or re-check;
 * here the learner watches the anomaly happen with their own eyes.
 */
export const txLostUpdate: Level = {
  id: 'tx-lost-update',
  name: {
    fa: 'انزوای شکسته: به‌روزرسانی گم‌شده (Lost Update)',
    en: 'Broken isolation: the lost update',
    de: 'Gebrochene Isolation: das verlorene Update',
  },
  hint: {
    fa: 'دو «خواندن» پشت سر هم انجام دهید (هر دو ۲۰۰ می‌بینند)، بعد حساب Ada را با `balance + 50` بالا ببرید (۲۵۰)، و بعد با مقدار **کهنه‌ای که session دوم خوانده بود** بازنویسی کنید: `SET balance = 200 + 10`. در پایان موجودی را نشان دهید — ۲۱۰ به‌جای ۳۱۰.',
    en: 'Do two "reads" back to back (both see 200), then raise Ada\u2019s account with `balance + 50` (250), and finally overwrite it with the **stale value the second session read**: `SET balance = 200 + 10`. Finish by showing the balance — 210 instead of 310.',
    de: 'Zwei „Lesungen“ hintereinander ausführen (beide sehen 200), dann Adas Konto mit `balance + 50` anheben (250) und schließlich mit dem **alten Wert, den die zweite Sitzung las**, überschreiben: `SET balance = 200 + 10`. Zum Schluss den Kontostand zeigen — 210 statt 310.',
  },
  schema: 'CREATE TABLE accounts (id INTEGER PRIMARY KEY, owner TEXT, balance REAL);',
  seed: "INSERT INTO accounts VALUES (1, 'Ada', 200), (2, 'Alan', 100);",
  solution: `SELECT balance AS read_by_a FROM accounts WHERE owner = 'Ada';
SELECT balance AS read_by_b FROM accounts WHERE owner = 'Ada';
UPDATE accounts SET balance = balance + 50 WHERE owner = 'Ada';
UPDATE accounts SET balance = 200 + 10 WHERE owner = 'Ada';
SELECT balance FROM accounts WHERE owner = 'Ada';`,
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['balance'],
    rows: [[210]],
    orderMatters: false,
    requires: ['select', 'update'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## چرا انزوا (Isolation) وجود دارد؟ یک داستان دو sessionی',
          'فرض کنید دو اپلیکیشن هم‌زمان به حساب Ada کار می‌کنند. هر دو **اول موجودی را می‌خوانند**: ۲۰۰. حالا session اول ۵۰ تا اضافه می‌کند و می‌نویسد: ۲۵۰ ✓. اما session دوم هنوز ۲۰۰ در ذهن دارد و کار خودش را روی همان عدد قدیم حساب می‌کند: ۲۰۰ + ۱۰ = ۲۱۰ — و این را **جای ۲۵۰ می‌نویسد**. کار session اول رسماً گم شد. به این می‌گویند **به‌روزرسانی گم‌شده (lost update)**.',
          'در یک پایگاه‌داده‌ی واقعی با انزوای درست، نوشتن session دوم یا بلاک می‌شد یا مجبور بود دوباره بخواند. سه آنومی کلاسیک بی‌انزوا:',
          '- **Dirty read:** خواندن تغییری که هنوز COMMIT نشده (و شاید رول‌بک شود).',
          '- **Lost update:** همین داستان بالا — دو نوشتن روی یک مقدار کهنه.',
          '- **Phantom:** دو بار خواندن یک کوئری و دیدن ردیف‌های جدید بین دو خوانش.',
        ],
        en: [
          '## Why does isolation exist? A two-session story',
          'Imagine two applications working on Ada\u2019s account at the same time. Both **read the balance first**: 200. Now session one adds 50 and writes: 250 ✓. But session two still holds 200 in its head and computes its own work on that stale number: 200 + 10 = 210 — and writes it **over the 250**. Session one\u2019s work is officially gone. This is the **lost update**.',
          'On a real server with proper isolation, session two\u2019s write would either block or be forced to re-read. The three classic anomalies without isolation:',
          '- **Dirty read:** reading a change that has not COMMITted yet (and might be rolled back).',
          '- **Lost update:** the story above — two writes over one stale value.',
          '- **Phantom:** running the same query twice and seeing new rows appear in between.',
        ],
        de: [
          '## Warum gibt es Isolation überhaupt? Eine Geschichte mit zwei Sitzungen',
          'Stell dir vor, zwei Anwendungen arbeiten gleichzeitig auf Adas Konto. Beide **lesen zuerst den Saldo**: 200. Jetzt fügt Sitzung eins 50 hinzu und schreibt: 250 ✓. Aber Sitzung zwei hält noch 200 im Kopf und rechnet ihr Ergebnis auf diese alte Zahl: 200 + 10 = 210 — und schreibt es **über die 250 hinweg**. Die Arbeit von Sitzung eins ist offiziell weg. Das ist das **verlorene Update**.',
          'Auf einem echten Server mit korrekter Isolation würde der Schreibvorgang von Sitzung zwei entweder blockiert oder zum erneuten Lesen gezwungen. Die drei klassischen Anomalien ohne Isolation:',
          '- **Dirty read:** eine Änderung lesen, die noch nicht committed ist (und vielleicht roll-backt wird).',
          '- **Lost update:** die Geschichte oben — zwei Schreibvorgänge über einen alten Wert.',
          '- **Phantom:** dieselbe Abfrage zweimal ausführen und dazwischen neue Zeilen sehen.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'این سناریو را با یک اتصال بازپخش کنید (دو session یکی پس از دیگری): اول **دو بار** موجودی Ada را بخوانید (هر دو ۲۰۰ نشان می‌دهند — مثل دو اپ که هم‌زمان خواندند). بعد کار session اول را انجام دهید: `UPDATE ... SET balance = balance + 50`. حالا کار session دوم را با **مقدار کهنه‌ای که خوانده بود** بنویسید: `UPDATE ... SET balance = 200 + 10`. در پایان موجودی Ada را نشان دهید: **۲۱۰** — در حالی که باید ۳۱۰ می‌شد. این عدد ۲۱۰، همان به‌روزرسانی گم‌شده است.',
        ],
        en: [
          '## Challenge Objective',
          'Replay this scenario on one connection (the two sessions run one after another): first read Ada\u2019s balance **twice** (both show 200 — like two apps reading at the same time). Then do session one\u2019s work: `UPDATE ... SET balance = balance + 50`. Now write session two\u2019s work using the **stale value it had read**: `UPDATE ... SET balance = 200 + 10`. Finish by showing Ada\u2019s balance: **210** — when it should have been 310. That 210 is the lost update.',
        ],
        de: [
          '## Ziel der Übung',
          'Spiele dieses Szenario mit einer Verbindung ab (die zwei Sitzungen laufen nacheinander): Lies zuerst Adas Saldo **zweimal** (beide zeigen 200 — wie zwei Apps, die gleichzeitig lasen). Mache dann die Arbeit von Sitzung eins: `UPDATE ... SET balance = balance + 50`. Schreibe jetzt die Arbeit von Sitzung zwei mit dem **alten Wert, den sie gelesen hatte**: `UPDATE ... SET balance = 200 + 10`. Zeige zum Schluss Adas Saldo: **210** — obwohl es 310 sein sollte. Diese 210 sind das verlorene Update.',
        ],
      },
    },
  ],
};

export const transactionLevels: Level[] = [
  beginCommit,
  atomicTransfer,
  rollback,
  acidConcepts,
  txLostUpdate,
];
