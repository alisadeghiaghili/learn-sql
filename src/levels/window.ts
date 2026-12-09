/**
 * Window Functions — ranking, running totals, and partitioned aggregates.
 * Fluently localized in Persian (fa), English (en), and German (de).
 */
import { shopSchema, shopSeed } from './shopSchema';
import type { Level } from './types';

export const ranking: Level = {
  id: 'win-rank',
  name: {
    fa: 'توابع رتبه‌بندی (ROW_NUMBER، RANK و DENSE_RANK)',
    en: 'Ranking Functions',
    de: 'Rangfunktionen (ROW_NUMBER, RANK & DENSE_RANK)',
  },
  hint: {
    fa: 'سه تابع را کنار هم ببینید: `ROW_NUMBER` (شماره یکتا)، `RANK` (جهش بعد از تساوی) و `DENSE_RANK` (بدون جهش)، همه بر اساس `quantity DESC`؛ خروجی را مرتب `quantity DESC, id` بدهید تا الگو دیده شود.',
    en: 'See the three side by side: `ROW_NUMBER` (unique), `RANK` (skips after ties) and `DENSE_RANK` (no gaps), all over `quantity DESC`; sort the output by `quantity DESC, id` so the pattern is visible.',
    de: 'Sieh dir die drei nebeneinander an: `ROW_NUMBER` (einmalig), `RANK` (überspringt nach Gleichstand) und `DENSE_RANK` (ohne Lücken), alle über `quantity DESC`; sortiere nach `quantity DESC, id`.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    'SELECT id, quantity, ROW_NUMBER() OVER (ORDER BY quantity DESC, id) AS rn, RANK() OVER (ORDER BY quantity DESC) AS rnk, DENSE_RANK() OVER (ORDER BY quantity DESC) AS drnk FROM orders ORDER BY quantity DESC, id;',
  golfPar: 1,
  goal: {
    type: 'result',
    columns: ['id', 'quantity', 'rn', 'rnk', 'drnk'],
    rows: [
      [4, 3, 1, 1, 1],
      [2, 2, 2, 2, 2],
      [6, 2, 3, 2, 2],
      [8, 2, 4, 2, 2],
      [1, 1, 5, 5, 3],
      [3, 1, 6, 5, 3],
      [5, 1, 7, 5, 3],
      [7, 1, 8, 5, 3],
      [9, 1, 9, 5, 3],
      [10, 1, 10, 5, 3],
    ],
    orderMatters: true,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## تفاوت کلیدی توابع پنجره‌ای با GROUP BY',
          'برخلاف `GROUP BY` که ردیف‌ها را در هم فشرده و جمع می‌کند، **Window Functions (توابع پنجره‌ای)** ردیف‌های ورودی را دست‌نخورده حفظ کرده و برای هر ردیف یک محاسبه تحلیلی اضافه می‌کنند.',
          '### ساختار OVER (...):',
          'هر تابع پنجره‌ای بعد از خودش با `OVER ( ... )` می‌آید؛ داخل پرانتز مشخص می‌شود «پنجره» روی چه ردیف‌هایی و به چه ترتیبی است. در این مرحله فقط `ORDER BY quantity DESC` می‌نویسیم تا رتبه‌ها بر اساس تعداد سفارش داده شود.',
          '### تفاوت انواع رتبه‌بندی (روی داده‌ی همین مرحله):',
          '- `ROW_NUMBER()`: یک شماره ترتیبی یکتا (1 تا 10) حتی اگر مقادیر برابر باشند.',
          '- `RANK()`: مقادیر مساوی رتبه یکسان می‌گیرند و رتبه بعدی جهش می‌کند — مقدار ۱ شش بار تکرار می‌شود، پس بعد از آن جهش به ۵ می‌خورد: (1, 2, 2, 2, 5, 5, 5, 5, 5, 5).',
          '- `DENSE_RANK()`: مقادیر مساوی رتبه یکسان می‌گیرند ولی هیچ فاصله‌ای ایجاد نمی‌شود: (1, 2, 2, 2, 3, 3, 3, 3, 3, 3).',
        ],
        en: [
          '## Window Functions vs GROUP BY',
          'Unlike `GROUP BY` which collapses rows into summary groups, **Window Functions** compute aggregate or positional calculations across related rows *without* collapsing them.',
          '### The OVER (...) syntax:',
          'Every window function is followed by `OVER ( ... )`; the parentheses define the *window* — which rows participate and in what order. Here we only write `ORDER BY quantity DESC` so ranks follow the ordered quantity.',
          '### Ranking behaviors on this very data:',
          '- `ROW_NUMBER()`: a unique sequential number (1 to 10) even when values are equal.',
          '- `RANK()`: ties share the same rank and the next rank jumps — quantity 1 appears six times, so the sequence is (1, 2, 2, 2, 5, 5, 5, 5, 5, 5).',
          '- `DENSE_RANK()`: ties share the same rank with no gaps: (1, 2, 2, 2, 3, 3, 3, 3, 3, 3).',
        ],
        de: [
          '## Fensterfunktionen vs. GROUP BY',
          'Im Gegensatz zu `GROUP BY`, das Zeilen verdichtet, berechnen **Fensterfunktionen** Werte über Zeilengruppen hinweg, *ohne* die Zeilenstruktur zu verändern.',
          '### Die OVER (...) Syntax:',
          'Jede Fensterfunktion wird von `OVER ( ... )` gefolgt; die Klammern definieren das *Fenster* — welche Zeilen teilnehmen und in welcher Reihenfolge. Hier schreiben wir nur `ORDER BY quantity DESC`.',
          '### Arten von Rangfolgen auf genau diesen Daten:',
          '- `ROW_NUMBER()`: Eindeutige fortlaufende Nummerierung (1 bis 10) selbst bei gleichen Werten.',
          '- `RANK()`: Gleiche Werte erhalten den gleichen Rang, danach wird übersprungen — die Menge 1 kommt sechsmal vor, also: (1, 2, 2, 2, 5, 5, 5, 5, 5, 5).',
          '- `DENSE_RANK()`: Gleiche Werte erhalten den gleichen Rang ohne Lücken: (1, 2, 2, 2, 3, 3, 3, 3, 3, 3).',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'برای هر سفارش، ستون‌های `id` و `quantity` را به همراه سه رتبه محاسبه کنید: `ROW_NUMBER() OVER (ORDER BY quantity DESC, id)` به نام `rn`، `RANK() OVER (ORDER BY quantity DESC)` به نام `rnk` و `DENSE_RANK() OVER (ORDER BY quantity DESC)` به نام `drnk` — و خروجی را به ترتیب `quantity DESC, id` مرتب کنید تا جهش‌ها و تکرارها قابل دیدن باشند.',
        ],
        en: [
          '## Challenge Objective',
          'For each order, return `id` and `quantity` plus three rankings: `ROW_NUMBER() OVER (ORDER BY quantity DESC, id)` as `rn`, `RANK() OVER (ORDER BY quantity DESC)` as `rnk`, and `DENSE_RANK() OVER (ORDER BY quantity DESC)` as `drnk` — sorted by `quantity DESC, id` so the jumps and repeats are visible.',
        ],
        de: [
          '## Ziel der Übung',
          'Gib für jede Bestellung `id` und `quantity` plus drei Rangfolgen aus: `ROW_NUMBER() OVER (ORDER BY quantity DESC, id)` als `rn`, `RANK() OVER (ORDER BY quantity DESC)` als `rnk` und `DENSE_RANK() OVER (ORDER BY quantity DESC)` als `drnk` — sortiert nach `quantity DESC, id`.',
        ],
      },
    },
  ],
};

