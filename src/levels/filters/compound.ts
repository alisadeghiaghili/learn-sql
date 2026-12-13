/**
 * Filters sequence — compound predicates and pattern matching.
 * Natural, engaging pedagogy with visual mental models,
 * common pitfalls, and fluent trilingual support (fa, en, de).
 */

import { shopSchema, shopSeed } from '../shopSchema';
import type { Level } from '../types';

export const andOr: Level = {
  id: 'filters-and-or',
  name: {
    fa: 'ترکیب شرط‌های منطقی (AND و OR)',
    en: 'Combining Logic (AND / OR)',
    de: 'Logische Verknüpfungen (AND / OR)',
  },
  hint: {
    fa: 'با `OR` مشتریانی را بیاور که یا در لندن و یا در نیویورک زندگی می‌کنند.',
    en: 'Use `OR` to bring customers who live in London or in New York.',
    de: 'Nutze `OR`, um Kunden zu holen, die in London oder in New York leben.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    "SELECT name FROM customers WHERE city = 'London' OR city = 'New York';",
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['name'],
    rows: [['Ada Lovelace'], ['Grace Hopper']],
    orderMatters: false,
  },
  challenges: [
    {
      id: 'and-combination',
      name: { fa: 'ترکیب با AND', en: 'AND combination', de: 'AND-Kombination' },
      task: {
        fa: 'مشتریانی را برگردان که هم در لندن زندگی می‌کنند و هم سال ۲۰۱۹ عضو شده‌اند (`AND`).',
        en: 'Return customers who live in London **and** signed up in 2019 (`AND`).',
        de: 'Gib die Kunden zurück, die in London wohnen **und** 2019 beigetreten sind (`AND`).',
      },
      hint: {
        fa: 'هر دو شرط باید هم‌زمان درست باشند: `city = \'London\' AND signup_year = 2019`.',
        en: 'Both conditions must hold at once: `city = \'London\' AND signup_year = 2019`.',
        de: 'Beide Bedingungen müssen gleichzeitig gelten: `city = \'London\' AND signup_year = 2019`.',
      },
      solution: "SELECT name FROM customers WHERE city = 'London' AND signup_year = 2019;",
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name'],
        rows: [['Ada Lovelace']],
        orderMatters: false,
      },
    },
    {
      id: 'or-on-products',
      name: { fa: 'کتاب‌ها یا گران‌ها', en: 'Books or expensive', de: 'Bücher oder teuer' },
      task: {
        fa: 'نام کالاهایی را برگردان که دسته‌شان `Books` است **یا** قیمتشان بیش از ۲۰۰ (`OR`).',
        en: 'Return the names of products whose category is `Books` **or** whose price is above 200 (`OR`).',
        de: 'Gib die Namen der Produkte zurück, deren Kategorie `Books` ist **oder** deren Preis über 200 liegt (`OR`).',
      },
      hint: {
        fa: 'کافی است **یکی** از دو شرط درست باشد — Monitor گران است، حتی اگر کتاب نباشد.',
        en: 'It is enough that **one** of the two conditions holds — the Monitor is expensive even though it is not a book.',
        de: 'Es genügt, dass **eine** der beiden Bedingungen zutrifft — der Monitor ist teuer, auch wenn kein Buch.',
      },
      solution: "SELECT name FROM products WHERE category = 'Books' OR price > 200;",
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name'],
        rows: [['SQL Handbook'], ['Query Tuning'], ['Monitor']],
        orderMatters: false,
      },
    },
  ],
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## منطق چراغ راهنما (AND در برابر OR) 🚦',
          'تصور کنید به نگهبان یک ساختمان می‌گویید چه کسانی اجازه ورود دارند:',
          '- اگر بگویید: «کارت دعوت داشته باشد **AND** لباس رسمی پوشیده باشد» ➔ شخص باید **هر دو شرط** را هم‌زمان داشته باشد، وگرنه رد می‌شود.',
          '- اگر بگویید: «کارت دعوت داشته باشد **OR** کارمند شرکت باشد» ➔ داشتن **حتی یکی از این دو شرط** برای ورود کافی است.',
          'در SQL، عملگر `AND` سخت‌گیرانه و عملگر `OR` منعطف است.',
        ],
        en: [
          '## The Bouncer Analogy (AND vs OR) 🚦',
          'Imagine instructions given to a security gatekeeper:',
          '- "Has invitation ticket **AND** wearing formal suit" ➔ Both criteria must strictly be satisfied simultaneously.',
          '- "Has invitation ticket **OR** is verified company employee" ➔ Fulfilling **either single criterion** grants entry.',
          'In SQL query filtering, `AND` narrows result sets down, while `OR` broadens candidate sets.',
        ],
        de: [
          '## Die Einlasskontrolle (AND vs OR) 🚦',
          'Stellen Sie sich Anweisungen für einen Sicherheitsdienst vor:',
          '- „Hat Einladung **AND** trägt Abendkleidung“ ➔ Beide Kriterien müssen zwingend erfüllt sein.',
          '- „Hat Einladung **OR** ist Mitarbeiter“ ➔ **Mindestens ein Kriterium** genügt für den Einlass.',
          'In SQL verengt `AND` das Suchergebnis, während `OR` das Ergebnis erweitert.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## دام بزرگ تقدم عملگرها (Operator Precedence) ⚠️',
          'در ریاضیات ضرب قبل از جمع انجام می‌شود؛ در زبان SQL نیز **`AND` همیشه قبل از `OR`** ارزیابی می‌شود!',
          '```sql',
          "-- خطر: این کوئری آنچه فکر می‌کنید انجام نمی‌دهد!",
          "WHERE city = 'London' OR city = 'Paris' AND signup_year = 2020",
          '```',
          'موتور پایگاه‌داده عبارت بالا را این‌گونه می‌خواند: تمام لندنی‌ها (با هر سالی!) یا پاریسی‌های سال ۲۰۲۰.',
          '> 💡 **قانون طلایی مهندسی:** هر زمان که `AND` و `OR` را با هم ترکیب می‌کنید، **حتماً از پرانتز `( )`** استفاده کنید تا تقدم شرط‌ها کاملاً صریح و بدون ابهام باشد.',
        ],
        en: [
          '## The Critical Operator Precedence Trap ⚠️',
          'Just as multiplication precedes addition in arithmetic, in SQL **`AND` binds tighter than `OR`**!',
          '```sql',
          "-- Trap: Evaluates differently than common human reading intuition!",
          "WHERE city = 'London' OR city = 'Paris' AND signup_year = 2020",
          '```',
          'The engine evaluates `Paris AND 2020` first, then unions anyone from London regardless of signup year!',
          '> 💡 **Golden Rule:** Whenever mixing `AND` with `OR`, **always use parentheses `( )`** to explicitly enforce intended business logic boundaries.',
        ],
        de: [
          '## Die Falle der Operatorrangfolge ⚠️',
          'Wie Punktrechnung vor Strichrechnung in der Mathematik, **bindet `AND` in SQL stärker als `OR`**!',
          '```sql',
          "-- Vorsicht: Wird anders interpretiert als intuitiv vermutet!",
          "WHERE city = 'London' OR city = 'Paris' AND signup_year = 2020",
          '```',
          'Das System bindet `Paris AND 2020` zuerst zusammen und liefert Londoner unabhängig vom Jahr.',
          '> 💡 **Goldene Regel:** Setzen Sie beim Kombinieren von `AND` und `OR` **stets Klammern `( )`**.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله 🎯',
          "نام مشتریانی را بیابید که در لندن یا در نیویورک زندگی می‌کنند (`city = 'London' OR city = 'New York'`).",
        ],
        en: [
          '## Challenge Objective 🎯',
          "Return the names of customers located in either London or New York (`city = 'London' OR city = 'New York'`).",
        ],
        de: [
          '## Ziel der Übung 🎯',
          "Geben Sie die Namen der Kunden aus, die in London oder in New York leben (`city = 'London' OR city = 'New York'`).",
        ],
      },
    },
  ],
};

