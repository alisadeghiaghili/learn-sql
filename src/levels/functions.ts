/**
 * Functions & CASE sequence — scalar functions, string/math/date helpers,
 * conditional logic, and NULL-forgiving wrappers.
 * Fluently localized in Persian (fa), English (en), and German (de).
 */
import { shopSchema, shopSeed } from './shopSchema';
import { peopleSchema, peopleSeed, supportSchema, supportSeed } from './customSchemas';
import type { Level } from './types';

export const stringFns: Level = {
  id: 'fn-string',
  name: {
    fa: 'توابع رشته‌ای',
    en: 'String Functions',
    de: 'Zeichenfolgenfunktionen',
  },
  hint: {
    fa: 'برای کیبورد، نام آن، شکل بزرگ‌حروفش (با `UPPER`) به نام `upper_name` و طولش (با `LENGTH`) به نام `len` را بگیرید.',
    en: 'For the Keyboard, return its name, its uppercase form via `UPPER` as `upper_name`, and its length via `LENGTH` as `len`.',
    de: 'Gib für die Tastatur ihren Namen, die Großschreibform via `UPPER` als `upper_name` und die Länge via `LENGTH` als `len` aus.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    "SELECT name, UPPER(name) AS upper_name, LENGTH(name) AS len FROM products WHERE name = 'Keyboard';",
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['name', 'upper_name', 'len'],
    rows: [['Keyboard', 'KEYBOARD', 8]],
    orderMatters: false,
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## توابع تبدیل رشته در SQL',
          'توابع اسکالر مقادیر ورودی را تغییر شکل می‌دهند:',
          '- `UPPER(s)`: تبدیل تمام حروف به حروف بزرگ انگلیسی.',
          '- `LOWER(s)`: تبدیل تمام حروف به حروف کوچک انگلیسی.',
          '- `LENGTH(s)`: شمارش تعداد کاراکترها.',
          '- `SUBSTR(s, start, len)`: برش و جداسازی بخشی از رشته.',
        ],
        en: [
          '## Scalar String Functions',
          'String functions transform text columns row by row:',
          '- `UPPER(s)`: Converts text to uppercase.',
          '- `LOWER(s)`: Converts text to lowercase.',
          '- `LENGTH(s)`: Counts character length.',
          '- `SUBSTR(s, start, len)`: Extracts a substring.',
        ],
        de: [
          '## Skalare Textfunktionen',
          'Zeichenfolgenfunktionen transformieren Textwerte zeilenweise:',
          '- `UPPER(s)`: Konvertiert in Großbuchstaben.',
          '- `LOWER(s)`: Konvertiert in Kleinbuchstaben.',
          '- `LENGTH(s)`: Ermittelt die Zeichenlänge.',
          '- `SUBSTR(s, start, len)`: Schneidet einen Teilstring aus.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'برای محصول کیبورد (`name = \'Keyboard\'`)، ستون‌های `name`، حروف بزرگ آن به نام `upper_name` و طول کاراکترهای آن به نام `len` را برگردانید.',
        ],
        en: [
          '## Challenge Objective',
          'For the Keyboard product, return `name`, its uppercase form as `upper_name`, and its length as `len`.',
        ],
        de: [
          '## Ziel der Übung',
          'Geben Sie für die Tastatur (`Keyboard`) den Namen, den Namen in Großbuchstaben als `upper_name` und die Länge als `len` aus.',
        ],
      },
    },
  ],
};

