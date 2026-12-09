/**
 * Triggers — automation that lives in the database: an AFTER INSERT trigger
 * that writes an audit log, and one that maintains a derived counter. Both
 * goals are checked on table contents, so the trigger's effect is what gets
 * verified, not the script text.
 */
import type { Level } from './types';

const triggerSchema = `
CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  price REAL NOT NULL
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  status TEXT NOT NULL
);

CREATE TABLE audit_log (
  id INTEGER PRIMARY KEY,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  detail TEXT NOT NULL
);
`;

const triggerSeed = `
INSERT INTO products (id, name, price) VALUES
  (1, 'Keyboard', 89.5),
  (2, 'Mouse', 24.0);

INSERT INTO orders (id, product_id, quantity, status) VALUES
  (1, 1, 1, 'paid');
`;

/**
 * T1 — audit log: every new order row appends a line to audit_log.
 * Teaches CREATE TRIGGER, the NEW.* pseudo-row, and string building in SQL.
 */
export const trigAudit: Level = {
  id: 'trig-audit',
  name: {
    fa: 'Trigger اول: دفتر وقایع خودکار',
    en: 'First trigger: an automatic audit log',
    de: 'Erster Trigger: ein automatisches Audit-Log',
  },
  hint: {
    fa: 'با `CREATE TRIGGER ... AFTER INSERT ON orders` شروع کنید؛ بدنه‌اش (`BEGIN ... END`) یک `INSERT INTO audit_log` است که از `NEW.id` و `NEW.status` ردیف تازه استفاده می‌کند؛ بعد یک سفارش جدید درج کنید و `audit_log` را بخوانید.',
    en: 'Start with `CREATE TRIGGER ... AFTER INSERT ON orders`; its body (`BEGIN ... END`) is a single `INSERT INTO audit_log` that uses `NEW.id` and `NEW.status` of the fresh row; then insert a new order and read `audit_log`.',
    de: 'Beginnen Sie mit `CREATE TRIGGER ... AFTER INSERT ON orders`; der Körper (`BEGIN ... END`) ist ein einzelnes `INSERT INTO audit_log`, das `NEW.id` und `NEW.status` der neuen Zeile verwendet; dann eine neue Bestellung einfügen und `audit_log` lesen.',
  },
  schema: triggerSchema,
  seed: triggerSeed,
  solution: `CREATE TRIGGER orders_audit AFTER INSERT ON orders
BEGIN
  INSERT INTO audit_log (action, entity, detail)
  VALUES ('insert', 'orders', 'order #' || NEW.id || ' status=' || NEW.status);
END;
INSERT INTO orders (id, product_id, quantity, status) VALUES (2, 2, 3, 'pending');
SELECT id, action, entity, detail FROM audit_log ORDER BY id;`,
  golfPar: 3,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['id', 'action', 'entity', 'detail'],
    rows: [[1, 'insert', 'orders', 'order #2 status=pending']],
    orderMatters: true,
    requires: ['create', 'insert'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## کدی که همیشه اجرا می‌شود، نه وقتی که صدا زده می‌شود',
          'تا اینجا هر کاری را **شما** با اجرای کوئری انجام می‌دادید. **Trigger** معکوس است: یک‌بار آن را تعریف می‌کنید، و بعد از آن **خود پایگاه‌داده** هر بار که رویداد رخ می‌دهد (اینجا `INSERT` روی `orders`) بدنه‌اش را اجرا می‌کند — بدون این که کسی کوئری بزند.',
          'کارهای کلاسیک: دفتر وقایع (audit log)، به‌روزرسانی شمارنده‌ها، و اعتبارسنجی داده در سطح DB.',
        ],
        en: [
          '## Code that always runs, instead of code you call',
          'So far **you** did every task by running a query. A **trigger** inverts that: you define it once, and from then on **the database itself** runs its body whenever the event happens (here, an `INSERT` on `orders`) — without anyone querying.',
          'Classic uses: audit logs, maintaining counters, and validating data at the DB level.',
        ],
        de: [
          '## Code, der immer läuft, statt Code, den Sie aufrufen',
          'Bisher haben **Sie** jede Aufgabe ausgeführt, indem Sie eine Abfrage gestartet haben. Ein **Trigger** kehrt das um: Sie definieren ihn einmal, und ab dann **führt die Datenbank selbst** seinen Körper aus, wann immer das Ereignis eintritt (hier ein `INSERT` auf `orders`) — ohne dass jemand abfragt.',
          'Klassische Einsatzzwecke: Audit-Logs, Pflegen von Zählern und Validieren von Daten auf DB-Ebene.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## آناتومی یک trigger',
          '```sql',
          'CREATE TRIGGER orders_audit',
          'AFTER INSERT ON orders      -- رویداد: درج روی این جدول',
          'BEGIN',
          '  INSERT INTO audit_log (...) VALUES (... NEW.id ...);',
          'END;',
          '```',
          '- **`NEW`** ردیفی است که رویداد را ساخته: در `AFTER INSERT`، `NEW.id` و `NEW.status` به ردیف تازه‌درج‌شده اشاره دارند (در `UPDATE` هم `OLD` و `NEW` هست).',
          '- بدنه می‌تواند چند جمله باشد؛ هر جمله با `;` و کل بلوک با `BEGIN ... END`.',
          '- `||` الحاق رشته است: `\'order #\' || NEW.id` عدد را به متن تبدیل و به متن می‌چسباند.',
          '> ⚠️ triggerها روی دادهٔ **قبلی** اجرا نمی‌شوند — فقط رویدادهایی که از لحظهٔ تعریف به بعد رخ دهند. سفارش id=1 که در seed هست لاگ نمی‌شود.',
        ],
        en: [
          '## Anatomy of a trigger',
          '```sql',
          'CREATE TRIGGER orders_audit',
          'AFTER INSERT ON orders      -- event: insert on this table',
          'BEGIN',
          '  INSERT INTO audit_log (...) VALUES (... NEW.id ...);',
          'END;',
          '```',
          '- **`NEW`** is the row that caused the event: in an `AFTER INSERT`, `NEW.id` and `NEW.status` point at the freshly inserted row (`UPDATE` triggers also see `OLD` and `NEW`).',
          '- The body can hold several statements; each ends with `;` and the whole block is wrapped in `BEGIN ... END`.',
          '- `||` is string concatenation: `\'order #\' || NEW.id` turns the number into text and glues it on.',
          '> ⚠️ Triggers do **not** run on data that already exists — only on events from the moment you define them. The seeded order id=1 is never logged.',
        ],
        de: [
          '## Anatomie eines Triggers',
          '```sql',
          'CREATE TRIGGER orders_audit',
          'AFTER INSERT ON orders      -- Ereignis: Insert auf diese Tabelle',
          'BEGIN',
          '  INSERT INTO audit_log (...) VALUES (... NEW.id ...);',
          'END;',
          '```',
          '- **`NEW`** ist die Zeile, die das Ereignis verursacht hat: in einem `AFTER INSERT` zeigen `NEW.id` und `NEW.status` auf die frisch eingefügte Zeile (`UPDATE`-Trigger kennen auch `OLD` und `NEW`).',
          '- Der Körper kann mehrere Anweisungen enthalten; jede endet mit `;` und der ganze Block liegt in `BEGIN ... END`.',
          '- `||` ist Textverkettung: `\'order #\' || NEW.id` macht die Zahl zu Text und klebt sie daran.',
          '> ⚠️ Trigger laufen **nicht** über bereits vorhandenen Daten — nur über Ereignisse ab dem Moment der Definition. Die geseedete Bestellung id=1 wird nie geloggt.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'یک trigger به نام `orders_audit` بسازید که بعد از هر `INSERT` روی `orders`، یک ردیف در `audit_log` با `action = \'insert\'`، `entity = \'orders\'` و `detail = \'order #<id> status=<status>\'` درج کند (بدنه با `NEW.id` و `NEW.status`). سپس سفارش `(2, 2, 3, \'pending\')` را درج کنید و در پایان `SELECT id, action, entity, detail FROM audit_log ORDER BY id` را اجرا کنید — فقط سفارش جدید باید لاگ شده باشد.',
        ],
        en: [
          '## Challenge Objective',
          'Create a trigger named `orders_audit` that after every `INSERT` on `orders` appends one row to `audit_log` with `action = \'insert\'`, `entity = \'orders\'` and `detail = \'order #<id> status=<status>\'` (body built from `NEW.id` and `NEW.status`). Then insert order `(2, 2, 3, \'pending\')` and finish by running `SELECT id, action, entity, detail FROM audit_log ORDER BY id` — only the new order must be logged.',
        ],
        de: [
          '## Ziel der Übung',
          'Erstellen Sie einen Trigger namens `orders_audit`, der nach jedem `INSERT` auf `orders` eine Zeile in `audit_log` mit `action = \'insert\'`, `entity = \'orders\'` und `detail = \'order #<id> status=<status>\'` anhängt (Körper aus `NEW.id` und `NEW.status`). Fügen Sie dann Bestellung `(2, 2, 3, \'pending\')` ein und beenden Sie mit `SELECT id, action, entity, detail FROM audit_log ORDER BY id` — nur die neue Bestellung muss geloggt sein.',
        ],
      },
    },
  ],
};