export const inBetween: Level = {
  id: 'filters-in-between',
  name: {
    fa: 'فیلتر تمیز با IN و بازه‌ای با BETWEEN',
    en: 'Clean Matching (IN & BETWEEN)',
    de: 'Elegante Filter (IN & BETWEEN)',
  },
  hint: {
    fa: 'کتاب‌هایی را بیاور که `category`‌شان Books است (`AND`) و قیمتشان در بازه‌ی ۳۰ تا ۵۰ (`BETWEEN`).',
    en: 'Bring the books whose `category` is Books (`AND`) and whose price is in the range 30 to 50 (`BETWEEN`).',
    de: 'Hole die Bücher, deren `category` Books ist (`AND`) und deren Preis zwischen 30 und 50 liegt (`BETWEEN`).',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    "SELECT name FROM products WHERE category = 'Books' AND price BETWEEN 30 AND 50;",
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['name'],
    rows: [['SQL Handbook'], ['Query Tuning']],
    orderMatters: false,
  },
  challenges: [
    {
      id: 'price-band',
      name: { fa: 'بازه‌ی قیمتی', en: 'Price band', de: 'Preisspanne' },
      task: {
        fa: 'نام کالاهایی را برگردان که قیمتشان میان ۲۰ و ۹۰ است (هر دو کرانه حساب می‌شوند).',
        en: 'Return the names of products priced between 20 and 90 (both bounds included).',
        de: 'Gib die Namen der Produkte zurück, deren Preis zwischen 20 und 90 liegt (beide Grenzen inklusive).',
      },
      hint: {
        fa: 'یک `BETWEEN` جای دو مقایسه را می‌گیرد: `price BETWEEN 20 AND 90`.',
        en: 'One `BETWEEN` replaces two comparisons: `price BETWEEN 20 AND 90`.',
        de: 'Ein `BETWEEN` ersetzt zwei Vergleiche: `price BETWEEN 20 AND 90`.',
      },
      solution: 'SELECT name FROM products WHERE price BETWEEN 20 AND 90;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name'],
        rows: [['Mouse'], ['Keyboard'], ['SQL Handbook'], ['Query Tuning']],
        orderMatters: false,
      },
    },
    {
      id: 'signup-band',
      name: { fa: 'بازه‌ی سال عضویت', en: 'Signup year band', de: 'Beitrittsjahr-Spanne' },
      task: {
        fa: 'نام مشتریانی را برگردان که میان سال‌های ۲۰۱۹ و ۲۰۲۱ (شامل) عضو شده‌اند.',
        en: 'Return the names of customers who signed up between 2019 and 2021 (inclusive).',
        de: 'Gib die Namen der Kunden zurück, die zwischen 2019 und 2021 (inklusive) beigetreten sind.',
      },
      hint: {
        fa: 'همان الگوی کالاها، این بار روی ستون `signup_year` از جدول `customers`.',
        en: 'The same pattern as the products challenge, now on the `signup_year` column of `customers`.',
        de: 'Dasselbe Muster wie bei den Produkten, diesmal auf der Spalte `signup_year` von `customers`.',
      },
      solution: 'SELECT name FROM customers WHERE signup_year BETWEEN 2019 AND 2021;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name'],
        rows: [['Ada Lovelace'], ['Alan Turing'], ['Edsger Dijkstra']],
        orderMatters: false,
      },
    },
  ],
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## رهایی از زنجیره‌های طولانی OR 🧹',
          'اگر بخواهید مشتریان ۵ شهر مختلف را فیلتر کنید، نوشتن `city = \'A\' OR city = \'B\' OR city = \'C\' ...` کد شما را شلوغ و مستعد خطا می‌کند.',
          'عملگر `IN` مانند یک **سبد انتخاب** است: بررسی می‌کند که آیا مقدار ستون درون لیست پیشنهادی شما وجود دارد یا خیر:',
          '```sql',
          "WHERE city IN ('London', 'Paris', 'Tokyo')",
          '```',
          'عملگر `BETWEEN` نیز به جای نوشتن `price >= 30 AND price <= 50`، یک بازه پیوسته و خوانا ایجاد می‌کند.',
        ],
        en: [
          '## Eliminating Tedious OR Chains 🧹',
          'Filtering across multiple candidate values with repetitive chains like `city = \'A\' OR city = \'B\' OR city = \'C\'` is noisy and error-prone.',
          'The `IN` operator functions like a **membership checklist**:',
          '```sql',
          "WHERE city IN ('London', 'Paris', 'Tokyo')",
          '```',
          'Likewise, `BETWEEN` expresses continuous inclusive ranges elegantly instead of verbose `>= AND <=` comparisons.',
        ],
        de: [
          '## Schluss mit langen OR-Ketten 🧹',
          'Das Aneinanderhängen vieler `OR`-Bedingungen (`city = \'A\' OR city = \'B\' ...`) ist unübersichtlich und fehleranfällig.',
          'Der `IN`-Operator prüft elegant, ob ein Wert in einer Wertemenge enthalten ist:',
          '```sql',
          "WHERE city IN ('London', 'Paris', 'Tokyo')",
          '```',
          'Ebenso ersetzt `BETWEEN` umständliche `>= AND <=` Konstrukte durch kompakte Bereichsabfragen.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## نکته ریاضی مرزهای BETWEEN 📐',
          'یک سوال متداول: «آیا عددهای ابتدا و انتهای بازه هم جزو نتایج هستند؟»',
          '> **پاسخ قطعی:** بله! عملگر `BETWEEN a AND b` در استاندارد SQL **کاملاً فراگیر (Inclusive)** است. یعنی معادل دقیق `price >= a AND price <= b` بوده و هر دو عدد مرزی در نتایج خواهند بود.',
          'همچنین می‌توانید با عملگر `NOT` آن‌ها را معکوس کنید: `NOT IN (...)` یا `NOT BETWEEN a AND b`.',
        ],
        en: [
          '## Boundary Inclusivity in BETWEEN 📐',
          'A frequent interview question: "Are boundaries included in BETWEEN?"',
          '> **Definitive Answer:** Yes! In ANSI SQL, `BETWEEN a AND b` is **strictly inclusive** on both edges: `price >= a AND price <= b`. If an item costs exactly 30 or 50, it matches.',
          'Both operators support clean negation via `NOT IN (...)` and `NOT BETWEEN a AND b`.',
        ],
        de: [
          '## Grenzwerte bei BETWEEN 📐',
          'Eine häufige Frage: „Sind die Grenzwerte bei BETWEEN enthalten?“',
          '> **Klare Antwort:** Ja! In SQL ist `BETWEEN a AND b` **vollständig inklusiv**: `price >= a AND price <= b`. Genau 30 oder 50 sind gültige Treffer.',
          'Beide Operatoren können mit `NOT` negiert werden (`NOT IN`, `NOT BETWEEN`).',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله 🎯',
          "نام محصولاتی از دسته کتاب‌ها (`category = 'Books'`) را بیابید که قیمت آن‌ها بین ۳۰ تا ۵۰ دلار است (`price BETWEEN 30 AND 50`).",
        ],
        en: [
          '## Challenge Objective 🎯',
          "Return the names of products in the Books category (`category = 'Books'`) whose price is between 30 and 50 inclusive (`price BETWEEN 30 AND 50`).",
        ],
        de: [
          '## Ziel der Übung 🎯',
          "Ermitteln Sie die Namen aller Bücher (`category = 'Books'`) mit einem Preis zwischen 30 und 50 (`price BETWEEN 30 AND 50`).",
        ],
      },
    },
  ],
};

