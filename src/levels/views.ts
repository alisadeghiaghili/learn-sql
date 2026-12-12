/**
 * Views — named saved queries. SQLite has no materialized views, so the
 * "materialized" pattern is taught as a table kept in sync by a view.
 * Fluently localized in Persian (fa), English (en), and German (de).
 */
import { shopSchema, shopSeed } from './shopSchema';
import type { Level } from './types';

export const createView: Level = {
  id: 'view-basic',
  name: {
    fa: 'ساخت نمای مجازی (CREATE VIEW)',
    en: 'CREATE VIEW',
    de: 'View erstellen (CREATE VIEW)',
  },
  hint: {
    fa: 'نمایی به نام `hw` بسازید که فقط کالاهای Hardware را نگه می‌دارد؛ سپس از آن بخوانید (نام و قیمت، مرتب نزولی).',
    en: 'Create a view named `hw` that keeps only Hardware products; then read from it (name and price, sorted descending).',
    de: 'Erstelle einen View namens `hw`, der nur Hardware-Produkte behält; lies dann daraus (Name und Preis, absteigend).',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    "CREATE VIEW hw AS SELECT name, price FROM products WHERE category = 'Hardware'; SELECT name, price FROM hw ORDER BY price DESC;",
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['name', 'price'],
    rows: [
      ['Monitor', 249],
      ['Keyboard', 89.5],
      ['Mouse', 24],
    ],
    orderMatters: true,
    requires: ['create', 'select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## نماهای ذخیره‌شده (Views)',
          'یک **VIEW** یک کوئری ذخیره‌شده با یک نام مشخص است که می‌توان دقیقاً مثل یک جدول واقعی از آن کوئری گرفت.',
          'ویژگی‌های کلیدی نما:',
          '- نمای استاندارد هیچ داده‌ای روی دیسک ذخیره نمی‌کند؛ در هر بار فراخوانی مجدداً محاسبه می‌شود.',
          '- امنیت و ساده‌سازی: پنهان کردن ستون‌های حساس یا جوین‌های پیچیده از دید کاربر نهایی.',
        ],
        en: [
          '## Saved Queries as Views (CREATE VIEW)',
          'A **VIEW** is a persistent named query in your schema that behaves identically to a table for read operations.',
          'Key characteristics:',
          '- Standard views store zero physical data on disk; the query re-executes on each read.',
          '- Abstraction & Security: Encapsulates joins and hides sensitive raw columns from users.',
        ],
        de: [
          '## Gespeicherte Abfragen als Views (CREATE VIEW)',
          'Ein **VIEW** ist eine benannte Abfrage, die wie eine normale Tabelle abgefragt werden kann.',
          'Hauptmerkmale:',
          '- Standard-Views belegen keinen physischen Speicherplatz; sie werden bei jedem Aufruf ausgeführt.',
          '- Abstraktion & Sicherheit: Kapselt komplexe Joins und verbirgt sensible Spalten.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'نمایی به نام `hw` از محصولات دسته‌بندی سخت‌افزار (`Hardware`) بسازید و سپس کالاهای آن را به ترتیب نزولی قیمت استخراج کنید.',
        ],
        en: [
          '## Challenge Objective',
          'Create a view named `hw` filtering Hardware products, then select from it ordered by price descending.',
        ],
        de: [
          '## Ziel der Übung',
          'Erstellen Sie einen View namens `hw` für Hardware-Produkte und fragen Sie ihn absteigend nach Preis ab.',
        ],
      },
    },
  ],
};