export const concat: Level = {
  id: 'fn-concat',
  name: {
    fa: 'اتصال رشته‌ها (Concatenation)',
    en: 'String Concatenation',
    de: 'Zeichenfolgen-Verkettung',
  },
  hint: {
    fa: 'با عملگر `||` متن "costs … dollars" را از قیمت بسازید و کل رشته را به نام `price_text` در بیاورید (کالای با شناسه ۱).',
    en: 'Build the text "costs … dollars" from the price with the `||` operator and return the whole string as `price_text` (product id 1).',
    de: 'Baue den Text "costs … dollars" aus dem Preis mit dem `||`-Operator und gib die ganze Zeichenfolge als `price_text` aus (Produkt ID 1).',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    "SELECT name, 'costs ' || price || ' dollars' AS price_text FROM products WHERE id = 1;",
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['name', 'price_text'],
    rows: [['Keyboard', 'costs 89.5 dollars']],
    orderMatters: false,
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## الحاق متن‌ها با عملگر ||',
          'در استاندارد SQL و به‌ویژه SQLite، عملگر الحاق دو خط عمودی `||` است.',
          '```sql',
          "'costs ' || price || ' dollars'",
          '```',
          'مقادیر عددی یا تاریخ‌ها به صورت خودکار به متن تبدیل شده و در میان جملات قرار می‌گیرند.',
          '> ⚠️ **NULL در الحاق:** اگر هر یک از قطعات `NULL` باشد، کل نتیجه `NULL` می‌شود — `SELECT \'x\' || NULL;` برابر `NULL` است! (تابع `CONCAT()` در MySQL از NULLها رد می‌شود؛ در PostgreSQL `||` همان رفتار SQLite را دارد.) برای مقادیر ممکن-NULL از `COALESCE` استفاده کنید: `\'x\' || COALESCE(y, \'\')`.',
        ],
        en: [
          '## String Concatenation Operator (||)',
          'In SQL standards and SQLite, the concatenation operator is `||`.',
          '```sql',
          "'costs ' || price || ' dollars'",
          '```',
          'Numeric and date types are automatically coerced into strings during concatenation.',
          '> ⚠️ **NULL in concatenation:** if any part is `NULL`, the whole result is `NULL` — `SELECT \'x\' || NULL;` is `NULL`! (MySQL\'s `CONCAT()` skips NULLs; PostgreSQL\'s `||` behaves like SQLite.) Use `COALESCE` for possibly-NULL parts: `\'x\' || COALESCE(y, \'\')`.',
        ],
        de: [
          '## Zeichenfolgen verbinden mit dem || Operator',
          'In Standard-SQL und SQLite werden Zeichenfolgen mit dem Operator `||` verknüpft.',
          '```sql',
          "'costs ' || price || ' dollars'",
          '```',
          'Zahlen werden automatisch in Text konvertiert und nahtlos eingebettet.',
          '> ⚠️ **NULL in der Verkettung:** Ist ein Teil `NULL`, ist das ganze Ergebnis `NULL` — `SELECT \'x\' || NULL;` ergibt `NULL`! (MySQLs `CONCAT()` überspringt NULLs; PostgreSQLs `||` verhält sich wie SQLite.) Für eventuell-NULL-Teile `COALESCE` nutzen: `\'x\' || COALESCE(y, \'\')`.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'برای محصول با شناسه ۱، نام و متنی مثل "costs 89.5 dollars" را با نام مستعار `price_text` استخراج کنید.',
        ],
        en: [
          '## Challenge Objective',
          'For product id 1, return `name` and format price into "costs 89.5 dollars" under alias `price_text`.',
        ],
        de: [
          '## Ziel der Übung',
          'Geben Sie für Produkt 1 den Namen und den formatierten Preistext "costs 89.5 dollars" als `price_text` aus.',
        ],
      },
    },
  ],
};

export const mathFns: Level = {
  id: 'fn-math',
  name: {
    fa: 'توابع ریاضی',
    en: 'Math Functions',
    de: 'Mathematische Funktionen',
  },
  hint: {
    fa: 'برای ماوس (id ۲): قیمت، قیمت با ۱۰٪ مالیات (با `ROUND`) به نام `with_tax` و فاصله‌ی مطلق تا ۲۴۹ (با `ABS`) به نام `diff`.',
    en: 'For the Mouse (id 2): the price, the price plus 10% tax (via `ROUND`) as `with_tax`, and the absolute distance to 249 (via `ABS`) as `diff`.',
    de: 'Für die Maus (ID 2): den Preis, den Preis plus 10% Steuer (via `ROUND`) als `with_tax` und den absoluten Abstand zu 249 (via `ABS`) als `diff`.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    'SELECT price, ROUND(price * 1.1) AS with_tax, ABS(price - 249) AS diff FROM products WHERE id = 2;',
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['price', 'with_tax', 'diff'],
    rows: [[24, 26, 225]],
    orderMatters: false,
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## محاسبات ریاضی در کوئری‌ها',
          'می‌توانید به طور مستقیم عملگرهای ریاضی `+`, `-`, `*`, `/` را روی ستون‌ها اعمال کنید و از توابع استاندارد کمک بگیرید:',
          '- `ROUND(val)`: گرد کردن به نزدیک‌ترین عدد صحیح.',
          '- `ABS(val)`: قدر مطلق عدد (فاصله بدون علامت منفی).',
          '> ⚠️ **تقسیم صحیح:** وقتی هر دو طرف `/` عدد صحیح باشند، نتیجه هم صحیح می‌ماند — `SELECT 5 / 2;` برابر `2` است، نه `2.5` (MySQL استثناست: `2.5000` برمی‌گرداند). برای نتیجه‌ی اعشاری، یکی از طرف‌ها را اعشاری کنید: `5.0 / 2` → `2.5` یا `CAST(5 AS REAL) / 2`.',
        ],
        en: [
          '## Mathematical Expressions and Built-ins',
          'You can apply standard arithmetic (`+`, `-`, `*`, `/`) directly to numeric columns:',
          '- `ROUND(val)`: Rounds to nearest integer.',
          '- `ABS(val)`: Absolute value magnitude.',
          '> ⚠️ **Integer division:** when both operands are whole numbers, `/` keeps the result whole — `SELECT 5 / 2;` returns `2`, not `2.5` (MySQL is the exception: it returns `2.5000`). For a decimal result, make one operand real: `5.0 / 2` → `2.5`, or `CAST(5 AS REAL) / 2`.',
        ],
        de: [
          '## Mathematische Ausdrücke und Funktionen',
          'Arithmetische Operatoren (`+`, `-`, `*`, `/`) können direkt auf Spalten angewendet werden:',
          '- `ROUND(val)`: Rundet auf die nächste Ganzzahl.',
          '- `ABS(val)`: Liefert den Betrag (Absolutwert).',
          '> ⚠️ **Ganzzahldivision:** Sind beide Operanden ganze Zahlen, bleibt das Ergebnis ganzzahlig — `SELECT 5 / 2;` liefert `2`, nicht `2.5` (MySQL ist die Ausnahme: `2.5000`). Für ein Dezimalergebnis einen Operanden als Float schreiben: `5.0 / 2` → `2.5` oder `CAST(5 AS REAL) / 2`.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'برای محصول شماره ۲ (ماوس): قیمت، قیمت با ۱۰٪ مالیات گردشده به نام `with_tax` و اختلاف قیمت آن با ۲۴۹ به نام `diff` را استخراج کنید.',
        ],
        en: [
          '## Challenge Objective',
          'For product 2 (Mouse): output `price`, price with 10% tax rounded as `with_tax`, and absolute distance from 249 as `diff`.',
        ],
        de: [
          '## Ziel der Übung',
          'Geben Sie für Produkt 2 (Maus) den Preis, den gerundeten Preis inkl. 10% Steuer als `with_tax` und die Differenz zu 249 als `diff` aus.',
        ],
      },
    },
  ],
};