export const likeNull: Level = {
  id: 'filters-like-null',
  name: {
    fa: 'جستجوی الگو (LIKE) و منطق سه‌ارزشی NULL',
    en: 'Pattern Matching & Three-Valued Logic',
    de: 'Mustersuche & Drei-wertige NULL-Logik',
  },
  hint: {
    fa: 'نام و شهر مشتریانی را بیاور که نامشان با A شروع می‌شود (`LIKE \'A%\'`) یا شهرشان ثبت نشده (`IS NULL`) — با `OR`.',
    en: 'Bring the name and city of customers whose name starts with A (`LIKE \'A%\'`) or whose city is not recorded (`IS NULL`) — with `OR`.',
    de: 'Gib Namen und Stadt der Kunden aus, deren Name mit A beginnt (`LIKE \'A%\'`) oder deren Stadt nicht erfasst ist (`IS NULL`) — mit `OR`.',
  },
  schema: `
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT,
  signup_year INTEGER
);
`,
  seed: `
INSERT INTO customers (id, name, city, signup_year) VALUES
  (1, 'Ada Lovelace', 'London', 2019),
  (2, 'Alan Turing', 'Manchester', 2020),
  (3, 'Grace Hopper', 'New York', 2018),
  (4, 'Edsger Dijkstra', NULL, 2021),
  (5, 'Barbara Liskov', NULL, 2022);
`,
  solution:
    "SELECT name, city FROM customers WHERE name LIKE 'A%' OR city IS NULL;",
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['name', 'city'],
    rows: [
      ['Ada Lovelace', 'London'],
      ['Alan Turing', 'Manchester'],
      ['Edsger Dijkstra', null],
      ['Barbara Liskov', null],
    ],
    orderMatters: false,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## کارت‌های وایلدکارت در جستجوی متنی 🃏',
          'وقتی دقیقاً نمی‌دانید کاربر چه کلمه‌ای را تایپ کرده، عملگر `LIKE` جستجوی انعطاف‌پذیر ارائه می‌دهد:',
          "- علامت درصد `%`: جانشین **هر تعداد کاراکتر** (از صفر تا بی‌نهایت حرف). مثلاً `'A%'` یعنی هر کلمه‌ای که با حرف A شروع شود.",
          "- علامت خط زیرین `_`: جانشین **دقیقاً یک کاراکتر**. مثلاً `'h_t'` کلمات hat و hit را پیدا می‌کند.",
        ],
        en: [
          '## Wildcard Characters with LIKE 🃏',
          'When exact string matching is insufficient, the `LIKE` pattern matching operator allows fuzzy searches:',
          "- `%` (Percent): Wildcard matching **zero or more characters**. E.g., `'A%'` matches any string starting with letter A.",
          "- `_` (Underscore): Wildcard matching **exactly one single character**. E.g., `'h_t'` matches hat, hit, hot.",
        ],
        de: [
          '## Wildcards mit LIKE 🃏',
          'Wenn der genaue Text nicht bekannt ist, ermöglicht der `LIKE`-Operator flexible Mustersuchen:',
          "- `%` (Prozent): Platzhalter für **beliebig viele Zeichen** (0 bis unendlich). `'A%'` findet alle Wörter, die mit A beginnen.",
          "- `_` (Unterstrich): Platzhalter für **exakt ein einzelnes Zeichen**. `'h_t'` findet z. B. hat oder hot.",
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## منطق سه‌ارزشی و معمای بزرگ NULL 🤯',
          'در SQL برخلاف زبان‌های دیگر، منطق دوارزشی نیست (فقط درست و غلط نداریم)؛ بلکه **منطق سه‌ارزشی (Three-Valued Logic)** داریم: `TRUE`، `FALSE` و `UNKNOWN`.',
          'مقدار `NULL` به معنی عدد صفر یا متن خالی نیست؛ بلکه به معنای **«ناشناخته یا نامعلوم»** است.',
          '### خطرناک‌ترین خطای مبتدیان:',
          'اگر بنویسید `WHERE city = NULL`، خروجی همیشه خالی خواهد بود! چون دیتابیس می‌گوید: «نمی‌دانم شهر چیست، پس نمی‌توانم بگویم با یک مقدار نامعلوم برابر است یا نه!»',
          '> ⚠️ **قانون قطعی پایگاه‌داده:** برای سنجش مقادیر خالی، هرگز از علامت مساوی استفاده نکنید. **همیشه بنویسید `IS NULL` یا `IS NOT NULL`.**',
        ],
        en: [
          '## Three-Valued Logic & The Mystery of NULL 🤯',
          'Unlike binary Boolean logic, SQL implements **Three-Valued Logic**: `TRUE`, `FALSE`, and `UNKNOWN`.',
          '`NULL` is not zero, and it is not an empty string `""`. It signifies **missing, unknown information**.',
          '### The Deadliest Beginner Trap:',
          'Writing `WHERE city = NULL` will **NEVER** return any rows! Comparing anything to NULL evaluates to UNKNOWN, which the WHERE clause discards.',
          '> ⚠️ **Unbreakable Law of SQL:** Never test NULL with equality `=`. **Always use `IS NULL` or `IS NOT NULL`.**',
        ],
        de: [
          '## Drei-wertige Logik & das Geheimnis von NULL 🤯',
          'SQL verwendet eine **drei-wertige Logik**: `TRUE`, `FALSE` und `UNKNOWN`.',
          '`NULL` ist weder Null noch ein leerer Text, sondern bedeutet **unbekannt / fehlend**.',
          '### Die häufigste Fehlerquelle:',
          'Der Ausdruck `WHERE city = NULL` liefert niemals ein Ergebnis! Vergleiche mit NULL ergeben immer UNKNOWN.',
          '> ⚠️ **Goldene Regel:** Vergleichen Sie NULL niemals mit `=`. **Nutzen Sie immer `IS NULL` oder `IS NOT NULL`.**',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله 🎯',
          "نام و شهر مشتریانی را استخراج کنید که نام آن‌ها با حرف A شروع می‌شود یا شهر آن‌ها ثبت نشده و خالی است (`name LIKE 'A%' OR city IS NULL`).",
        ],
        en: [
          '## Challenge Objective 🎯',
          "Return the `name` and `city` of customers whose name begins with 'A' or whose city is recorded as NULL (`name LIKE 'A%' OR city IS NULL`).",
        ],
        de: [
          '## Ziel der Übung 🎯',
          "Geben Sie `name` und `city` von Kunden aus, deren Name mit 'A' beginnt oder deren Stadt NULL ist (`name LIKE 'A%' OR city IS NULL`).",
        ],
      },
    },
  ],
};

