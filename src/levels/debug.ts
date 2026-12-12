/**
 * Debugging sequence — broken-query repair levels.
 *
 * Every level pre-fills the editor (via `initialSql`) with a query that runs
 * but produces the wrong answer, mirroring the traps the course taught
 * explicitly: `= NULL`, the LEFT JOIN + WHERE degradation, the NOT IN + NULL
 * trap, join fan-out, and the missing ORDER BY. The learner's job is to read
 * the symptom, recall the cause, and fix the query.
 */

import { shopSchema, shopSeed } from './shopSchema';
import type { Level } from './types';

/** Shop seed plus a customer with a NULL city and no orders (ids 6). */
const debugShopSeed = `
${shopSeed}
INSERT INTO customers (id, name, city, signup_year) VALUES
  (6, 'Margaret Hamilton', NULL, 2023);
`;

/**
 * D1 — `= NULL` never matches: the three-valued logic trap.
 */
export const debugNullEquality: Level = {
  id: 'debug-null-equality',
  name: {
    fa: 'تعمیر: مقایسه با NULL',
    en: 'Fix: Comparing with NULL',
    de: 'Reparatur: Vergleich mit NULL',
  },
  hint: {
    fa: 'مقایسه با `NULL` با `=` هرگز TRUE نمی‌شود؛ برای ارزش تهی از `IS NULL` استفاده کن.',
    en: 'Comparing with `NULL` via `=` is never TRUE; use `IS NULL` for missing values.',
    de: 'Der Vergleich mit `NULL` über `=` ist nie TRUE; für fehlende Werte `IS NULL` verwenden.',
  },
  schema: shopSchema,
  seed: debugShopSeed,
  initialSql: `SELECT name FROM customers WHERE city = NULL;`,
  solution: `SELECT name FROM customers WHERE city IS NULL;`,
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['name'],
    rows: [['Margaret Hamilton']],
    orderMatters: false,
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## علامتِ خرابی',
          'این کوئری باید «مشتریِ بدون شهر» را پیدا کند، ولی **هیچ ردیفی برنمی‌گرداند** — در حالی که مگر می‌شود مشتریِ بدون شهر وجود نداشته باشد؟',
          '> ⚠️ **علت:** در منطق سه‌ارزشهٔ SQL، `city = NULL` نه TRUE است نه FALSE — بلکه **UNKNOWN** است. WHERE فقط ردیف‌های TRUE را نگه می‌دارد، پس هیچ ردیفی نمی‌ماند. هیچ‌وقت با `=` یا `!=` با NULL مقایسه نکن.',
        ],
        en: [
          '## The symptom',
          'This query should find the customer **without a city**, but it returns **zero rows** — can a customer really have no city?',
          '> ⚠️ **Cause:** in SQL three-valued logic, `city = NULL` is neither TRUE nor FALSE — it is **UNKNOWN**. WHERE keeps only TRUE rows, so nothing survives. Never compare with `=` or `!=`.',
        ],
        de: [
          '## Das Symptom',
          'Diese Abfrage soll den Kunden **ohne Stadt** finden, liefert aber **null Zeilen** — kann ein Kunde wirklich keine Stadt haben?',
          '> ⚠️ **Ursache:** in der dreiwertigen Logik ist `city = NULL` weder TRUE noch FALSE — sondern **UNKNOWN**. WHERE behält nur TRUE-Zeilen, also überlebt nichts. Niemals mit `=` oder `!=` vergleichen.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'کوئری خراب را طوری تعمیر کن که نام مشتریِ بدون شهر برگردانده شود.'],
        en: ['## Challenge Objective', 'Repair the broken query so it returns the name of the customer without a city.'],
        de: ['## Ziel der Übung', 'Repariere die kaputte Abfrage, damit der Name des Kunden ohne Stadt zurückgegeben wird.'],
      },
    },
  ],
};

/**
 * D2 — a right-table condition in WHERE silently degrades LEFT JOIN to INNER.
 */