export const runningTotal: Level = {
  id: 'win-running',
  name: {
    fa: 'مجموع تجمعی (Running Total)',
    en: 'Running Total (SUM OVER)',
    de: 'Laufende Summe (SUM OVER)',
  },
  hint: {
    fa: 'مجموع تجمعی را با `SUM(quantity) OVER (ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)` در ستون `running` حساب کنید.',
    en: 'Compute the running total with `SUM(quantity) OVER (ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)` in a column `running`.',
    de: 'Berechne die laufende Summe mit `SUM(quantity) OVER (ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)` in einer Spalte `running`.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    'SELECT id, quantity, SUM(quantity) OVER (ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running FROM orders ORDER BY id;',
  golfPar: 1,
  goal: {
    type: 'result',
    columns: ['id', 'quantity', 'running'],
    rows: [
      [1, 1, 1],
      [2, 2, 3],
      [3, 1, 4],
      [4, 3, 7],
      [5, 1, 8],
      [6, 2, 10],
      [7, 1, 11],
      [8, 2, 13],
      [9, 1, 14],
      [10, 1, 15],
    ],
    orderMatters: true,
    requires: ['select'],
  },
  altSolutions: [
    {
      note: {
        fa: 'مجموع تجمعی با زیرکوئری همبسته — همان کاری را می‌کند که `SUM(...) OVER (...)` یک‌خطی انجام می‌دهد، با روشی که پیش از توابع پنجره رایج بود: برای هر ردیف، مجموع همهٔ ردیف‌های تا همان ردیف. روی دادهٔ بزرگ کند است (O(n²))، ولی مکانیزم را کاملاً شفاف می‌کند.',
        en: 'Running total with a correlated subquery — the same job `SUM(...) OVER (...)` does in one line, with the method that was common before window functions: for each row, sum every row up to that one. Slow on big data (O(n²)), but it makes the mechanism completely explicit.',
        de: 'Laufende Summe mit einer korrelierten Subquery — dieselbe Arbeit, die `SUM(...) OVER (...)` in einer Zeile leistet, mit der Methode, die vor Fensterfunktionen üblich war: für jede Zeile die Summe aller Zeilen bis zu dieser. Auf großen Daten langsam (O(n²)), aber der Mechanismus wird vollständig sichtbar.',
      },
      sql: 'SELECT o1.id, o1.quantity,\n       (SELECT SUM(o2.quantity) FROM orders o2 WHERE o2.id <= o1.id) AS running\nFROM orders o1\nORDER BY o1.id;',
    },
  ],
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## محاسبه مجموع تجمعی (Cumulative Sum)',
          'با ترکیب توابع جمع مثل `SUM()` با بند `OVER (ORDER BY ...)`، مقادیر ردیف به ردیف با یکدیگر جمع می‌شوند.',
          'تعیین فریم پنجره (Window Frame):',
          '```sql',
          'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW',
          '```',
          'این عبارت صریحاً تعیین می‌کند که محاسبه از اولین ردیف جدول آغاز شده و تا ردیف جاری ادامه یابد.',
        ],
        en: [
          '## Calculating Running Totals',
          'By pairing `SUM()` with `OVER (ORDER BY ...)`, values accumulate continuously row by row.',
          'Explicit Window Frame definition:',
          '```sql',
          'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW',
          '```',
          'This explicitly defines that aggregation starts at the first row and accumulates up to the current row.',
        ],
        de: [
          '## Laufende Summen berechnen',
          'Durch die Kombination von `SUM()` mit `OVER (ORDER BY ...)` werden Werte Zeile für Zeile akkumuliert.',
          'Definition des Fensterrahmens (Window Frame):',
          '```sql',
          'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW',
          '```',
          'Dies legt fest, dass die Summe von der ersten Zeile bis zur aktuellen Zeile gebildet wird.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'برای هر سفارش به ترتیب `id`، ستون‌های `id` و `quantity` را همراه با مجموع تجمعی تعداد سفارش‌ها در ستون `running` نمایش دهید.',
        ],
        en: [
          '## Challenge Objective',
          'Show each order with a running total of `quantity` ordered by `id` as `running`.',
        ],
        de: [
          '## Ziel der Übung',
          'Geben Sie jede Bestellung mit einer fortlaufenden Summe der Menge als `running` aus, sortiert nach `id`.',
        ],
      },
    },
  ],
};