export const dateFns: Level = {
  id: 'fn-date',
  name: {
    fa: 'توابع تاریخ و زمان',
    en: 'Date & Time Functions',
    de: 'Datums- und Zeitfunktionen',
  },
  hint: {
    fa: 'برای سفارش ۱: تاریخ، سال‌ماه (با `strftime`) به نام `month` و روز بعد (با `date(…, \'+1 day\')`) به نام `next_day`.',
    en: 'For order 1: the date, the year-month (via `strftime`) as `month`, and the following day (via `date(d, +1 day)`) as `next_day`.',
    de: 'Für Bestellung 1: das Datum, das Jahr-Monat (via `strftime`) als `month` und den Folgetag (via `date(d, +1 day)`) als `next_day`.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    "SELECT order_date, strftime('%Y-%m', order_date) AS month, date(order_date, '+1 day') AS next_day FROM orders WHERE id = 1;",
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['order_date', 'month', 'next_day'],
    rows: [['2024-01-12', '2024-01', '2024-01-13']],
    orderMatters: false,
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## کار با تاریخ در SQLite',
          'در SQLite تاریخ‌ها به صورت رشته‌ی استاندارد ایزو (`YYYY-MM-DD`) نگهداری می‌شوند:',
          "- `strftime('%Y-%m', d)`: استخراج بخش سال و ماه.",
          "- `date(d, '+1 day')`: اضافه کردن یا کم کردن روزها و بازه‌ها به تاریخ.",
          '> 💡 **نکته‌ی دیالکت:** این توابع خاصِ SQLite هستند. پایگاه‌های دیگر انواع بومی `DATE`/`TIMESTAMP` دارند و توابع متفاوتی استفاده می‌کنند — مثلاً PostgreSQL: `to_char(d, \'YYYY-MM\')` و `d + INTERVAL \'1 day\'`؛ MySQL: `DATE_FORMAT(d, \'%Y-%m\')` و `DATE_ADD(d, INTERVAL 1 DAY)`.',
        ],
        en: [
          '## Working with Dates in SQLite',
          'SQLite stores dates as ISO 8601 strings (`YYYY-MM-DD`):',
          "- `strftime('%Y-%m', d)`: Extracts year and month components.",
          "- `date(d, '+1 day')`: Shifts dates forward or backward by intervals.",
          '> 💡 **Dialect note:** these functions are SQLite-specific. Other databases have native `DATE`/`TIMESTAMP` types and different functions — e.g. PostgreSQL: `to_char(d, \'YYYY-MM\')` and `d + INTERVAL \'1 day\'`; MySQL: `DATE_FORMAT(d, \'%Y-%m\')` and `DATE_ADD(d, INTERVAL 1 DAY)`.',
        ],
        de: [
          '## Mit Datumsangaben in SQLite arbeiten',
          'SQLite legt Datumsangaben als ISO-Zeichenfolgen (`YYYY-MM-DD`) ab:',
          "- `strftime('%Y-%m', d)`: Extrahiert Jahr und Monat.",
          "- `date(d, '+1 day')`: Verschiebt ein Datum um ein Intervall.",
          '> 💡 **Dialekt-Hinweis:** Diese Funktionen sind SQLite-spezifisch. Andere Datenbanken haben native `DATE`/`TIMESTAMP`-Typen und andere Funktionen — z. B. PostgreSQL: `to_char(d, \'YYYY-MM\')` und `d + INTERVAL \'1 day\'`; MySQL: `DATE_FORMAT(d, \'%Y-%m\')` und `DATE_ADD(d, INTERVAL 1 DAY)`.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'برای سفارش شماره ۱: تاریخ سفارش (`order_date`)، سال و ماه آن به نام `month` و یک روز پس از آن به نام `next_day` را نمایش دهید.',
        ],
        en: [
          '## Challenge Objective',
          'For order id 1: display its `order_date`, extracted year-month as `month`, and the following day as `next_day`.',
        ],
        de: [
          '## Ziel der Übung',
          'Geben Sie für Bestellung 1 das Bestelldatum, Jahr-Monat als `month` und den Folgetag als `next_day` aus.',
        ],
      },
    },
  ],
};