export const debugLeftJoinWhere: Level = {
  id: 'debug-left-join-where',
  name: {
    fa: 'تعمیر: تلهٔ WHERE در LEFT JOIN',
    en: 'Fix: the WHERE trap in LEFT JOIN',
    de: 'Reparatur: die WHERE-Falle bei LEFT JOIN',
  },
  hint: {
    fa: 'شرطِ جدول سمت راست را یا حذف کن یا به `ON` منتقل کن؛ در `WHERE` بماندنش ردیف‌های NULL را می‌خورد.',
    en: 'Remove the right-table condition or move it into `ON`; left in `WHERE` it eats the NULL-preserved rows.',
    de: 'Entferne die Bedingung der rechten Tabelle oder verschiebe sie in `ON`; in `WHERE` frisst sie die NULL-Zeilen.',
  },
  schema: shopSchema,
  seed: debugShopSeed,
  initialSql: `SELECT customers.name, orders.id
FROM customers
LEFT JOIN orders ON orders.customer_id = customers.id
WHERE orders.id > 0;`,
  solution: `SELECT customers.name, orders.id
FROM customers
LEFT JOIN orders ON orders.customer_id = customers.id;`,
  golfPar: 1,
  difficulty: 4,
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
      ['Margaret Hamilton', null],
    ],
    orderMatters: false,
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## علامتِ خرابی',
          'کوئری `LEFT JOIN` دارد، پس باید **همهٔ** مشتری‌ها — حتی بدون سفارش — برگردند. اما مگر می‌شود ردیفِ Margaret Hamilton غایب باشد؟',
          '> ⚠️ **علت:** شرط `WHERE orders.id > 0` روی ستونِ جدول *راست* است. ردیف‌های بدون سفارش مقدار `NULL` دارند و `NULL > 0` UNKNOWN است — پس LEFT JOIN بی‌صدا به INNER JOIN تنزل پیدا می‌کند. شرط‌های جدول راست را در `ON` بگذار (یا اگر بی‌معناست، حذف کن).',
        ],
        en: [
          '## The symptom',
          'The query has a `LEFT JOIN`, so **every** customer — even one without orders — should come back. How can Margaret Hamilton be missing?',
          '> ⚠️ **Cause:** `WHERE orders.id > 0` filters on a *right-table* column. Order-less rows carry `NULL`, and `NULL > 0` is UNKNOWN — so the LEFT JOIN silently degrades into an INNER JOIN. Put right-table conditions in `ON` (or drop them when meaningless).',
        ],
        de: [
          '## Das Symptom',
          'Die Abfrage hat ein `LEFT JOIN`, also müsste **jeder** Kunde — auch ohne Bestellung — zurückkommen. Wie kann Margaret Hamilton fehlen?',
          '> ⚠️ **Ursache:** `WHERE orders.id > 0` filtert eine Spalte der *rechten* Tabelle. Zeilen ohne Bestellung tragen `NULL`, und `NULL > 0` ist UNKNOWN — das LEFT JOIN wird stillschweigend zum INNER JOIN. Bedingungen der rechten Tabelle gehören in `ON` (oder entfallen, wenn sinnlos).',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'تعمیر کن تا هر مشتری با شناسهٔ سفارش‌هایش برگردد — مشتریِ بدون سفارش هم با `NULL` ظاهر شود (۱۱ ردیف).'],
        en: ['## Challenge Objective', 'Repair it so every customer comes back with their order ids — the order-less customer appears with `NULL` too (11 rows).'],
        de: ['## Ziel der Übung', 'Repariere, damit jeder Kunde mit seinen Bestell-IDs zurückkommt — der Kunde ohne Bestellung erscheint mit `NULL` (11 Zeilen).'],
      },
    },
  ],
};

/**
 * D3 — NOT IN with a NULL inside the subquery wipes out the whole result.
 */
