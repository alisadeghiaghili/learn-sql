/**
 * JSON in the database (R11 content roadmap) — SQLite's JSON1: documents
 * inside a TEXT column, path extraction with NULL for missing keys (which
 * connects back to COALESCE), and arrays exploded into rows with json_each.
 * All probes verified against the live engine before writing (C6 discipline).
 */
import type { Level } from './types';

const profilesSchema = `
CREATE TABLE profiles (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  data TEXT NOT NULL
);

INSERT INTO profiles (id, name, data) VALUES
  (1, 'Ada',   '{"role": "admin", "theme": "dark"}'),
  (2, 'Alan',  '{"role": "user"}'),
  (3, 'Grace', '{"theme": "light", "2fa": true}');
`;

/**
 * J1 — json_extract basics: pull fields out of a JSON document, and handle
 * missing keys with COALESCE (json_extract returns NULL — the learner met
 * this pattern in the functions sequence).
 */
export const jsonExtract: Level = {
  id: 'json-extract',
  name: {
    fa: 'JSON داخل جدول: استخراج با json_extract',
    en: 'JSON inside a table: extracting with json_extract',
    de: 'JSON in einer Tabelle: Extrahieren mit json_extract',
  },
  hint: {
    fa: 'با `json_extract(data, \'$.role\')` هر فیلد را با مسیر `$.نام‌فیلد` بیرون بکشید. کلید غایب NULL برمی‌گرداند — همان‌جا `COALESCE(..., \'guest\')` بگذار تا نقش پیش‌فرض بگیرد.',
    en: 'Pull each field with `json_extract(data, \'$.role\')` using the `$.field-name` path. A missing key comes back as NULL — put `COALESCE(..., \'guest\')` right there so the role gets a default.',
    de: 'Holen Sie jedes Feld mit `json_extract(data, \'$.role\')` über den Pfad `$.feldname`. Ein fehlender Schlüssel kommt als NULL zurück — setzen Sie gleich danach `COALESCE(..., \'guest\')`, damit die Rolle einen Standard erhält.',
  },
  schema: profilesSchema,
  seed: '',
  solution: `SELECT name,
       COALESCE(json_extract(data, '$.role'), 'guest') AS role,
       json_extract(data, '$.theme') AS theme
FROM profiles
ORDER BY id;`,
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['name', 'role', 'theme'],
    rows: [
      ['Ada', 'admin', 'dark'],
      ['Alan', 'user', null],
      ['Grace', 'guest', 'light'],
    ],
    orderMatters: true,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## یک سند JSON، داخل یک ستون',
          'بعضی داده‌ها ساختار ثابت ندارند: پروفایل کاربر، تنظیمات، پاسخ API. به‌جای ستون‌ستون کردن همه‌چیز، یک **سند JSON** را در یک ستون TEXT ذخیره می‌کنند: `\'{"role": "admin", "theme": "dark"}\'`.',
          'برای خواندنش، مسیر می‌نویسید: `json_extract(data, \'$.role\')` — یعنی «از ریشه‌ی سند (`$`) برو به فیلد `role`». تودرتو هم پشتیبانی می‌شود: `\'$.a.b\'`.',
          '> 💡 نکته‌ی مهم: کلیدِ **غایب** خطا نمی‌دهد — NULL برمی‌گرداند. اگر یادتان باشد، در مرحله‌ی توابع با `COALESCE` یاد گرفتید که NULL را به مقدار پیش‌فرض تبدیل کنید؛ همین‌جا دقیقاً به کار می‌آید.',
        ],
        en: [
          '## A JSON document, inside one column',
          'Some data has no fixed shape: user profiles, settings, API responses. Instead of a column per field, they store a **JSON document** in a TEXT column: `\'{"role": "admin", "theme": "dark"}\'`.',
          'To read it you write a path: `json_extract(data, \'$.role\')` — "from the document root (`$`) go to the `role` field". Nesting works too: `\'$.a.b\'`.',
          '> 💡 Important: a **missing** key is not an error — it returns NULL. Remember `COALESCE` from the functions sequence? Turning NULL into a default is exactly the pattern you need here.',
        ],
        de: [
          '## Ein JSON-Dokument, in einer Spalte',
          'Manche Daten haben keine feste Form: Nutzerprofile, Einstellungen, API-Antworten. Statt einer Spalte pro Feld wird ein **JSON-Dokument** in einer TEXT-Spalte gespeichert: `\'{"role": "admin", "theme": "dark"}\'`.',
          'Zum Lesen schreibt man einen Pfad: `json_extract(data, \'$.role\')` — „von der Dokumentwurzel (`$`) zum Feld `role`“. Verschachtelung funktioniert auch: `\'$.a.b\'`.',
          '> 💡 Wichtig: Ein **fehlender** Schlüssel ist kein Fehler — er gibt NULL zurück. Erinnern Sie sich an `COALESCE` aus dem Funktionen-Level? NULL in einen Standardwert zu drehen, ist genau das Muster, das Sie hier brauchen.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'از جدول `profiles` سه ستون برگردانید: `name`، و `role` با `json_extract` (اگر فیلد role در سند نبود، مقدار `\'guest\'` با `COALESCE`)، و `theme` هم با `json_extract` (بدون پیش‌فرض — تهی بماند اگر نبود). به‌ترتیب id.',
        ],
        en: [
          '## Challenge Objective',
          'From the `profiles` table return three columns: `name`, and `role` via `json_extract` (with `\'guest\'` as the default via `COALESCE` when the role field is absent), and `theme` also via `json_extract` (no default — leave it empty when missing). Ordered by id.',
        ],
        de: [
          '## Ziel der Übung',
          'Geben Sie aus der Tabelle `profiles` drei Spalten zurück: `name`, und `role` per `json_extract` (mit `\'guest\'` als Standard per `COALESCE`, wenn das role-Feld fehlt), und `theme` ebenfalls per `json_extract` (ohne Standard — leer lassen, wenn es fehlt). Sortiert nach id.',
        ],
      },
    },
  ],
};