export const partitionBy: Level = {
  id: 'win-partition',
  name: {
    fa: 'افراز پنجره (PARTITION BY)',
    en: 'Window Partitioning (PARTITION BY)',
    de: 'Fenster-Partitionierung (PARTITION BY)',
  },
  hint: {
    fa: 'هر شهر باید چند نفر داشته باشد تا رتبه‌بندی داخلش دیده شود؛ `PARTITION BY city ORDER BY age DESC` و `COALESCE` برای NULL شهرها.',
    en: 'Each city needs several people for the ranking inside it to be visible: `PARTITION BY city ORDER BY age DESC`, and `COALESCE` for NULL cities.',
    de: 'Jede Stadt braucht mehrere Personen, damit das Ranking sichtbar ist: `PARTITION BY city ORDER BY age DESC` und `COALESCE` für NULL-Städte.',
  },
  schema: `
CREATE TABLE people (
  id INTEGER PRIMARY KEY,
  name TEXT,
  city TEXT,
  age INTEGER
);
`,
  seed: `
INSERT INTO people (id, name, city, age) VALUES
  (1, 'Ann', 'London', 30),
  (2, 'Ben', 'London', 35),
  (3, 'Cal', 'London', 22),
  (4, 'Dot', 'Paris', 41),
  (5, 'Eve', 'Paris', 29),
  (6, 'Fay', 'Berlin', 52),
  (7, 'Gil', 'Berlin', 18),
  (8, 'Hal', NULL, 40),
  (9, 'Iva', NULL, 33);
`,
  solution:
    "SELECT name, COALESCE(city, '(no city)') AS city, RANK() OVER (PARTITION BY city ORDER BY age DESC) AS city_rank FROM people ORDER BY city, city_rank, name;",
  golfPar: 1,
  goal: {
    type: 'result',
    columns: ['name', 'city', 'city_rank'],
    rows: [
      ['Hal', '(no city)', 1],
      ['Iva', '(no city)', 2],
      ['Fay', 'Berlin', 1],
      ['Gil', 'Berlin', 2],
      ['Ben', 'London', 1],
      ['Ann', 'London', 2],
      ['Cal', 'London', 3],
      ['Dot', 'Paris', 1],
      ['Eve', 'Paris', 2],
    ],
    orderMatters: true,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## افراز داده‌ها با PARTITION BY',
          'بند `PARTITION BY` پنجره محاسبات را به بخش‌های مجزا بر اساس مقادیر یک ستون تقسیم می‌کند و در ابتدای هر بخش، شمارش یا تجمیع را از نو آغاز می‌کند.',
          '```sql',
          'RANK() OVER (PARTITION BY city ORDER BY age DESC)',
          '```',
          'در این مثال، رتبه‌بندی سن افراد به صورت مستقل درون هر شهر محاسبه می‌شود؛ پس در هر شهر، پیرترین نفر رتبه ۱ می‌گیرد.',
          '> 💡 **ردیف‌های NULL شهر:** در SQLite ردیف‌هایی که `city` آن‌ها NULL است، خودشان یک «بخش» جداگانه می‌سازند. اگر بخواهید در نتیجه دیده شوند، باید صریحاً نگه داشته‌شان یا مقدار جایگزین (مثل `COALESCE(city, \'(no city)\')`) بنویسید — `WHERE city IS NOT NULL` آن‌ها را بی‌سروصدا حذف می‌کند.',
        ],
        en: [
          '## Partitioning Windows with PARTITION BY',
          '`PARTITION BY` subdivides rows into distinct buckets based on column values. Calculations reset at the boundary of each partition.',
          '```sql',
          'RANK() OVER (PARTITION BY city ORDER BY age DESC)',
          '```',
          'Here, age ranking is calculated independently within each city; the oldest person in each city gets rank 1.',
          '> 💡 **NULL city rows:** In SQLite, rows where `city` is NULL form their own partition. To keep them visible in the result, either keep them explicitly or substitute a value (e.g. `COALESCE(city, \'(no city)\')`) — `WHERE city IS NOT NULL` drops them silently.',
        ],
        de: [
          '## Partitionierung mit PARTITION BY',
          '`PARTITION BY` unterteilt die Zeilen anhand von Spaltenwerten in Gruppen. Berechnungen beginnen für jede Partition neu.',
          '```sql',
          'RANK() OVER (PARTITION BY city ORDER BY age DESC)',
          '```',
          'Hier wird das Altersranking unabhängig innerhalb jeder Stadt ermittelt; der Älteste einer Stadt erhält Rang 1.',
          '> 💡 **NULL-Städtezeilen:** In SQLite bilden Zeilen mit NULL in `city` ihre eigene Partition. Halte sie sichtbar, indem du sie explizit behältst oder einen Ersatzwert schreibst (z. B. `COALESCE(city, \'(ohne Stadt)\')`) — `WHERE city IS NOT NULL` entfernt sie unsichtbar.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'هر شهر در این داده چند نفر دارد، پس رتبه‌بندی داخلش قابل مشاهده است. همه افراد (شامل شهرهای NULL) را رتبه‌بندی کنید: `name`، `city` (با `COALESCE(city, \'(no city)\')`) و `city_rank` (رتبه سن نزولی درون هر شهر)، مرتب بر اساس `city, city_rank, name`.',
        ],
        en: [
          '## Challenge Objective',
          'Each city here has several people, so the ranking inside is visible. Rank everyone (including NULL cities): `name`, `city` (via `COALESCE(city, \'(no city)\')`) and `city_rank` (age descending within each city), ordered by `city, city_rank, name`.',
        ],
        de: [
          '## Ziel der Übung',
          'Jede Stadt hat hier mehrere Personen, das Ranking ist sichtbar. Ordne alle (inkl. NULL-Städte) nach `name`, `city` (via `COALESCE(city, \'(ohne Stadt)\')`) und `city_rank` (Alter absteigend je Stadt), sortiert nach `city, city_rank, name`.',
        ],
      },
    },
  ],
};