export const debugNotInNull: Level = {
  id: 'debug-not-in-null',
  name: {
    fa: 'تعمیر: تلهٔ NOT IN و NULL',
    en: 'Fix: the NOT IN + NULL trap',
    de: 'Reparatur: die NOT IN + NULL-Falle',
  },
  hint: {
    fa: 'اگر زیرکوئری حتی یک NULL داشته باشد، `NOT IN` هیچ ردیفی برنمی‌گرداند. NULLها را از لیست بیرون کن یا از `NOT EXISTS` استفاده کن.',
    en: 'If the subquery contains even one NULL, `NOT IN` matches nothing. Filter NULLs out of the list or use `NOT EXISTS`.',
    de: 'Enthält die Unterabfrage ein NULL, liefert `NOT IN` nichts. Filtere NULLs aus der Liste oder nutze `NOT EXISTS`.',
  },
  schema: shopSchema,
  seed: debugShopSeed,
  initialSql: `SELECT name FROM customers
WHERE city NOT IN (SELECT city FROM customers WHERE signup_year >= 2021);`,
  solution: `SELECT name FROM customers
WHERE city IS NOT NULL
  AND city NOT IN (
    SELECT city FROM customers
    WHERE signup_year >= 2021 AND city IS NOT NULL
  );`,
  golfPar: 1,
  difficulty: 5,
  goal: {
    type: 'result',
    columns: ['name'],
    rows: [['Ada Lovelace'], ['Alan Turing'], ['Grace Hopper']],
    orderMatters: false,
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## علامتِ خرابی',
          'می‌خواهیم مشتریانی را یابیم که شهرشان در فهرست «ثبت‌نام‌های ۲۰۲۱ به بعد» **نیست**. کوئری خراب... هیچ‌کس را برنمی‌گرداند! نه Ada، نه Alan، نه Grace.',
          '> ⚠️ **علت:** Margaret Hamilton (ثبت‌نام ۲۰۲۳) شهر `NULL` دارد و وارد زیرکوئری می‌شود. `city NOT IN (... , NULL, ...)` برای **هر** ردیفی UNKNOWN می‌شود — چون «در مجموعه‌ای که احتمالاً NULL دارد نیست» را نمی‌توان اثبات کرد. یک NULL کافی است تا کل نتیجه صفر شود.',
        ],
        en: [
          '## The symptom',
          'We want customers whose city is **not** in the "signed up since 2021" list. The broken query returns... nobody! Not Ada, not Alan, not Grace.',
          '> ⚠️ **Cause:** Margaret Hamilton (signed up 2023) has a `NULL` city and lands inside the subquery. `city NOT IN (... , NULL, ...)` evaluates to UNKNOWN for *every* row — "not in a set that may contain NULL" cannot be proven. One single NULL zeroes the whole result.',
        ],
        de: [
          '## Das Symptom',
          'Gesucht sind Kunden, deren Stadt **nicht** in der Liste „seit 2021 registriert“ steht. Die kaputte Abfrage liefert... niemanden! Weder Ada, noch Alan, noch Grace.',
          '> ⚠️ **Ursache:** Margaret Hamilton (registriert 2023) hat eine `NULL`-Stadt und landet in der Unterabfrage. `city NOT IN (... , NULL, ...)` ist für *jede* Zeile UNKNOWN. Ein einzelnes NULL genügt, um das gesamte Ergebnis auf null zu setzen.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'تعمیر کن تا مشتریانی برگردند که شهرشان (و آن شهر NULL نیست) در فهرست ۲۰۲۱ به بعد نیست — یعنی Ada، Alan و Grace.'],
        en: ['## Challenge Objective', 'Repair it so the customers whose city (which is not NULL) is absent from the since-2021 list come back — Ada, Alan and Grace.'],
        de: ['## Ziel der Übung', 'Repariere, damit die Kunden zurückkommen, deren Stadt (und die nicht NULL ist) nicht in der Liste seit 2021 steht — Ada, Alan und Grace.'],
      },
    },
  ],
};

/**
 * D4 — joining two independent one-to-many tables multiplies rows and
 * inflates SUM; the fan-out trap.
 */