export const notLike: Level = {
  id: 'filters-not-like',
  name: {
    fa: 'نفی الگو (NOT LIKE)',
    en: 'Negating Patterns (NOT LIKE)',
    de: 'Muster negieren (NOT LIKE)',
  },
  hint: {
    fa: 'از `NOT LIKE` برای یافتن ردیف‌هایی استفاده کنید که الگو با آن‌ها مطابقت **ندارد** — مثلاً نام‌هایی که با A شروع نمی‌شوند.',
    en: 'Use `NOT LIKE` to find rows whose value does **not** match the pattern — for example, names that do not start with A.',
    de: 'Nutze `NOT LIKE`, um Zeilen zu finden, deren Wert dem Muster **nicht** entspricht — zum Beispiel Namen, die nicht mit A beginnen.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: "SELECT name FROM customers WHERE name NOT LIKE 'A%' ORDER BY name;",
  golfPar: 1,
  difficulty: 2,
  goal: {
    type: 'result',
    columns: ['name'],
    rows: [['Barbara Liskov'], ['Edsger Dijkstra'], ['Grace Hopper']],
    orderMatters: true,
    requires: ['select'],
  },
  challenges: [
    {
      id: 'double-negation',
      name: { fa: 'دو NOT LIKE پشت هم', en: 'Double NOT LIKE', de: 'Doppeltes NOT LIKE' },
      task: {
        fa: 'نام مشتریانی را برگردان که نامشان نه با `A` شروع می‌شود و نه با `B` — به‌ترتیب نام.',
        en: 'Return the names of customers whose name starts neither with `A` nor with `B` — ordered by name.',
        de: 'Gib die Namen der Kunden zurück, deren Name weder mit `A` noch mit `B` beginnt — sortiert nach Name.',
      },
      hint: {
        fa: 'دو `NOT LIKE` را با `AND` ببند: نام نباید با A شروع شود **و** نباید با B شروع شود.',
        en: 'Bind two `NOT LIKE`s with `AND`: the name must not start with A **and** must not start with B.',
        de: 'Verbinde zwei `NOT LIKE`s mit `AND`: Der Name darf weder mit A noch mit B beginnen.',
      },
      solution:
        "SELECT name FROM customers WHERE name NOT LIKE 'A%' AND name NOT LIKE 'B%' ORDER BY name;",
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
      id: 'city-contains-o',
      name: { fa: 'شهرهای دارای «o»', en: 'Cities with an “o”', de: 'Städte mit „o“' },
      task: {
        fa: 'نام مشتریانی را برگردان که شهرشان شامل حرف `o` است (`LIKE` با `%`) — به‌ترتیب نام.',
        en: 'Return the names of customers whose city contains the letter `o` (`LIKE` with `%`) — ordered by name.',
        de: 'Gib die Namen der Kunden zurück, deren Stadt den Buchstaben `o` enthält (`LIKE` mit `%`) — sortiert nach Name.',
      },
      hint: {
        fa: 'الگو با `%` از هر دو طرف: `city LIKE \'%o%\'`. دقت کن Manchester هیچ `o` ندارد.',
        en: 'The pattern wraps `o` in `%` on both sides: `city LIKE \'%o%\'`. Note Manchester has no `o` at all.',
        de: 'Das Muster umschließt `o` beidseitig mit `%`: `city LIKE \'%o%\'`. Achtung: Manchester hat kein `o` überhaupt.',
      },
      solution: "SELECT name FROM customers WHERE city LIKE '%o%' ORDER BY name;",
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['name'],
        rows: [
          ['Ada Lovelace'],
          ['Barbara Liskov'],
          ['Edsger Dijkstra'],
          ['Grace Hopper'],
        ],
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
          '## NOT LIKE: هرچه LIKE نبود 🔍',
          'اگر `LIKE` ردیف‌هایی را برمی‌گرداند که با الگو ** مطابقت دارند **، `NOT LIKE` دقیقاً برعکس عمل می‌کند: ردیف‌هایی را نگه می‌دارد که با الگو مطابقت **ندارند**.',
          '```sql',
          "WHERE name NOT LIKE 'A%'",
          '```',
          'این یعنی «هر نامی که با A شروع **نمی‌شود**».Ada و Alan حذف می‌شوند؛ بقیه می‌مانند.',
          '> ⚠️ **دامِ سه‌ارزشی:** اگر ستون `NULL` باشد، `NOT LIKE` هم مثل `LIKE` نتیجه‌اش `UNKNOWN` است و آن ردیف دور ریخته می‌شود. برای مقادیر خالی از `IS NULL` / `IS NOT NULL` استفاده کنید، نه `NOT LIKE`.',
        ],
        en: [
          '## NOT LIKE: the inverse of LIKE 🔍',
          'Where `LIKE` returns rows whose value **does** match the pattern, `NOT LIKE` does the opposite: it keeps rows whose value does **not** match.',
          '```sql',
          "WHERE name NOT LIKE 'A%'",
          '```',
          'That reads "any name that does **not** start with A". Ada and Alan drop out; the rest stay.',
          '> ⚠️ **Three-valued trap:** if the column is `NULL`, `NOT LIKE` evaluates to `UNKNOWN` just like `LIKE`, so the row is discarded. For missing values use `IS NULL` / `IS NOT NULL`, not `NOT LIKE`.',
        ],
        de: [
          '## NOT LIKE: das Gegenteil von LIKE 🔍',
          'Während `LIKE` Zeilen zurückgibt, deren Wert dem Muster **entspricht**, tut `NOT LIKE` das Gegenteil: es behält Zeilen, deren Wert dem Muster **nicht** entspricht.',
          '```sql',
          "WHERE name NOT LIKE 'A%'",
          '```',
          'Das liest sich als „alle Namen, die **nicht** mit A beginnen“. Ada und Alan fallen raus; der Rest bleibt.',
          '> ⚠️ **Dreiwertige-Falle:** Ist die Spalte `NULL`, ergibt `NOT LIKE` wie `LIKE` den Wert `UNKNOWN`, und die Zeile wird verworfen. Für fehlende Werte nutze `IS NULL` / `IS NOT NULL`, nicht `NOT LIKE`.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله 🎯',
          'نام مشتریانی را که با حرف A شروع **نمی‌شوند** برگردانید (`name NOT LIKE \'A%\'`) و آن‌ها را به ترتیب الفبای `name` مرتب کنید.',
        ],
        en: [
          '## Challenge Objective 🎯',
          'Return the names of customers whose name does **not** start with A (`name NOT LIKE \'A%\'`), ordered alphabetically by `name`.',
        ],
        de: [
          '## Ziel der Übung 🎯',
          'Gib die Namen der Kunden aus, deren Name **nicht** mit A beginnt (`name NOT LIKE \'A%\'`), alphabetisch nach `name` sortiert.',
        ],
      },
    },
  ],
};