export const lagLead: Level = {
  id: 'win-laglead',
  name: {
    fa: 'دسترسی به ردیف‌های مجاور (LAG و LEAD)',
    en: 'Positional Navigation (LAG / LEAD)',
    de: 'Positionsfunktionen (LAG & LEAD)',
  },
  hint: {
    fa: 'قیمتِ ردیف قبلی با `LAG(price) OVER (ORDER BY id)` و قیمتِ ردیف بعدی با `LEAD(price) OVER (ORDER BY id)` بگیرید؛ ستون‌ها را `prev_price` و `next_price` نام بگذارید.',
    en: 'Take the previous row\'s price with `LAG(price) OVER (ORDER BY id)` and the next row\'s price with `LEAD(price) OVER (ORDER BY id)`; name the columns `prev_price` and `next_price`.',
    de: 'Nimm den Preis der vorherigen Zeile mit `LAG(price) OVER (ORDER BY id)` und den der nächsten mit `LEAD(price) OVER (ORDER BY id)`; nenne die Spalten `prev_price` und `next_price`.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    'SELECT id, price, LAG(price) OVER (ORDER BY id) AS prev_price, LEAD(price) OVER (ORDER BY id) AS next_price FROM products ORDER BY id;',
  golfPar: 1,
  goal: {
    type: 'result',
    columns: ['id', 'price', 'prev_price', 'next_price'],
    rows: [
      [1, 89.5, null, 24],
      [2, 24, 89.5, 39.9],
      [3, 39.9, 24, 249],
      [4, 249, 39.9, 45],
      [5, 45, 249, null],
    ],
    orderMatters: true,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## پیمایش ردیف‌های قبلی و بعدی با LAG و LEAD',
          'برای مقایسه یک ردیف با ردیف قبلی یا بعدی (مثلاً محاسبه رشد فروش ماه جاری نسبت به ماه قبل)، نیازی به سلف‌جوین‌های سنگین ندارید:',
          '- `LAG(col)`: مقدار ستون را در ردیف **قبلی** بازمی‌گرداند.',
          '- `LEAD(col)`: مقدار ستون را در ردیف **بعدی** بازمی‌گرداند.',
          'ردیف‌های مرزی که همسایه قبلی یا بعدی ندارند مقدار `NULL` دریافت می‌کنند.',
        ],
        en: [
          '## Navigating Adjacent Rows with LAG and LEAD',
          'Comparing a row with its predecessor or successor (e.g. month-over-month growth) is simple with positional window functions:',
          '- `LAG(col)`: Looks back to the **previous** row.',
          '- `LEAD(col)`: Looks ahead to the **next** row.',
          'Boundary edges without an adjacent neighbor yield `NULL`.',
        ],
        de: [
          '## Benachbarte Zeilen mit LAG und LEAD abrufen',
          'Der Vergleich einer Zeile mit der vorherigen oder nächsten Zeile gelingt elegant über Positionsfunktionen:',
          '- `LAG(col)`: Liest den Wert der **vorherigen** Zeile.',
          '- `LEAD(col)`: Liest den Wert der **nächsten** Zeile.',
          'Grenzzeilen ohne Nachbarn erhalten automatisch `NULL`.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'برای هر کالا به ترتیب `id`، ستون‌های `id` و `price` را همراه با قیمت کالای قبلی (`prev_price`) و قیمت کالای بعدی (`next_price`) نمایش دهید.',
        ],
        en: [
          '## Challenge Objective',
          'For each product ordered by `id`, display its `price`, previous price as `prev_price`, and next price as `next_price`.',
        ],
        de: [
          '## Ziel der Übung',
          'Geben Sie für jedes Produkt sortiert nach `id` den aktuellen Preis, den vorherigen Preis als `prev_price` und den nächsten Preis als `next_price` aus.',
        ],
      },
    },
  ],
};