export const dateTimeFns: Level = {
  id: 'fn-datetime',
  name: {
    fa: 'توداگهٔ کامل تاریخ-ساعت (datetime)',
    en: 'Full Timestamps (datetime)',
    de: 'Volle Zeitstempel (datetime)',
  },
  hint: {
    fa: 'برای سفارش ۱: تاریخ، زمان کامل (با `datetime`) به نام `dt` و یک ماه بعد (با `datetime(…, \'+1 month\')`) به نام `next_month`.',
    en: 'For order 1: the date, the full timestamp (via `datetime`) as `dt`, and one month later (via `datetime(d, +1 month)`) as `next_month`.',
    de: 'Für Bestellung 1: das Datum, den vollen Zeitstempel (via `datetime`) als `dt` und einen Monat später (via `datetime(d, +1 month)`) als `next_month`.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    "SELECT order_date, datetime(order_date) AS dt, datetime(order_date, '+1 month') AS next_month FROM orders WHERE id = 1;",
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['order_date', 'dt', 'next_month'],
    rows: [['2024-01-12', '2024-01-12 00:00:00', '2024-02-12 00:00:00']],
    orderMatters: false,
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## زمان کامل با datetime',
          'وقتی تاریخ به تنهایی کافی نبود و ساعت هم لازم باشد، `datetime` به دردمان می‌خورد:',
          "- `datetime(d)`: یک تاریخ را به قالب کاملِ تاریخ-ساعت (`YYYY-MM-DD HH:MM:SS`) برمی‌گرداند؛ اگر ساعتی در ورودی نبود، `00:00:00` در نظر گرفته می‌شود.",
          "- `datetime(d, '+1 month')`: بازه‌های بزرگ‌تر مثل ماه و سال را هم می‌پذیرد و تاریخ را به جلو یا عقب جابه‌جا می‌کند.",
          'در مقایسه با `date` که فقط بخشی از تاریخ را برمی‌گرداند، `datetime` همیشه یک توداگهٔ کامل با ساعت دارد.',
        ],
        en: [
          '## Full Timestamps with datetime',
          'When a bare date is not enough and you also need the time, `datetime` helps:',
          "- `datetime(d)`: Returns a full `YYYY-MM-DD HH:MM:SS` timestamp; a missing time is assumed to be `00:00:00`.",
          "- `datetime(d, '+1 month')`: Accepts larger intervals such as months and years, moving the date forward or back.",
          'Compared to `date`, which returns only the date part, `datetime` always yields a complete timestamp including the time.',
        ],
        de: [
          '## Volle Zeitstempel mit datetime',
          'Wenn ein reines Datum nicht reicht und auch die Uhrzeit gebraucht wird, hilft `datetime`:',
          '- `datetime(d)`: Liefert einen vollen Zeitstempel im Format `JJJ-MM-TT HH:MM:SS`; eine fehlende Uhrzeit wird als `00:00:00` angenommen.',
          "- `datetime(d, '+1 month')`: Akzeptiert größere Intervalle wie Monate und Jahre und verschiebt das Datum vor- oder zurück.",
          'Im Unterschied zu `date`, das nur den Datumsanteil zurückgibt, liefert `datetime` immer einen vollständigen Zeitstempel inkl. Uhrzeit.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'برای سفارش شمارهٔ ۱: تاریخ سفارش (`order_date`)، زمان کامل آن به نام `dt` و یک ماه پس از آن به نام `next_month` را نمایش دهید.',
        ],
        en: [
          '## Challenge Objective',
          'For order id 1: display its `order_date`, the full timestamp as `dt`, and one month later as `next_month`.',
        ],
        de: [
          '## Ziel der Übung',
          'Geben Sie für Bestellung 1 das `order_date`, den vollen Zeitstempel als `dt` und den einen Monat später liegenden Termin als `next_month` aus.',
        ],
      },
    },
  ],
};