export const debugFanoutSum: Level = {
  id: 'debug-fanout-sum',
  name: {
    fa: 'تعمیر: تورم SUM در اثر fan-out',
    en: 'Fix: SUM inflated by fan-out',
    de: 'Reparatur: durch Fan-out aufgeblähte SUM',
  },
  hint: {
    fa: 'دو جدولِ یک‌به‌چند را هم‌زمان جوین نکن؛ این کار مسیرها را در هم ضرب می‌کند. برای دقایق هر مشتری فقط `visits` را جوین کن.',
    en: 'Do not join two independent one-to-many tables at once — they multiply each other\u2019s rows. Join only `visits` for per-customer minutes.',
    de: 'Verlinke zwei unabhängige Eins-viele-Tabellen nicht gleichzeitig — sie multiplizieren sich. Für Minuten pro Kunde nur `visits` joinen.',
  },
  schema: `
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE visits (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  minutes INTEGER NOT NULL
);

CREATE TABLE purchases (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  amount REAL NOT NULL
);
`,
  seed: `
INSERT INTO customers (id, name) VALUES
  (1, 'Ada Lovelace'),
  (2, 'Alan Turing'),
  (3, 'Grace Hopper');

INSERT INTO visits (id, customer_id, minutes) VALUES
  (1, 1, 30),
  (2, 1, 60),
  (3, 2, 45),
  (4, 3, 15);

INSERT INTO purchases (id, customer_id, amount) VALUES
  (1, 1, 10.0),
  (2, 1, 20.0),
  (3, 1, 5.0),
  (4, 2, 30.0);
`,
  initialSql: `SELECT c.name, SUM(v.minutes) AS total_minutes
FROM customers c
JOIN visits v ON v.customer_id = c.id
JOIN purchases p ON p.customer_id = c.id
GROUP BY c.name;`,
  solution: `SELECT c.name, SUM(v.minutes) AS total_minutes
FROM customers c
JOIN visits v ON v.customer_id = c.id
GROUP BY c.name;`,
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['name', 'total_minutes'],
    rows: [
      ['Ada Lovelace', 90],
      ['Alan Turing', 45],
      ['Grace Hopper', 15],
    ],
    orderMatters: false,
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## علامتِ خرابی',
          'گزارش «مجموع دقایق هر مشتری» دو مشکل دارد: برای Ada عدد **۵۴۰** برمی‌گرداند (در حالی که ۳۰+۶۰=۹۰ است!) و Grace Hopper **کاملاً غایب** است.',
          '> ⚠️ **علت:** `visits` و `purchases` دو رابطهٔ مستقلِ یک‌به‌چند از `customers` هستند. جوین هم‌زمان آن‌ها مسیرها را در هم ضرب می‌کند: ۲ بازدید × ۳ خرید = ۶ ردیف برای Ada، و SUM هر دقایقی را ۶ بار جمع می‌کند. Grace هم چون خریدی ندارد با INNER JOIN حذف می‌شود.',
          '> 💡 **قانون سرانگشتی:** قبل از SUM بعد از join بپرس «این join چند ردیف از هر ردیفِ اصلی می‌سازد؟» اگر پاسخ بیش از ۱ است، یا جدول اضافی را بردار یا قبل از جوین تجمیع کن.',
        ],
        en: [
          '## The symptom',
          'The "total minutes per customer" report has two bugs: Ada comes back as **540** (when 30+60=90!) and Grace Hopper is **missing entirely**.',
          '> ⚠️ **Cause:** `visits` and `purchases` are two independent one-to-many relations from `customers`. Joining both multiplies their rows: 2 visits × 3 purchases = 6 rows for Ada, so SUM adds her minutes six times. Grace vanishes because she has no purchase and the join is INNER.',
          '> 💡 **Rule of thumb:** before SUM-after-join ask "how many rows does this join make per source row?" If the answer is more than 1, drop the extra table or aggregate before joining.',
        ],
        de: [
          '## Das Symptom',
          'Der Bericht „Minuten pro Kunde“ hat zwei Fehler: Ada erscheint als **540** (ob 30+60=90!) und Grace Hopper **fehlt komplett**.',
          '> ⚠️ **Ursache:** `visits` und `purchases` sind zwei unabhängige Eins-viele-Beziehungen zu `customers`. Wer beide joint, multipliziert die Zeilen: 2 Besuche × 3 Käufe = 6 Zeilen für Ada, also summiert SUM ihre Minuten sechsmal. Grace verschwindet, weil sie keinen Kauf hat und der Join INNER ist.',
          '> 💡 **Faustregel:** Frage vor SUM nach dem Join: „Wie viele Zeilen entstehen pro Ausgangszeile?“ Bei mehr als 1 die zusätzliche Tabelle weglassen oder vor dem Join aggregieren.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'تعمیر کن تا مجموع دقایقِ **درست** هر سه مشتری برگردد: Ada ۹۰، Alan ۴۵، Grace ۱۵.'],
        en: ['## Challenge Objective', 'Repair it so the **correct** total minutes for all three customers come back: Ada 90, Alan 45, Grace 15.'],
        de: ['## Ziel der Übung', 'Repariere, damit die **korrekten** Minutensummen aller drei Kunden zurückkommen: Ada 90, Alan 45, Grace 15.'],
      },
    },
  ],
};