export const viewJoinAgg: Level = {
  id: 'view-join',
  name: {
    fa: 'نما با اتصال و تجمیع (Join + Aggregate)',
    en: 'Complex View with Joins & Aggregates',
    de: 'Komplexer View mit Joins & Aggregation',
  },
  hint: {
    fa: 'نمایی به نام `customer_order_units` بسازید که `JOIN` مشتریان و سفارش‌ها را با `SUM(quantity)` به نام `units` و `GROUP BY` هر مشتری جمع می‌بندد؛ سپس از نما بخوانید و به ترتیب `units DESC, name` مرتب کنید.',
    en: 'Build a view `customer_order_units` that joins customers and orders, totals `SUM(quantity)` as `units` per customer with `GROUP BY`; then read the view ordered by `units DESC, name`.',
    de: 'Baue einen View `customer_order_units`, der Kunden und Bestellungen verknüpft und `SUM(quantity)` als `units` je Kunde mit `GROUP BY` zusammenfasst; dann den View sortiert nach `units DESC, name` lesen.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    'CREATE VIEW customer_order_units AS SELECT c.name, SUM(o.quantity) AS units FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id; SELECT name, units FROM customer_order_units ORDER BY units DESC, name;',
  golfPar: 1,
  difficulty: 3,
  goal: {
    type: 'result',
    columns: ['name', 'units'],
    rows: [
      ['Ada Lovelace', 4],
      ['Grace Hopper', 4],
      ['Alan Turing', 3],
      ['Edsger Dijkstra', 3],
      ['Barbara Liskov', 1],
    ],
    orderMatters: true,
    requires: ['create', 'select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## کپسوله‌سازی منطق‌های تجاری پیچیده',
          'نماها می‌توانند شامل چندین `JOIN`، توابع تجمیعی (`SUM`, `COUNT`) و بند `GROUP BY` باشند.',
          'با این کار، محاسبات پرتکرار سیستم تنها یک بار در قالب یک نما تعریف می‌شوند و تیم‌های تحلیلی بدون نوشتن مجدد جوین‌ها از آن استفاده می‌کنند.',
          '> 💡 **نام نما باید با محتوایش جور درآید:** نما در این مرحله مجموع *تعداد واحد سفارش‌داده‌شده* را محاسبه می‌کند — نه درآمد (که به قیمت هم نیاز دارد) — پس `customer_order_units` نام دقیق‌تری از `customer_revenue` است. همیشه نام‌ها را بر مبنای چیزی انتخاب کنید که واقعاً تولید می‌شود.',
        ],
        en: [
          '## Encapsulating Business Logic in Views',
          'Views can encapsulate complex multi-table joins, aggregations, and grouping logic.',
          'Downstream consumers query the clean view without having to re-author intricate join relationships.',
          '> 💡 **Name the view after what it actually computes:** this view totals *ordered units* — not revenue (which would also need the price) — so `customer_order_units` is a more honest name than `customer_revenue`. Always name views by what they really produce.',
        ],
        de: [
          '## Geschäftslogik in Views kapseln',
          'Views können komplexe Tabellenverknüpfungen, Aggregationen und Gruppierungen kapseln.',
          'Anwender können den View einfach abfragen, ohne komplexe Joins wiederholen zu müssen.',
          '> 💡 **Benenne den View nach dem, was er wirklich berechnet:** Dieser View summiert *bestellte Einheiten* — nicht Umsatz (der bräuchte auch den Preis) — `customer_order_units` ist ein ehrlicherer Name als `customer_revenue`. Benenne Views immer nach ihrer tatsächlichen Ausgabe.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'نمایی به نام `customer_order_units` بسازید که مجموع تعداد واحد سفارش‌داده‌شده‌ی هر مشتری را در ستون `units` محاسبه کند؛ سپس نتایج را به ترتیب نزولی `units` و سپس نام نمایش دهید.',
        ],
        en: [
          '## Challenge Objective',
          'Create view `customer_order_units` calculating total ordered units per customer as `units`, then query ordered by `units DESC, name`.',
        ],
        de: [
          '## Ziel der Übung',
          'Erstelle den View `customer_order_units` mit der Gesamtzahl der bestellten Einheiten je Kunde als `units` und sortiere nach `units DESC, name`.',
        ],
      },
    },
  ],
};