export const julianDayFns: Level = {
  id: 'fn-julianday',
  name: {
    fa: 'فاصلهٔ دو تاریخ (julianday)',
    en: 'Days Between Dates (julianday)',
    de: 'Tage zwischen zwei Daten (julianday)',
  },
  hint: {
    fa: 'فاصله‌ی روزهای دو تاریخ را با تفاضل دو مقدار `julianday` به دست آورید: تعداد روزهای گذشته تا `2024-05-19` به نام `days` (سفارش ۱).',
    en: 'Find the days between two dates by subtracting two `julianday` values: the elapsed days until `2024-05-19` as `days` (order 1).',
    de: 'Ermittle die Tage zwischen zwei Daten, indem du zwei `julianday`-Werte subtrahierst: die abgelaufenen Tage bis `2024-05-19` als `days` (Bestellung 1).',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    "SELECT order_date, julianday('2024-05-19') - julianday(order_date) AS days FROM orders WHERE id = 1;",
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['order_date', 'days'],
    rows: [['2024-01-12', 128]],
    orderMatters: false,
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## شمارش روزهای بین دو تاریخ با julianday',
          'توابع `date`/`datetime` تاریخ را جابه‌جا می‌کنند، اما برای «چند روز فاصله» به چیزی دقیق‌تر نیاز داریم.',
          '- `julianday(d)`: تاریخ را به عدد کسریِ روزهای دورهٔ یولیانی تبدیل می‌کند.',
          'تفاوت دو مقدار `julianday` درست به تعداد روزهای بین دو تاریخ می‌رسد، به همین دلیل برای محاسبهٔ بازه‌ها و سنِ زمان به‌کار می‌رود:',
          '```sql',
          "julianday('2024-05-19') - julianday(order_date)",
          '```',
        ],
        en: [
          '## Counting Days Between Two Dates with julianday',
          '`date`/`datetime` shift a date, but to answer "how many days apart" we need something exact.',
          '- `julianday(d)`: Converts a date to its fractional day number on the Julian calendar.',
          'Subtracting two `julianday` values gives exactly the number of days between the two dates, which makes it ideal for measuring intervals and elapsed time:',
          '```sql',
          "julianday('2024-05-19') - julianday(order_date)",
          '```',
        ],
        de: [
          '## Tage zwischen zwei Daten mit julianday',
          '`date`/`datetime` verschieben ein Datum, aber um «wie viele Tage dazwischen» zu beantworten, brauchen wir etwas Genaues.',
          '- `julianday(d)`: Wandelt ein Datum in seine Bruchtagzahl auf der julianischen Skala um.',
          'Die Differenz zweier `julianday`-Werte ergibt exakt die Anzahl der Tage zwischen beiden Daten — ideal, um Intervalle und abgelaufene Zeit zu messen:',
          '```sql',
          "julianday('2024-05-19') - julianday(order_date)",
          '```',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'برای سفارش شمارهٔ ۱: تاریخ سفارش (`order_date`) و تعداد روزهای گذشته تا تاریخ `2024-05-19` به نام `days` را محاسبه و نمایش دهید.',
        ],
        en: [
          '## Challenge Objective',
          'For order id 1: display its `order_date` and the number of days elapsed until `2024-05-19` as `days`.',
        ],
        de: [
          '## Ziel der Übung',
          'Geben Sie für Bestellung 1 das `order_date` und die abgelaufenen Tage bis zum `2024-05-19` als `days` aus.',
        ],
      },
    },
  ],
};