export const distinct: Level = {
  id: 'filters-distinct',
  name: {
    fa: 'حذف تکراری‌ها (DISTINCT)',
    en: 'Removing Duplicates (DISTINCT)',
    de: 'Duplikate entfernen (DISTINCT)',
  },
  hint: {
    fa: 'کلمه‌ی `DISTINCT` را بلافاصله بعد از `SELECT` بگذارید تا ردیف‌های تکراری حذف شوند.',
    en: 'Put the `DISTINCT` keyword right after `SELECT` to drop duplicate rows.',
    de: 'Setze das Schlüsselwort `DISTINCT` direkt nach `SELECT`, um doppelte Zeilen zu entfernen.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution: 'SELECT DISTINCT category FROM products ORDER BY category;',
  golfPar: 1,
  difficulty: 1,
  goal: {
    type: 'result',
    columns: ['category'],
    rows: [['Books'], ['Hardware']],
    orderMatters: true,
    requires: ['select'],
  },
  challenges: [
    {
      id: 'distinct-cities',
      name: { fa: 'شهرهای یکتا', en: 'Distinct cities', de: 'Eindeutige Städte' },
      task: {
        fa: 'فهرست یکتای شهرهای مشتریان را به‌ترتیب الفبایی برگردان.',
        en: 'Return the distinct list of customer cities, alphabetically.',
        de: 'Gib die eindeutige Liste der Kundenstädte alphabetisch zurück.',
      },
      hint: {
        fa: '`SELECT DISTINCT city FROM customers ORDER BY city;` — همان الگوی مرحله روی جدول دیگر.',
        en: '`SELECT DISTINCT city FROM customers ORDER BY city;` — the level pattern on another table.',
        de: '`SELECT DISTINCT city FROM customers ORDER BY city;` — das Level-Muster auf einer anderen Tabelle.',
      },
      solution: 'SELECT DISTINCT city FROM customers ORDER BY city;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['city'],
        rows: [
          ['Los Angeles'],
          ['London'],
          ['Manchester'],
          ['New York'],
          ['Rotterdam'],
        ],
        orderMatters: true,
        requires: ['select'],
      },
    },
    {
      id: 'distinct-customers-in-orders',
      name: { fa: 'مشتریانِ فعال', en: 'Customers who ordered', de: 'Kunden mit Bestellungen' },
      task: {
        fa: 'شناسه‌های یکتای مشتریانی که دست‌کم یک سفارش داشته‌اند را از جدول `orders` برگردان، به‌ترتیب شناسه.',
        en: 'Return the distinct ids of customers who placed at least one order, from the `orders` table, ordered by id.',
        de: 'Gib die eindeutigen IDs der Kunden zurück, die mindestens eine Bestellung haben, aus der Tabelle `orders`, sortiert nach ID.',
      },
      hint: {
        fa: 'نیازی به جوین نیست — خودِ ستون `customer_id` در `orders` تکراری است؛ `DISTINCT` آن را یکتا می‌کند.',
        en: 'No join needed — the `customer_id` column in `orders` repeats; `DISTINCT` makes it unique.',
        de: 'Kein Join nötig — die Spalte `customer_id` in `orders` wiederholt sich; `DISTINCT` macht sie eindeutig.',
      },
      solution: 'SELECT DISTINCT customer_id FROM orders ORDER BY customer_id;',
      golfPar: 1,
      goal: {
        type: 'result',
        columns: ['customer_id'],
        rows: [[1], [2], [3], [4], [5]],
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
          '## یک بار، نه پنج بار: DISTINCT ✨',
          'جدول `products` پنج ردیف دارد، اما فقط **دو** دسته‌بندی متفاوت دارد (`Books` و `Hardware`). اگر فقط `SELECT category` بنویسید، هر ردیف یک‌بار تکرار می‌شود.',
          '`DISTINCT` تکراری‌ها را حذف می‌کند و فقط مقادیر یکتا را نگه می‌دارد:',
          '```sql',
          'SELECT DISTINCT category FROM products;',
          '```',
          '> ⚠️ **نکته:** `DISTINCT` روی **مجموعه‌ی ستون‌های انتخاب‌شده** عمل می‌کند، نه فقط ستون اول. `SELECT DISTINCT category, price` دو ردیف را تنها وقتی یکسان می‌داند که **هر دو** ستون برابر باشند.',
        ],
        en: [
          '## Once, not five times: DISTINCT ✨',
          'The `products` table has five rows, but only **two** distinct categories (`Books` and `Hardware`). A plain `SELECT category` repeats each row.',
          '`DISTINCT` removes the duplicates and keeps only unique values:',
          '```sql',
          'SELECT DISTINCT category FROM products;',
          '```',
          '> ⚠️ **Note:** `DISTINCT` applies to the **whole set of selected columns**, not just the first. `SELECT DISTINCT category, price` treats two rows as equal only when **both** columns match.',
        ],
        de: [
          '## Einmal, nicht fünfmal: DISTINCT ✨',
          'Die Tabelle `products` hat fünf Zeilen, aber nur **zwei** verschiedene Kategorien (`Books` und `Hardware`). Ein einfaches `SELECT category` wiederholt jede Zeile.',
          '`DISTINCT` entfernt die Duplikate und behält nur eindeutige Werte:',
          '```sql',
          'SELECT DISTINCT category FROM products;',
          '```',
          '> ⚠️ **Hinweis:** `DISTINCT` bezieht sich auf die **gesamte Menge gewählter Spalten**, nicht nur die erste. `SELECT DISTINCT category, price` gelten zwei Zeilen nur dann als gleich, wenn **beide** Spalten übereinstimmen.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله 🎯',
          'دسته‌بندی‌های **یکتا**ی محصولات را با `DISTINCT` برگردانید و به ترتیب الفبای `category` مرتب کنید.',
        ],
        en: [
          '## Challenge Objective 🎯',
          'Return the **unique** product categories with `DISTINCT`, ordered alphabetically by `category`.',
        ],
        de: [
          '## Ziel der Übung 🎯',
          'Gib die **eindeutigen** Produktkategorien mit `DISTINCT` aus, alphabetisch nach `category` sortiert.',
        ],
      },
    },
  ],
};

export const filtersLevels: Level[] = [andOr, inBetween, likeNull, notLike, distinct];