const postsSchema = `
CREATE TABLE posts (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  tags TEXT NOT NULL
);

INSERT INTO posts (id, title, tags) VALUES
  (1, 'Intro to JOINs',      '["joins", "beginners"]'),
  (2, 'Window functions',    '["windows", "advanced"]'),
  (3, 'Recursive CTEs',      '["ctes", "recursive", "advanced"]');
`;

/**
 * J2 — arrays inside JSON: explode them into rows with json_each (a
 * table-valued function) and aggregate per tag. The expression-index trick
 * (CREATE INDEX on json_extract) is mentioned in the dialog — verified
 * working by the R11 probe.
 */
export const jsonArrays: Level = {
  id: 'json-arrays',
  name: {
    fa: 'آرایه در JSON: باز کردن با json_each',
    en: 'Arrays inside JSON: exploding them with json_each',
    de: 'Arrays in JSON: Aufsplitten mit json_each',
  },
  hint: {
    fa: '`json_each(posts.tags)` آرایه‌ی هر پست را به چند ردیف تبدیل می‌کند (هر برچسب یک ردیف)؛ آن را با کاما به جدول `posts` وصل کنید و روی ستون `value` گروه‌بندی و بشمارید.',
    en: '`json_each(posts.tags)` turns each post\u2019s array into several rows (one per tag); comma-join it with the `posts` table and group/count on the `value` column.',
    de: '`json_each(posts.tags)` macht aus dem Array jedes Posts mehrere Zeilen (eine pro Tag); verbinden Sie es mit Komma an die Tabelle `posts` und gruppieren/zählen Sie über die Spalte `value`.',
  },
  schema: postsSchema,
  seed: '',
  solution: `SELECT j.value AS tag, COUNT(*) AS n
FROM posts, json_each(posts.tags) j
GROUP BY j.value
ORDER BY j.value;`,
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['tag', 'n'],
    rows: [
      ['advanced', 2],
      ['beginners', 1],
      ['ctes', 1],
      ['joins', 1],
      ['recursive', 1],
      ['windows', 1],
    ],
    orderMatters: true,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## آرایه داخل JSON: یک ستون، چند مقدار',
          'ستون `tags` هر پست یک **آرایه** است: `\'["joins", "beginners"]\'`. برای گروه‌بندی روی برچسب‌ها باید آرایه را **به ردیف تبدیل** کنید — و `json_each` همین کار را می‌کند: یک تابع-جدول (table-valued function) که هر عنصر آرایه را به یک ردیف با ستون‌های `key`/`value`/`type` تبدیل می‌کند.',
          '```sql',
          'FROM posts, json_each(posts.tags) j',
          '```',
          'این «وصل با کاما» یعنی: برای هر ردیف `posts`، ردیف‌های `json_each` آن را هم تولید کن — مثل یک JOIN درونی با تابع. حالا `GROUP BY j.value` یعنی «به ازای هر برچسب».',
          '> 💡 برای کوئری‌های پرتکرار روی فیلدهای JSON می‌توانید **ایندکس روی عبارت** بسازید: `CREATE INDEX ... ON posts(json_extract(tags, \'$[0]\'))` — پایگاه‌داده ایندکس را روی خروجی عبارت نگه می‌دارد؛ در sandbox با EXPLAIN امتحانش کنید!',
        ],
        en: [
          '## An array inside JSON: one column, many values',
          'Each post\u2019s `tags` column is an **array**: `\'["joins", "beginners"]\'`. To group by tags you must turn the array **into rows** — and `json_each` does exactly that: a table-valued function producing one row per array element with `key`/`value`/`type` columns.',
          '```sql',
          'FROM posts, json_each(posts.tags) j',
          '```',
          'This "comma join" means: for every `posts` row, also produce its `json_each` rows — like an INNER JOIN with a function. Now `GROUP BY j.value` means "per tag".',
          '> 💡 For frequent queries on JSON fields you can build an **expression index**: `CREATE INDEX ... ON posts(json_extract(tags, \'$[0]\'))` — the database keeps the index on the expression\u2019s output (try it in the sandbox with EXPLAIN!).',
        ],
        de: [
          '## Ein Array in JSON: eine Spalte, viele Werte',
          'Die Spalte `tags` jedes Posts ist ein **Array**: `\'["joins", "beginners"]\'`. Um nach Tags zu gruppieren, müssen Sie das Array **in Zeilen verwandeln** — und `json_each` tut genau das: eine table-valued function, die pro Array-Element eine Zeile mit den Spalten `key`/`value`/`type` erzeugt.',
          '```sql',
          'FROM posts, json_each(posts.tags) j',
          '```',
          'Dieser „Komma-Join" bedeutet: Für jede `posts`-Zeile werden zusätzlich ihre `json_each`-Zeilen erzeugt — wie ein INNER JOIN mit einer Funktion. Jetzt heißt `GROUP BY j.value` „pro Tag".',
          '> 💡 Für häufige Abfragen auf JSON-Felder können Sie einen **Expressions-Index** bauen: `CREATE INDEX ... ON posts(json_extract(tags, \'$[0]\'))` — die Datenbank hält den Index auf die Ausgabe des Ausdrucks (probieren Sie es im Sandbox mit EXPLAIN!).',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'برای هر برچسب، تعداد پست‌ها را بشمارید: جدول `posts` را با `json_each(posts.tags)` به‌صورت وصل کامایی باز کنید، روی `value` گروه‌بندی کنید و `tag` و `n` را به‌ترتیب الفبای برچسب برگردانید.',
        ],
        en: [
          '## Challenge Objective',
          'Count the posts per tag: explode the `posts` table with `json_each(posts.tags)` as a comma join, group by `value`, and return `tag` and `n` ordered alphabetically by tag.',
        ],
        de: [
          '## Ziel der Übung',
          'Zählen Sie die Posts pro Tag: Sprengen Sie die Tabelle `posts` mit `json_each(posts.tags)` als Komma-Join auf, gruppieren Sie nach `value` und geben Sie `tag` und `n` alphabetisch nach Tag sortiert zurück.',
        ],
      },
    },
  ],
};

export const jsonLevels: Level[] = [jsonExtract, jsonArrays];