export const caseWhen: Level = {
  id: 'fn-case',
  name: {
    fa: 'شرط‌های چندگانه (CASE WHEN)',
    en: 'Conditional Logic (CASE / WHEN)',
    de: 'Bedingte Logik (CASE / WHEN)',
  },
  hint: {
    fa: 'با یک `CASE` روی قیمت سه طبقه بسازید: ۲۰۰ و بیشتر `expensive`، ۵۰ و بیشتر `mid`، بقیه `cheap` — در ستون `tier`، مرتب بر اساس `id`.',
    en: 'Use a `CASE` on the price to make three tiers: 200+ is `expensive`, 50+ is `mid`, the rest `cheap` — in a column `tier`, ordered by `id`.',
    de: 'Nutze ein `CASE` auf den Preis für drei Stufen: 200+ ist `expensive`, 50+ ist `mid`, der Rest `cheap` — in einer Spalte `tier`, sortiert nach `id`.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    "SELECT name, CASE WHEN price >= 200 THEN 'expensive' WHEN price >= 50 THEN 'mid' ELSE 'cheap' END AS tier FROM products ORDER BY id;",
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['name', 'tier'],
    rows: [
      ['Keyboard', 'mid'],
      ['Mouse', 'cheap'],
      ['SQL Handbook', 'cheap'],
      ['Monitor', 'expensive'],
      ['Query Tuning', 'cheap'],
    ],
    orderMatters: true,
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## عبارات شرطی با CASE',
          '`CASE` یک **عبارت** (نه دستور) است که نقش if/else را در ستون‌های SQL بازی می‌کند و مقادیر خام را دسته‌بندی می‌کند.',
          '```sql',
          'CASE',
          "  WHEN price >= 200 THEN 'expensive'",
          "  WHEN price >= 50  THEN 'mid'",
          "  ELSE 'cheap'",
          'END AS tier',
          '```',
          'همیشه فراموش نکنید که عبارت شرطی را با کلمه کلیدی `END` خاتمه دهید.',
        ],
        en: [
          '## Conditional Expressions with CASE',
          'The `CASE` *expression* brings if/else logic directly into SQL projections:',
          '```sql',
          'CASE',
          "  WHEN price >= 200 THEN 'expensive'",
          "  WHEN price >= 50  THEN 'mid'",
          "  ELSE 'cheap'",
          'END AS tier',
          '```',
          'Every conditional block must conclude with the `END` keyword.',
        ],
        de: [
          '## Bedingte Logik mit CASE',
          'Der `CASE`-Ausdruck bringt if/else-Logik direkt in SQL-Projektionen:',
          '```sql',
          'CASE',
          "  WHEN price >= 200 THEN 'expensive'",
          "  WHEN price >= 50  THEN 'mid'",
          "  ELSE 'cheap'",
          'END AS tier',
          '```',
          'Jeder bedingte Block muss zwingend mit dem Schlüsselwort `END` abgeschlossen werden.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'تمامی کالاها را بر اساس قیمت دسته‌بندی کنید: اگر قیمت ۲۰۰ به بالا بود `expensive`، اگر ۵۰ به بالا بود `mid` و در غیر این صورت `cheap` در ستونی به نام `tier` قرار گیرد. به ترتیب `id` مرتب کنید.',
        ],
        en: [
          '## Challenge Objective',
          'Categorize all products by price: >=200 is `expensive`, >=50 is `mid`, otherwise `cheap` as `tier`, ordered by `id`.',
        ],
        de: [
          '## Ziel der Übung',
          'Klassifizieren Sie alle Produkte: >=200 ist `expensive`, >=50 ist `mid`, sonst `cheap` als `tier`, sortiert nach `id`.',
        ],
      },
    },
  ],
};

export const nullFns: Level = {
  id: 'fn-nullfns',
  name: {
    fa: 'مدیریت مقادیر تهی (COALESCE)',
    en: 'NULL Handling (COALESCE)',
    de: 'NULL-Werte behandeln (COALESCE)',
  },
  hint: {
    fa: 'هر مقدار `NULL` را با `COALESCE` به جایگزین تبدیل کنید: شهرِ خالی → `unknown`، سنِ خالی → `0`.',
    en: 'Replace every `NULL` with a fallback via `COALESCE`: a missing city becomes `unknown`, a missing age becomes `0`.',
    de: 'Ersetze jedes `NULL` per `COALESCE` durch einen Ersatz: eine fehlende Stadt wird `unknown`, ein fehlendes Alter wird `0`.',
  },
  schema: peopleSchema,
  seed: peopleSeed,
  solution:
    "SELECT name, COALESCE(city, 'unknown') AS city, COALESCE(age, 0) AS age FROM people;",
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['name', 'city', 'age'],
    rows: [
      ['Ann', 'London', 30],
      ['Bob', 'unknown', 25],
      ['Cid', 'Paris', 0],
      ['Dot', 'unknown', 0],
      ['Eve', 'Berlin', 41],
    ],
    orderMatters: false,
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## جایگزینی مقادیر ناشناخته با COALESCE',
          'مقدار `NULL` در پایگاه‌داده به معنی «داده ناشناخته یا تعریف‌نشده» است و هر عمل ریاضی با آن خروجی `NULL` تولید می‌کند.',
          'تابع `COALESCE(val1, val2, ...)` اولین مقدار غیر تهی (Non-NULL) در لیست ورودی را بازمی‌گرداند.',
          '```sql',
          "COALESCE(city, 'unknown')",
          'COALESCE(age, 0)',
          '```',
        ],
        en: [
          '## Fallback Defaults with COALESCE',
          '`NULL` represents unknown or missing data. Standard operations propagate NULLs.',
          '`COALESCE(val1, val2, ...)` returns the very first non-NULL value in its argument list.',
          '```sql',
          "COALESCE(city, 'unknown')",
          'COALESCE(age, 0)',
          '```',
        ],
        de: [
          '## Ersatzwerte mit COALESCE',
          '`NULL` kennzeichnet fehlende oder unbekannte Daten. Standardoperationen mit NULL liefern stets NULL.',
          '`COALESCE(val1, val2, ...)` gibt den ersten Wert zurück, der nicht NULL ist.',
          '```sql',
          "COALESCE(city, 'unknown')",
          'COALESCE(age, 0)',
          '```',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'لیست تمام افراد را استخراج کنید. اگر ستون `city` خالی بود عبارت "unknown" و اگر `age` خالی بود عدد 0 را نمایش دهید.',
        ],
        en: [
          '## Challenge Objective',
          'Return each person with `city` replaced by "unknown" if NULL, and `age` replaced by 0 if NULL.',
        ],
        de: [
          '## Ziel der Übung',
          'Geben Sie alle Personen aus. Ersetzen Sie ein leeres `city` durch "unknown" und ein leeres `age` durch 0.',
        ],
      },
    },
  ],
};