/**
 * T2 — derived counter: maintain product_stats.order_count via an AFTER
 * INSERT trigger. The goal checks the maintained table, so only a trigger
 * that truly fires can solve the level.
 */
export const trigStock: Level = {
  id: 'trig-stock',
  name: {
    fa: 'Trigger دوم: شمارندهٔ مشتق‌شده',
    en: 'Second trigger: a derived counter',
    de: 'Zweiter Trigger: abgeleiteter Zähler',
  },
  hint: {
    fa: 'با `CREATE TRIGGER ... AFTER INSERT ON orders` یک trigger بسازید که در بدنه‌اش `UPDATE product_stats SET order_count = order_count + 1 WHERE product_id = NEW.product_id` بزند؛ بعد سه سفارش درج کنید و `product_stats` را بخوانید.',
    en: 'Build an `AFTER INSERT ON orders` trigger whose body runs `UPDATE product_stats SET order_count = order_count + 1 WHERE product_id = NEW.product_id`; then insert three orders and read `product_stats`.',
    de: 'Erstellen Sie einen `AFTER INSERT ON orders`-Trigger, dessen Körper `UPDATE product_stats SET order_count = order_count + 1 WHERE product_id = NEW.product_id` ausführt; fügen Sie dann drei Bestellungen ein und lesen Sie `product_stats`.',
  },
  schema: `
CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  price REAL NOT NULL
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  status TEXT NOT NULL
);

CREATE TABLE product_stats (
  product_id INTEGER PRIMARY KEY REFERENCES products(id),
  order_count INTEGER NOT NULL DEFAULT 0
);
`,
  seed: `
INSERT INTO products (id, name, price) VALUES
  (1, 'Keyboard', 89.5),
  (2, 'Mouse', 24.0);

INSERT INTO product_stats (product_id, order_count) VALUES
  (1, 0),
  (2, 0);
`,
  solution: `CREATE TRIGGER stock_count AFTER INSERT ON orders
BEGIN
  UPDATE product_stats SET order_count = order_count + 1 WHERE product_id = NEW.product_id;
END;
INSERT INTO orders (id, product_id, quantity, status) VALUES
  (1, 1, 1, 'paid'),
  (2, 1, 2, 'pending'),
  (3, 2, 1, 'paid');
SELECT product_id, order_count FROM product_stats ORDER BY product_id;`,
  golfPar: 3,
  difficulty: 4,
  goal: {
    type: 'table',
    table: 'product_stats',
    columns: ['product_id', 'order_count'],
    rows: [
      [1, 2],
      [2, 1],
    ],
    orderMatters: false,
    requires: ['create', 'insert'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## داده‌ای که خودش را به‌روز می‌کند',
          ' «شمارندهٔ سفارش هر محصول» را چطور نگه داریم؟ دو راه هست: یا هر بار که اپلیکیشن سفارش می‌زند، دستی هم `product_stats` را UPDATE کند (فراموش‌شدنی است!)، یا **یک‌بار** trigger بنویسید و پایگاه‌داده برای همیشه تضمین کند که شمارنده هیچ‌وقت از واقعیت جدا نمی‌شود.',
          'به این الگو **تجمیع مشتق‌شده و همگام‌شده (derived, maintained aggregate)** می‌گویند: ستونی که از دادهٔ دیگر محاسبه شده و همیشه همگام نگه داشته می‌شود.',
        ],
        en: [
          '## Data that updates itself',
          'How do we keep a "per-product order count"? Two ways: either the application manually UPDATEs `product_stats` on every insert (forgettable!), or you write the trigger **once** and the database guarantees the counter never drifts from reality.',
          'This pattern is called a **derived, maintained aggregate**: a column computed from other data and kept in sync automatically.',
        ],
        de: [
          '## Daten, die sich selbst aktualisieren',
          'Wie halten wir einen „Bestellzähler pro Produkt"? Zwei Wege: Entweder aktualisiert die Anwendung bei jedem Insert manuell `product_stats` (vergessbar!), oder Sie schreiben den Trigger **einmal** und die Datenbank garantiert, dass der Zähler nie von der Realität abweicht.',
          'Dieses Muster heißt **abgeleitetes, gepflegtes Aggregat**: eine Spalte, die aus anderen Daten berechnet und automatisch synchron gehalten wird.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## از NEW به جدول دیگر',
          'بدنهٔ این trigger یک `SELECT` نیست — یک **`UPDATE` روی جدول دیگر** است: هر ردیفی که درج می‌شود، شمارندهٔ محصولش را یکی زیاد می‌کند:',
          '```sql',
          'CREATE TRIGGER stock_count AFTER INSERT ON orders',
          'BEGIN',
          '  UPDATE product_stats',
          '     SET order_count = order_count + 1',
          '   WHERE product_id = NEW.product_id;',
          'END;',
          '```',
          '> 💡 همین الگو با `AFTER DELETE` و `- 1` برمی‌گردد (undo خودکار!) — اگر خواستید بعد از این level در sandbox امتحانش کنید.',
        ],
        en: [
          '## From NEW to another table',
          'This trigger body is not a `SELECT` — it is an **`UPDATE` on another table**: every inserted row bumps its product\u2019s counter by one:',
          '```sql',
          'CREATE TRIGGER stock_count AFTER INSERT ON orders',
          'BEGIN',
          '  UPDATE product_stats',
          '     SET order_count = order_count + 1',
          '   WHERE product_id = NEW.product_id;',
          'END;',
          '```',
          '> 💡 The same pattern runs in reverse with `AFTER DELETE` and `- 1` (automatic undo!) — try it in the sandbox after this level if you like.',
        ],
        de: [
          '## Von NEW zu einer anderen Tabelle',
          'Der Körper dieses Triggers ist kein `SELECT` — er ist ein **`UPDATE` auf einer anderen Tabelle**: Jede eingefügte Zeile erhöht den Zähler ihres Produkts um eins:',
          '```sql',
          'CREATE TRIGGER stock_count AFTER INSERT ON orders',
          'BEGIN',
          '  UPDATE product_stats',
          '     SET order_count = order_count + 1',
          '   WHERE product_id = NEW.product_id;',
          'END;',
          '```',
          '> 💡 Dasselbe Muster läuft mit `AFTER DELETE` und `- 1` rückwärts (automatisches Undo!) — probieren Sie es nach diesem Level gern in der Sandbox aus.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'یک trigger به نام `stock_count` بسازید که بعد از هر `INSERT` روی `orders`، `order_count` محصول مربوطه (`NEW.product_id`) را در `product_stats` یکی زیاد کند. سپس این سه سفارش را درج کنید: `(1, 1, 1, \'paid\')`، `(2, 1, 2, \'pending\')`، `(3, 2, 1, \'paid\')` و در پایان `SELECT product_id, order_count FROM product_stats ORDER BY product_id` را اجرا کنید.',
        ],
        en: [
          '## Challenge Objective',
          'Create a trigger named `stock_count` that after every `INSERT` on `orders` increments the matching product\u2019s `order_count` in `product_stats` (`NEW.product_id`). Then insert these three orders: `(1, 1, 1, \'paid\')`, `(2, 1, 2, \'pending\')`, `(3, 2, 1, \'paid\')` and finish by running `SELECT product_id, order_count FROM product_stats ORDER BY product_id`.',
        ],
        de: [
          '## Ziel der Übung',
          'Erstellen Sie einen Trigger namens `stock_count`, der nach jedem `INSERT` auf `orders` den `order_count` des passenden Produkts (`NEW.product_id`) in `product_stats` um eins erhöht. Fügen Sie dann diese drei Bestellungen ein: `(1, 1, 1, \'paid\')`, `(2, 1, 2, \'pending\')`, `(3, 2, 1, \'paid\')` und beenden Sie mit `SELECT product_id, order_count FROM product_stats ORDER BY product_id`.',
        ],
      },
    },
  ],
};

export const triggerLevels: Level[] = [trigAudit, trigStock];