/**
 * Moving average with an explicit ROWS frame: the window slides one row at
 * a time, unlike the UNBOUNDED frame of the running-total level.
 */
export const movingAverage: Level = {
  id: 'win-movavg',
  name: {
    fa: 'میانگین متحرک با frame بازه‌ای',
    en: 'Moving average with a framed window',
    de: 'Gleitender Durchschnitt mit gerahmtem Fenster',
  },
  hint: {
    fa: 'از `AVG(quantity) OVER (...)` استفاده کنید ولی frame را محدود کنید: `ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING` و نتیجه را با `ROUND(..., 2)` گرد کنید.',
    en: 'Use `AVG(quantity) OVER (...)` but bound the frame: `ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING`, and round with `ROUND(..., 2)`.',
    de: 'Verwenden Sie `AVG(quantity) OVER (...)` mit begrenztem Rahmen: `ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING`, und runden Sie mit `ROUND(..., 2)`.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: `SELECT id, quantity,
       ROUND(AVG(quantity) OVER (
         ORDER BY id
         ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING
       ), 2) AS movavg
FROM orders
ORDER BY id;`,
  golfPar: 1,
  goal: {
    type: 'result',
    columns: ['id', 'quantity', 'movavg'],
    rows: [
      [1, 1, 1.5],
      [2, 2, 1.33],
      [3, 1, 2],
      [4, 3, 1.67],
      [5, 1, 2],
      [6, 2, 1.33],
      [7, 1, 1.67],
      [8, 2, 1.33],
      [9, 1, 1.33],
      [10, 1, 1],
    ],
    orderMatters: true,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## frame: پنجره را باز و بسته کنید',
          'در level مجموع تجمعی، frame پیش‌فرض `UNBOUNDED PRECEDING AND CURRENT ROW` بود — یعنی «از ابتدا تا اینجا». اما برای **میانگین متحرک** می‌خواهیم فقط چند ردیف اطراف را ببینیم:',
          '```sql',
          'ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING',
          '```',
          'یعنی «خودم + یکی قبل + یکی بعد». این پنجره با هر ردیف یک step جلو می‌رود — مثل یک ذره‌بین که روی داده سر می‌خورد.',
          '> 💡 ردیف اول Before هیچ ردیفی ندارد و ردیف آخر After ندارد؛ SQLite به‌صورت پیش‌فرض بازه را کوتاه می‌کند (نه NULL).',
        ],
        en: [
          '## Frames: open and close the window',
          'In the running-total level the default frame was `UNBOUNDED PRECEDING AND CURRENT ROW` — "from the start up to here". But for a **moving average** we only want the rows around us:',
          '```sql',
          'ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING',
          '```',
          'That is "myself + one before + one after". The window slides one row at a time — like a magnifier gliding over the data.',
          '> 💡 The first row has no "before" and the last no "after"; SQLite shrinks the frame by default (instead of returning NULL).',
        ],
        de: [
          '## Rahmen: Fenster öffnen und schließen',
          'Im Lauflevel betrug der Standardrahmen `UNBOUNDED PRECEDING AND CURRENT ROW` — „vom Anfang bis hier“. Für einen **gleitenden Durchschnitt** wollen wir aber nur die Zeilen um uns herum:',
          '```sql',
          'ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING',
          '```',
          'Also „ich selbst + eine davor + eine danach“. Das Fenster rutscht Zeile für Zeile weiter — wie eine Lupe, die über die Daten gleitet.',
          '> 💡 Die erste Zeile hat kein „davor“, die letzte kein „danach“; SQLite verkleinert den Rahmen standardmäßig (statt NULL zurückzugeben).',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'میانگین متحرک ۳ ردیفهٔ `quantity` را با frame بازه‌ای و `ROUND(..., 2)` برای هر سفارش (به‌ترتیب id) برگردانید.'],
        en: ['## Challenge Objective', 'Return the 3-row moving average of `quantity` for every order, using the framed window and `ROUND(..., 2)`; show results ordered by id.'],
        de: ['## Ziel der Übung', 'Gib den gleitenden 3-Zeilen-Durchschnitt von `quantity` pro Bestellung (sortiert nach id) mit gerahmtem Fenster und `ROUND(..., 2)` zurück.'],
      },
    },
  ],
};