export const ifNullFns: Level = {
  id: 'fn-ifnull',
  name: {
    fa: 'مقدار جایگزین با IFNULL و COALESCE چندارگومانی',
    en: 'Fallbacks with IFNULL & multi-arg COALESCE',
    de: 'Ersatzwerte mit IFNULL & mehrargumentigem COALESCE',
  },
  hint: {
    fa: 'از `IFNULL(phone, …)` برای مقدار پیش‌فرض دو-ارگومانی و از `COALESCE(a, b, c, …)` برای چندین منبع به‌ترتیب استفاده کنید؛ می‌توانید آن‌ها را تودرتو بنویسید.',
    en: 'Use `IFNULL(phone, …)` for the two-argument fallback and `COALESCE(a, b, c, …)` to try several sources in order; you can nest them.',
    de: 'Nutze `IFNULL(phone, …)` für den Zweiar-gument-Ersatz und `COALESCE(a, b, c, …)`, um mehrere Quellen der Reihe auszuprobieren; du kannst sie verschachteln.',
  },
  schema: supportSchema,
  seed: supportSeed,
  solution:
    "SELECT name, IFNULL(phone, COALESCE(email, 'no way to reach')) AS contact FROM support ORDER BY id;",
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['name', 'contact'],
    rows: [
      ['Ann', '555-0100'],
      ['Ben', 'no way to reach'],
      ['Cid', 'cid@example.io'],
      ['Dot', '555-0103'],
    ],
    orderMatters: true,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## IFNULL در برابر COALESCE: دو راه برای «اگر خالی بود، این را بگذار» 🧯',
          'در مرحله‌ی قبل `COALESCE` را با دو آرگوماندید. اما دو تفاوت مهم دارد:',
          '- **`IFNULL(a, b)`** میان‌برِ **دو-ارگومانی** است و در SQLite و MySQL وجود دارد؛ در PostgreSQL و SQL Server این تابع را **ندارند**.',
          '- **`COALESCE(a, b, c, …)`** استاندارد SQL است و **بیش از دو** مقدار می‌پذیرد؛ اولین مقدارِ غیر NULL را برمی‌گرداند.',
          'برای زنجیره‌های طولانی جایگزینی، `COALESCE` را ترجیح دهید (قابل‌حمل‌تر بین موتور‌ها) و می‌توانید آن‌ها را درون هم گذاشت:',
          '```sql',
          "IFNULL(phone, COALESCE(email, 'no way to reach'))",
          '```',
          'این یعنی: «اگر `phone` پر بود، سراغ `email` برو؛ اگر آن هم پر بود، رشته‌ی ثابت را بگذار.»',
        ],
        en: [
          '## IFNULL vs COALESCE: two ways to say "if it is missing, use this" 🧯',
          'The last level used `COALESCE` with two arguments. But two things matter:',
          '- **`IFNULL(a, b)`** is the **two-argument** shorthand and exists in SQLite and MySQL; PostgreSQL and SQL Server do **not** have it.',
          '- **`COALESCE(a, b, c, …)`** is the SQL standard and accepts **more than two** values, returning the first non-NULL one.',
          'Prefer `COALESCE` for longer fallback chains (it is portable across engines), and you can nest them:',
          '```sql',
          "IFNULL(phone, COALESCE(email, 'no way to reach'))",
          '```',
          'That reads: "if `phone` is missing, try `email`; if that is missing too, use the literal string."',
        ],
        de: [
          '## IFNULL vs COALESCE: zwei Wege, „wenn etwas fehlt, nimm das“ zu sagen 🧯',
          'Im letzten Level hast du `COALESCE` mit zwei Argumenten benutzt. Aber zwei Punkte sind wichtig:',
          '- **`IFNULL(a, b)`** ist der **Zweiargumen**-Kurzform und existiert in SQLite und MySQL; PostgreSQL und SQL Server haben es **nicht**.',
          '- **`COALESCE(a, b, c, …)`** ist der SQL-Standard und nimmt **mehr als zwei** Werte an und gibt den ersten Nicht-NULL zurück.',
          'Bevorzuge `COALESCE` für längere Ersatzketten (es ist enginesübergreifend portabel), und du kannst sie verschachteln:',
          '```sql',
          "IFNULL(phone, COALESCE(email, 'no way to reach'))",
          '```',
          'Das heißt: „Wenn `phone` fehlt, versuche `email`; wenn auch das fehlt, nimm die feste Zeichenfolge.“',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله 🎯',
          'برای هر مخاطب یک ستون تماس بسازید: اگر `phone` پر نبود از آن استفاده کنید، وگرنه `email`، و اگر آن هم پر بود رشته‌ی `\'no way to reach\'`. ستون را `contact` نام بگذارید و نتایج را به ترتیب `id` مرتب کنید.',
        ],
        en: [
          '## Challenge Objective 🎯',
          'For each contact, build one contact column: use `phone` when it is not NULL, otherwise `email`, and if that is NULL too the literal `\'no way to reach\'`. Name the column `contact` and order the results by `id`.',
        ],
        de: [
          '## Ziel der Übung 🎯',
          'Bilde für jeden Kontakt eine Kontaktspalte: nutze `phone`, wenn es nicht NULL ist, sonst `email`, und wenn auch das NULL ist, die Zeichenkette `\'no way to reach\'`. Nenne die Spalte `contact` und sortiere nach `id`.',
        ],
      },
    },
  ],
};