/**
 * D5 — LIMIT without ORDER BY: the row order is whatever the engine feels
 * like; the mission demands a deterministic top-3.
 */
export const debugOrderMissing: Level = {
  id: 'debug-order-missing',
  name: {
    fa: 'تعمیر: LIMIT بدون ORDER BY',
    en: 'Fix: LIMIT without ORDER BY',
    de: 'Reparatur: LIMIT ohne ORDER BY',
  },
  hint: {
    fa: 'بدون `ORDER BY` ترتیب ردیف‌ها تعریف‌نشده است؛ برای «۳ نفر آخر» باید صریحاً مرتب کنی.',
    en: 'Without `ORDER BY` the row order is undefined; a deterministic "last 3 signups" needs an explicit sort.',
    de: 'Ohne `ORDER BY` ist die Reihenfolge undefiniert; für deterministische „letzten 3 Anmeldungen“ braucht es eine explizite Sortierung.',
  },
  schema: shopSchema,
  seed: debugShopSeed,
  initialSql: `SELECT name FROM customers LIMIT 3;`,
  solution: `SELECT name FROM customers ORDER BY signup_year DESC LIMIT 3;`,
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['name'],
    rows: [['Margaret Hamilton'], ['Barbara Liskov'], ['Edsger Dijkstra']],
    orderMatters: true,
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## علامتِ خرابی',
          'مأموریت: «سه مشتریِ **اخیراً** ثبت‌نام‌شده». کوئری خراب سه ردیف برمی‌گرداند — اما نه آن سه ردیف! گاهی درست است، گاهی غلط، و بدترین بخشش: **بدون هیچ هشداری** ممکن است روزی درست به‌نظر برسد.',
          '> ⚠️ **علت:** بدون `ORDER BY`، ترتیب ردیف‌ها در SQL **تعریف‌نشده** است — موتور هرطور که دلش بخواهد (معمولاً ترتیب فیزیکی ذخیره) برمی‌گرداند. `LIMIT 3` یعنی «۳ ردیفِ هر که»، نه «۳ ردیفِ بهترین».',
        ],
        en: [
          '## The symptom',
          'Mission: the three **most recently** signed-up customers. The broken query returns three rows — but not the right three! It may be right today, wrong tomorrow, and worst of all: it can look correct **with no warning at all**.',
          '> ⚠️ **Cause:** without `ORDER BY`, row order in SQL is **undefined** — the engine returns whatever order it likes (usually physical storage order). `LIMIT 3` means "any 3 rows", not "the best 3 rows".',
        ],
        de: [
          '## Das Symptom',
          'Auftrag: die drei **zuletzt** registrierten Kunden. Die kaputte Abfrage liefert drei Zeilen — aber nicht die richtigen! Mal richtig, mal falsch, und am schlimmsten: sie kann **ohne jede Warnung** korrekt aussehen.',
          '> ⚠️ **Ursache:** Ohne `ORDER BY` ist die Reihenfolge in SQL **undefiniert** — die Engine liefert, wie sie will (meist physische Speicherreihenfolge). `LIMIT 3` heißt „beliebige 3 Zeilen“, nicht „die besten 3 Zeilen“.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'تعمیر کن تا سه مشتریِ اخیراً ثبت‌نام‌شده **به‌ترتیب از تازه‌ترین به قدیمی‌ترین** برگردند: Margaret، Barbara، Edsger.'],
        en: ['## Challenge Objective', 'Repair it so the three most recently signed-up customers come back **newest first**: Margaret, Barbara, Edsger.'],
        de: ['## Ziel der Übung', 'Repariere, damit die drei zuletzt registrierten Kunden **zuerst die neueste** zurückkommen: Margaret, Barbara, Edsger.'],
      },
    },
  ],
};

export const debugLevels: Level[] = [
  debugNullEquality,
  debugLeftJoinWhere,
  debugNotInNull,
  debugFanoutSum,
  debugOrderMissing,
];