/**
 * NTILE: position-based bucketing — unlike RANK family, ties never matter.
 */
export const ntileBuckets: Level = {
  id: 'win-ntile',
  name: {
    fa: 'تقسیم به سطل با NTILE',
    en: 'Bucketing with NTILE',
    de: 'Eimerbildung mit NTILE',
  },
  hint: {
    fa: '`NTILE(4) OVER (ORDER BY quantity DESC, id)` ردیف‌ها را به ۴ سطل **از نظر موقعیت** تقسیم می‌کند — به مقدار ربطی ندارد.',
    en: '`NTILE(4) OVER (ORDER BY quantity DESC, id)` splits the rows into 4 buckets **by position** — values do not matter.',
    de: '`NTILE(4) OVER (ORDER BY quantity DESC, id)` teilt die Zeilen **nach Position** in 4 Eimer — Werte spielen keine Rolle.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: `SELECT id, quantity,
       NTILE(4) OVER (ORDER BY quantity DESC, id) AS quartile
FROM orders
ORDER BY id;`,
  golfPar: 1,
  goal: {
    type: 'result',
    columns: ['id', 'quantity', 'quartile'],
    rows: [
      [1, 1, 2],
      [2, 2, 1],
      [3, 1, 2],
      [4, 3, 1],
      [5, 1, 3],
      [6, 2, 1],
      [7, 1, 3],
      [8, 2, 2],
      [9, 1, 4],
      [10, 1, 4],
    ],
    orderMatters: true,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## NTILE: سطل‌ها را با موقعیت پر کن، نه با مقدار',
          'خانوادهٔ RANK به **مقدار** نگاه می‌کند (مقادیر برابر = رتبهٔ برابر). اما `NTILE(n)` می‌پرسد: «این n سطل را چطور per ردیف پر کنم؟» — فقط موقعیت در ترتیب نهایی مهم است.',
          '> 💡 ۱۰ ردیف را در ۴ سطل: دو سطل اول ۳ ردیف و دو سطل دوم ۲ ردیف می‌گیرند (ردیف‌های اضافه از چپ پر می‌شوند). دو سفارش با `quantity` برابر ممکن است در سطل‌های متفاوتی بیفتند — این تفاوت اصلی‌اش با RANK است.',
        ],
        en: [
          '## NTILE: fill buckets by position, not by value',
          'The RANK family looks at **values** (equal values = equal rank). But `NTILE(n)` asks: "how do I fill these n buckets row by row?" — only the position in the final order matters.',
          '> 💡 10 rows into 4 buckets: the first two buckets get 3 rows and the last two get 2 (extra rows fill from the left). Two orders with equal `quantity` can land in different buckets — that is its key difference from RANK.',
        ],
        de: [
          '## NTILE: Eimer nach Position, nicht nach Wert füllen',
          'Die RANK-Familie schaut auf **Werte** (gleiche Werte = gleicher Rang). Aber `NTILE(n)` fragt: „Wie fülle ich diese n Eimer Zeile für Zeile?“ — nur die Position in der endgültigen Ordnung zählt.',
          '> 💡 10 Zeilen in 4 Eimer: die ersten zwei Eimer bekommen 3 Zeilen, die letzten zwei 2 (die übrigen Zeilen füllen von links). Zwei Bestellungen mit gleichem `quantity` können in verschiedene Eimer fallen — der Hauptunterschied zu RANK.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'سفارش‌ها را بر اساس `quantity` نزولی (و در تساوی، id) مرتب‌شده به ۴ چهارک (quartile) با `NTILE(4)` بشکنید و به‌ترتیب id نشان دهید.'],
        en: ['## Challenge Objective', 'Split the orders into 4 quartiles with `NTILE(4)` after ordering by `quantity` descending (id as tie-break), shown in id order.'],
        de: ['## Ziel der Übung', 'Teilen Sie die Bestellungen mit `NTILE(4)` in 4 Quartile, nach `quantity` absteigend sortiert (id als Tie-Break), angezeigt in id-Reihenfolge.'],
      },
    },
  ],
};

/**
 * FIRST_VALUE over a partition: read another row's value without collapsing
 * anything — the window keeps every row.
 */
export const firstValuePerGroup: Level = {
  id: 'win-firstvalue',
  name: {
    fa: 'FIRST_VALUE: بزرگ‌ترین سفارش هر مشتری',
    en: 'FIRST_VALUE: biggest order per customer',
    de: 'FIRST_VALUE: größte Bestellung pro Kunde',
  },
  hint: {
    fa: '`FIRST_VALUE(id) OVER (PARTITION BY customer_id ORDER BY quantity DESC, id)` بزرگ‌ترین سفارش را برای هر ردیف می‌آورد؛ با `DISTINCT` هر مشتری را یک‌بار نشان دهید.',
    en: '`FIRST_VALUE(id) OVER (PARTITION BY customer_id ORDER BY quantity DESC, id)` brings the biggest order to every row; use `DISTINCT` to show each customer once.',
    de: '`FIRST_VALUE(id) OVER (PARTITION BY customer_id ORDER BY quantity DESC, id)` bringt die größte Bestellung in jede Zeile; mit `DISTINCT` erscheint jeder Kunde nur einmal.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: `SELECT DISTINCT customer_id,
       FIRST_VALUE(id) OVER (
         PARTITION BY customer_id
         ORDER BY quantity DESC, id
       ) AS biggest_order_id
FROM orders;`,
  golfPar: 1,
  goal: {
    type: 'result',
    columns: ['customer_id', 'biggest_order_id'],
    rows: [
      [1, 2],
      [2, 8],
      [3, 4],
      [4, 6],
      [5, 7],
    ],
    orderMatters: false,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## خواندن ردیف‌های دیگر، بدون فرو ریختن',
          'GROUP BY ردیف‌ها را فرو می‌ریزد. توابع پنجره‌ای چیز دیگری می‌کنند: **همهٔ ردیف‌ها را نگه می‌دارند** و به هر ردیف، مقداری از ردیف‌های *دیگر* (هم‌پارتیشنی) را نشان می‌دهند.',
          '- `FIRST_VALUE(col)`: مقدار اولین ردیف پنجره.',
          '- `LAST_VALUE(col)`: مقدار آخرین ردیف (مراقب frame باشید!).',
          '- `NTH_VALUE(col, k)`: مقدار ردیف k-um.',
          'اینجا: «بزرگ‌ترین سفارش هر مشتری» — با `PARTITION BY customer_id ORDER BY quantity DESC` اولین ردیف هر پارتیشن همان بزرگ‌ترین است. `DISTINCT` تکرارهای per-سفارش را به یک ردیف per-مشتری تبدیل می‌کند.',
        ],
        en: [
          '## Reading other rows without collapsing',
          'GROUP BY collapses rows. Window functions do something else: they **keep every row** and attach to each row a value from *other* rows (in the same partition).',
          '- `FIRST_VALUE(col)`: the value of the window\u2019s first row.',
          '- `LAST_VALUE(col)`: the value of the last row (mind the frame!).',
          '- `NTH_VALUE(col, k)`: the value of the k-th row.',
          'Here: "each customer\u2019s biggest order" — with `PARTITION BY customer_id ORDER BY quantity DESC` the first row of each partition is exactly the biggest. `DISTINCT` folds the per-order repetition into one row per customer.',
        ],
        de: [
          '## Andere Zeilen lesen, ohne zusammenzufassen',
          'GROUP BY faltet Zeilen zusammen. Fensterfunktionen etwas anderes: sie **halten jede Zeile** und hängen an jede Zeile einen Wert aus *anderen* Zeilen (derselben Partition).',
          '- `FIRST_VALUE(col)`: der Wert der ersten Fensterzeile.',
          '- `LAST_VALUE(col)`: der Wert der letzten Zeile (Vorsicht mit dem Rahmen!).',
          '- `NTH_VALUE(col, k)`: der Wert der k-ten Zeile.',
          'Hier: „die größte Bestellung jedes Kunden“ — mit `PARTITION BY customer_id ORDER BY quantity DESC` ist die erste Zeile jeder Partition genau die größte. `DISTINCT` faltet die Wiederholung pro Bestellung auf eine Zeile pro Kunde zusammen.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'برای هر مشتری، شناسهٔ **بزرگ‌ترین** سفارشش (بیشترین quantity؛ در تساوی، کوچک‌ترین id) را با `FIRST_VALUE` و `DISTINCT` برگردانید.'],
        en: ['## Challenge Objective', 'For each customer, return the id of their **biggest** order (highest quantity; smallest id on ties) using `FIRST_VALUE` and `DISTINCT`.'],
        de: ['## Ziel der Übung', 'Gib pro Kunden die ID seiner **größten** Bestellung zurück (höchste quantity; kleinste id bei Gleichstand) mit `FIRST_VALUE` und `DISTINCT`.'],
      },
    },
  ],
};

export const windowLevels: Level[] = [ranking, runningTotal, partitionBy, lagLead, movingAverage, ntileBuckets, firstValuePerGroup];