export const castType: Level = {
  id: 'fn-cast',
  name: {
    fa: 'تبدیل نوع داده (CAST)',
    en: 'Type Casting (CAST)',
    de: 'Typumwandlung (CAST)',
  },
  hint: {
    fa: 'قیمت را با `CAST(… AS INTEGER)` به عدد صحیح تبدیل کنید (به نام `int_price`) و کلاس ذخیره‌سازی آن را با `typeof` بخوانید (به نام `t`) — کالای ۱.',
    en: 'Convert the price to an integer with `CAST(… AS INTEGER)` (as `int_price`) and read its storage class with `typeof` (as `t`) — product 1.',
    de: 'Wandle den Preis per `CAST(… AS INTEGER)` in eine Ganzzahl um (als `int_price`) und lies seine Speicherklasse mit `typeof` (als `t`) — Produkt 1.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    'SELECT name, CAST(price AS INTEGER) AS int_price, typeof(price) AS t FROM products WHERE id = 1;',
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['name', 'int_price', 't'],
    rows: [['Keyboard', 89, 'real']],
    orderMatters: false,
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## تبدیل صریح انواع داده با CAST',
          'برای تبدیل یک نوع داده به نوع دیگر (مثلاً تبدیل عدد اعشاری به عدد صحیح)، از تابع `CAST(val AS type)` استفاده می‌شود.',
          '- تابع `typeof(val)` یک تابع **خاص SQLite** است که کلاس ذخیره‌سازی داخلی را نشان می‌دهد (مثل integer, real, text)؛ پایگاه‌های دیگر از `pg_typeof()` (PostgreSQL) یا `DATA_TYPE` در `information_schema` استفاده می‌کنند.',
          '- تبدیل عدد اعشاری با `CAST(... AS INTEGER)` در SQLite قسمت اعشار را حذف (Truncate) می‌کند (`89.5` → `89`)؛ PostgreSQL و MySQL به‌جای آن **گرد** می‌کنند (`89.5` → `90`).',
        ],
        en: [
          '## Explicit Type Conversion with CAST',
          'To explicitly convert values between data types, use the ANSI-standard `CAST(val AS type)` expression.',
          '- `typeof(val)` is a **SQLite-specific** function reporting the internal storage class (e.g. integer, real, text); other databases use `pg_typeof()` (PostgreSQL) or `DATA_TYPE` in `information_schema`.',
          '- Casting a floating-point number to `INTEGER` truncates the fraction in SQLite (`89.5` → `89`); PostgreSQL and MySQL *round* instead (`89.5` → `90`).',
        ],
        de: [
          '## Explizite Typumwandlung mit CAST',
          'Zur Typkonvertierung dient der ANSI-Standardausdruck `CAST(val AS typ)`.',
          '- `typeof(val)` ist eine **SQLite-spezifische** Funktion, die die interne Speicherklasse angibt (z. B. integer, real, text); andere Datenbanken nutzen `pg_typeof()` (PostgreSQL) oder `DATA_TYPE` in `information_schema`.',
          '- Die Umwandlung von Fließkommazahlen in `INTEGER` schneidet in SQLite Nachkommastellen ab (`89.5` → `89`); PostgreSQL und MySQL *runden* stattdessen (`89.5` → `90`).',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'برای محصول با شناسه ۱ (کیبورد): نام، قیمت تبدیل‌شده به عدد صحیح به نام `int_price` و نوع اولیه قیمت به نام `t` را استخراج کنید.',
        ],
        en: [
          '## Challenge Objective',
          'For product id 1: return `name`, its price converted to `INTEGER` as `int_price`, and its storage type as `t`.',
        ],
        de: [
          '## Ziel der Übung',
          'Geben Sie für Produkt 1 den Namen, den in `INTEGER` umgewandelten Preis als `int_price` und den Speichertyp als `t` aus.',
        ],
      },
    },
  ],
};

export const functionLevels: Level[] = [
  stringFns,
  concat,
  mathFns,
  dateFns,
  dateTimeFns,
  julianDayFns,
  caseWhen,
  nullFns,
  ifNullFns,
  castType,
];