export const materializedPattern: Level = {
  id: 'view-materialized',
  name: {
    fa: 'الگوی نمای مادی (Materialized View Pattern)',
    en: 'Materialized View Pattern',
    de: 'Materialized View Entwurfsmuster',
  },
  hint: {
    fa: 'اول جدول `category_totals` با `CREATE TABLE ... AS SELECT` بسازید، سپس نمای `totals` روی آن، و در انتها از `totals` بخوانید. بعد با درج یک محصول جدید و خواندن دوباره، ببینید چرا «بازسازی» لازم است.',
    en: 'First build the table `category_totals` with `CREATE TABLE ... AS SELECT`, then a view `totals` over it, and finally read from `totals`. Then insert a new product and read again to see why a refresh is needed.',
    de: 'Erstelle zuerst die Tabelle `category_totals` mit `CREATE TABLE ... AS SELECT`, dann einen View `totals` darüber und lies abschließend aus `totals`. Füge danach ein neues Produkt hinzu und lies erneut, um zu sehen, warum ein Refresh nötig ist.',
  },
  schema: shopSchema,
  seed: shopSeed,
  solution:
    'CREATE TABLE category_totals AS SELECT category, COUNT(*) AS n FROM products GROUP BY category; CREATE VIEW totals AS SELECT category, n FROM category_totals; SELECT category, n FROM totals ORDER BY n DESC, category;',
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['category', 'n'],
    rows: [
      ['Hardware', 3],
      ['Books', 2],
    ],
    orderMatters: true,
    requires: ['create', 'select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## کش کردن نتایج با الگوی Materialized View',
          'در سیستم‌هایی که نمای مادی داخلی ندارند، این الگو برای کش کردن نتایج محاسبات سنگین استفاده می‌شود:',
          '1. یک جدول فیزیکی واقعی با استفاده از `CREATE TABLE ... AS SELECT` نتایج را ذخیره (کش) می‌کند.',
          '2. یک `VIEW` روی آن جدول برای خواندن آسان قرار می‌گیرد.',
          '3. در صورت نیاز، جدول کش بازسازی یا با تریگر به‌روزرسانی می‌شود.',
          '> ⚠️ **چرا این الگو وجود دارد — کهنه‌شدن کش (staleness):** با جدول کش، داده‌ها «به لحظه‌ی ساخت» ثابت می‌مانند: اگر بعد از ساخت کش، یک `products` جدید درج کنید، `category_totals` و از آن طریق `totals` تغییری نمی‌کنند — در حالی که یک نمای عادی همیشه تازه می‌خواند. این یعنی باید جدول کش را دوری «بازسازی» کنید (جدول را DROP و دوباره `CREATE TABLE ... AS SELECT`). در PostgreSQL این الگو به‌صورت بومی هست: `CREATE MATERIALIZED VIEW` و `REFRESH MATERIALIZED VIEW`.',
        ],
        en: [
          '## Materialized View Caching Pattern',
          'For databases without native materialized views, emulate caching with this resilient architectural pattern:',
          '1. A physical table stores precomputed snapshot results (`CREATE TABLE ... AS SELECT`).',
          '2. A clean `VIEW` interfaces queries over the cached table.',
          '3. Periodic refresh jobs or triggers sync the cached table.',
          '> ⚠️ **Why the pattern exists — cache staleness:** the cache is a snapshot. Insert a new `products` row after building it and `category_totals` (and thus `totals`) will not change — while a plain view would always read fresh. You must periodically *refresh* the cache (drop and re-`CREATE TABLE ... AS SELECT`). PostgreSQL ships this natively: `CREATE MATERIALIZED VIEW` and `REFRESH MATERIALIZED VIEW`.',
        ],
        de: [
          '## Materialized-View Caching-Muster',
          'In Datenbanken ohne native Materialized Views lässt sich dieses Caching-Muster anwenden:',
          '1. Eine physische Tabelle speichert vorberechnete Daten (`CREATE TABLE ... AS SELECT`).',
          '2. Ein `VIEW` kapselt den Zugriff auf die gecachte Tabelle.',
          '3. Die Cache-Tabelle wird periodisch aktualisiert.',
          '> ⚠️ **Warum das Muster existiert — veralteter Cache:** Der Cache ist ein Snapshot. Füge nach dem Erstellen ein neues `products` hinzu, und `category_totals` (und damit `totals`) ändert sich nicht — ein normaler View würde immer frisch lesen. Du musst den Cache periodisch *neu aufbauen* (Tabellen löschen und erneut `CREATE TABLE ... AS SELECT`). PostgreSQL bietet das nativ: `CREATE MATERIALIZED VIEW` und `REFRESH MATERIALIZED VIEW`.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'جدول فیزیکی `category_totals` را برای ذخیره تعداد کالاهای هر دسته ایجاد کنید؛ سپس نمای `totals` را روی آن تعریف کرده و نتایج را به ترتیب نزولی `n` و سپس `category` فراخوانی کنید.',
        ],
        en: [
          '## Challenge Objective',
          'Create physical table `category_totals` of category product counts, define view `totals` over it, and select sorted by `n DESC, category`.',
        ],
        de: [
          '## Ziel der Übung',
          'Erstellen Sie die Tabelle `category_totals` mit der Anzahl Produkte je Kategorie, definieren Sie den View `totals` darüber und sortieren Sie nach `n DESC, category`.',
        ],
      },
    },
  ],
};

export const viewLevels: Level[] = [createView, viewJoinAgg, materializedPattern];
