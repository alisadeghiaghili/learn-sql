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

/**
 * T3 (R5 content roadmap) — AFTER UPDATE OF: the trigger sees two rows,
 * OLD (before) and NEW (after), and `UPDATE OF col` fires only when that
 * column actually changes.
 */
export const trigStatusAudit: Level = {
  id: 'trig-status-audit',
  name: {
    fa: 'Trigger سوم: OLD و NEW در رویداد UPDATE',
    en: 'Third trigger: OLD and NEW in an UPDATE event',
    de: 'Dritter Trigger: OLD und NEW beim UPDATE-Ereignis',
  },
  hint: {
    fa: 'با `CREATE TRIGGER ... AFTER UPDATE OF status ON orders` شروع کنید — `OF status` یعنی فقط وقتی ستون status واقعاً عوض شد شلیک شو. بدنه‌اش هم `OLD.status` (مقدار قبلی) هم `NEW.status` (مقدار جدید) را می‌بیند. بعد status سفارش id=1 را به `\'shipped\'` تغییر دهید و `audit_log` را بخوانید.',
    en: 'Start with `CREATE TRIGGER ... AFTER UPDATE OF status ON orders` — `OF status` means it fires only when the status column actually changes. The body sees both `OLD.status` (previous value) and `NEW.status` (new value). Then change order id=1 to `\'shipped\'` and read `audit_log`.',
    de: 'Beginnen Sie mit `CREATE TRIGGER ... AFTER UPDATE OF status ON orders` — `OF status` bedeutet, er feuert nur, wenn die Spalte status sich tatsächlich ändert. Der Körper sieht sowohl `OLD.status` (alter Wert) als auch `NEW.status` (neuer Wert). Ändern Sie dann Bestellung id=1 auf `\'shipped\'` und lesen Sie `audit_log`.',
  },
  schema: triggerSchema,
  seed: triggerSeed,
  solution: `CREATE TRIGGER status_change_audit AFTER UPDATE OF status ON orders
BEGIN
  INSERT INTO audit_log (action, entity, detail)
  VALUES ('status_change', 'orders', 'order #' || OLD.id || ': ' || OLD.status || ' -> ' || NEW.status);
END;
UPDATE orders SET status = 'shipped' WHERE id = 1;
SELECT id, action, entity, detail FROM audit_log ORDER BY id;`,
  golfPar: 3,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['id', 'action', 'entity', 'detail'],
    rows: [[1, 'status_change', 'orders', 'order #1: paid -> shipped']],
    orderMatters: true,
    requires: ['create', 'update'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## در UPDATE دو ردیف می‌بینی: قبل و بعد',
          'در `INSERT` فقط `NEW` وجود داشت (ردیفی که تازه ساخته شد). اما در `UPDATE` رویداد **دو ردیف** دارد: `OLD` یعنی ردیف همان‌طور که **قبل** از تغییر بود، و `NEW` یعنی همان ردیف **بعد** از تغییر. به همین دلیل می‌توانی در دفتر وقایع بنویسی «از paid به shipped» — هر دو طرف تغییر را داری.',
          'و یک بهینه‌سازی مهم: `AFTER UPDATE OF status` یعنی trigger فقط وقتی شلیک شود که ستون **status** واقعاً تغییر کرده باشد — اگر کوئری دیگری ستون‌های دیگری را عوض کند، لاگ پر نمی‌شود.',
        ],
        en: [
          '## An UPDATE gives you two rows: before and after',
          'In an `INSERT` there was only `NEW` (the freshly built row). But an `UPDATE` event carries **two rows**: `OLD` — the row as it **was before** the change — and `NEW` — the same row **after** the change. That is why you can log "from paid to shipped": you hold both sides of the change.',
          'And one important refinement: `AFTER UPDATE OF status` means the trigger fires only when the **status** column actually changed — another query touching other columns will not spam your log.',
        ],
        de: [
          '## Bei einem UPDATE bekommst du zwei Zeilen: vorher und nachher',
          'Bei einem `INSERT` gab es nur `NEW` (die frisch gebaute Zeile). Aber ein `UPDATE`-Ereignis trägt **zwei Zeilen**: `OLD` — die Zeile, wie sie **vor** der Änderung war — und `NEW` — dieselbe Zeile **nach** der Änderung. Deshalb kannst du im Audit-Log „von paid nach shipped" schreiben: du hältst beide Seiten der Änderung.',
          'Und eine wichtige Verfeinerung: `AFTER UPDATE OF status` bedeutet, der Trigger feuert nur, wenn die Spalte **status** sich tatsächlich geändert hat — eine andere Abfrage, die andere Spalten anfasst, spammt dein Log nicht.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'یک trigger به نام `status_change_audit` بسازید که **بعد از تغییر ستون status** روی `orders`، یک ردیف در `audit_log` با `action = \'status_change\'`، `entity = \'orders\'` و `detail = \'order #<id>: <status_قدیمی> -> <status_جدید>\'` درج کند (بدنه از `OLD.status` و `NEW.status` ساخته شود). سپس status سفارش id=1 را با یک `UPDATE` به `\'shipped\'` تغییر دهید و در پایان `SELECT id, action, entity, detail FROM audit_log ORDER BY id` را اجرا کنید.',
        ],
        en: [
          '## Challenge Objective',
          'Create a trigger named `status_change_audit` that, **after the status column changes** on `orders`, appends one row to `audit_log` with `action = \'status_change\'`, `entity = \'orders\'` and `detail = \'order #<id>: <old_status> -> <new_status>\'` (body built from `OLD.status` and `NEW.status`). Then change order id=1 to `\'shipped\'` with an `UPDATE` and finish by running `SELECT id, action, entity, detail FROM audit_log ORDER BY id`.',
        ],
        de: [
          '## Ziel der Übung',
          'Erstellen Sie einen Trigger namens `status_change_audit`, der **nachdem sich die Spalte status** auf `orders` geändert hat, eine Zeile in `audit_log` mit `action = \'status_change\'`, `entity = \'orders\'` und `detail = \'order #<id>: <alter_status> -> <neuer_status>\'` anhängt (Körper aus `OLD.status` und `NEW.status`). Ändern Sie dann Bestellung id=1 per `UPDATE` auf `\'shipped\'` und beenden Sie mit `SELECT id, action, entity, detail FROM audit_log ORDER BY id`.',
        ],
      },
    },
  ],
};

/**
 * T4 (R5 content roadmap) — AFTER DELETE + WHEN: the WHEN clause is a
 * per-row guard evaluated before the body runs; DELETE sees only OLD.
 */
export const trigWhenClause: Level = {
  id: 'trig-when-clause',
  name: {
    fa: 'Trigger چهارم: شرط WHEN و رویداد DELETE',
    en: 'Fourth trigger: the WHEN guard and a DELETE event',
    de: 'Vierter Trigger: die WHEN-Bedingung und ein DELETE-Ereignis',
  },
  hint: {
    fa: '(trigger را با `AFTER DELETE ON orders WHEN OLD.quantity >= 2` بسازید — WHEN یک گارد است: فقط ردیف‌هایی که شرطشان برقرار باشد بدنه اجرا می‌شود. در DELETE خبری از NEW نیست، فقط `OLD`. بعد سفارش id=2 (qty=3) و id=3 (qty=1) را حذف کنید؛ فقط اولی باید لاگ شود.',
    en: '(Build the trigger with `AFTER DELETE ON orders WHEN OLD.quantity >= 2` — WHEN is a guard: the body runs only for rows whose condition holds. In a DELETE there is no NEW, only `OLD`. Then delete order id=2 (qty=3) and id=3 (qty=1); only the first must be logged.',
    de: '(Erstellen Sie den Trigger mit `AFTER DELETE ON orders WHEN OLD.quantity >= 2` — WHEN ist ein Guard: Der Körper läuft nur für Zeilen, deren Bedingung stimmt. Bei DELETE gibt es kein NEW, nur `OLD`. Löschen Sie dann Bestellung id=2 (qty=3) und id=3 (qty=1); nur die erste muss geloggt werden.',
  },
  schema: triggerSchema,
  seed: `
INSERT INTO products (id, name, price) VALUES
  (1, 'Keyboard', 89.5),
  (2, 'Mouse', 24.0);

INSERT INTO orders (id, product_id, quantity, status) VALUES
  (1, 1, 1, 'paid'),
  (2, 2, 3, 'pending'),
  (3, 1, 1, 'paid');
`,
  solution: `CREATE TRIGGER bulk_cancel_audit AFTER DELETE ON orders
WHEN OLD.quantity >= 2
BEGIN
  INSERT INTO audit_log (action, entity, detail)
  VALUES ('cancel', 'orders', 'bulk order #' || OLD.id || ' qty=' || OLD.quantity);
END;
DELETE FROM orders WHERE id = 2;
DELETE FROM orders WHERE id = 3;
SELECT id, action, entity, detail FROM audit_log ORDER BY id;`,
  golfPar: 3,
  difficulty: 5,
  goal: {
    type: 'result',
    columns: ['id', 'action', 'entity', 'detail'],
    rows: [[1, 'cancel', 'orders', 'bulk order #2 qty=3']],
    orderMatters: true,
    requires: ['create', 'delete'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## WHEN: گاردِ ردیف‌به‌ردیف',
          'گاهی نمی‌خواهی هر رویدادی لاگ شود — فقط رویدادهایی که **شرط** خاصی دارند. `WHEN` بعد از تعریف رویداد و قبل از `BEGIN` می‌نشیند و قبل از اجرای بدنه، برای هر ردیف سنجیده می‌شود:',
          '```sql',
          'CREATE TRIGGER bulk_cancel_audit AFTER DELETE ON orders',
          'WHEN OLD.quantity >= 2',
          'BEGIN',
          '  ...',
          'END;',
          '```',
          'ردیفی که شرطش برقرار نباشد، اصلاً وارد بدنه نمی‌شود — انگار trigger آن ردیف را ندیده. در `DELETE` هم مثل UPDATE فقط `OLD` در دسترس است (ردیفی که دارد حذف می‌شود) و خبری از `NEW` نیست.',
          '> 💡 تفاوت WHEN با شرط داخل بدنه: WHEN **جلوگیری از اجرا** می‌کند (بدنه اصلاً اجرا نمی‌شود)؛ شرط داخل بدنه فقط روی داده‌ی داخل بدنه اثر دارد. برای فیلتر کردن رویدادها، WHEN ابزار درست است.',
        ],
        en: [
          '## WHEN: a per-row guard',
          'Sometimes you do not want every event logged — only events matching a **condition**. `WHEN` sits after the event definition and before `BEGIN`, and is evaluated per row before the body runs:',
          '```sql',
          'CREATE TRIGGER bulk_cancel_audit AFTER DELETE ON orders',
          'WHEN OLD.quantity >= 2',
          'BEGIN',
          '  ...',
          'END;',
          '```',
          'A row whose condition fails never enters the body — as if the trigger had not seen it. In a `DELETE`, like in an UPDATE, only `OLD` is available (the row about to vanish); there is no `NEW`.',
          '> 💡 WHEN vs a condition inside the body: WHEN **prevents execution** (the body never runs); a condition inside the body only affects data within the body. To filter events, WHEN is the right tool.',
        ],
        de: [
          '## WHEN: ein Guard pro Zeile',
          'Manchmal will man nicht jedes Ereignis geloggt haben — nur Ereignisse, die eine **Bedingung** erfüllen. `WHEN` steht nach der Ereignisdefinition und vor `BEGIN` und wird pro Zeile ausgewertet, bevor der Körper läuft:',
          '```sql',
          'CREATE TRIGGER bulk_cancel_audit AFTER DELETE ON orders',
          'WHEN OLD.quantity >= 2',
          'BEGIN',
          '  ...',
          'END;',
          '```',
          'Eine Zeile, deren Bedingung nicht stimmt, betritt den Körper nie — als hätte der Trigger sie nicht gesehen. Bei einem `DELETE` ist, wie beim UPDATE, nur `OLD` verfügbar (die Zeile, die verschwindet); `NEW` gibt es nicht.',
          '> 💡 WHEN vs. Bedingung im Körper: WHEN **verhindert die Ausführung** (der Körper läuft nie); eine Bedingung im Körper wirkt nur auf Daten im Körper. Zum Filtern von Ereignissen ist WHEN das richtige Werkzeug.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## مأموریت این مرحله',
          'یک trigger به نام `bulk_cancel_audit` بسازید که بعد از هر `DELETE` روی `orders` **فقط برای سفارش‌های عمده** (`OLD.quantity >= 2`، با `WHEN`) یک ردیف در `audit_log` با `action = \'cancel\'`، `entity = \'orders\'` و `detail = \'bulk order #<id> qty=<quantity>\'` درج کند. سپس سفارش id=2 (quantity=3) و سفارش id=3 (quantity=1) را حذف کنید و در پایان `SELECT id, action, entity, detail FROM audit_log ORDER BY id` را اجرا کنید — فقط سفارش عمده باید لاگ شده باشد.',
        ],
        en: [
          '## Challenge Objective',
          'Create a trigger named `bulk_cancel_audit` that after every `DELETE` on `orders`, **only for bulk orders** (`OLD.quantity >= 2`, via `WHEN`), appends one row to `audit_log` with `action = \'cancel\'`, `entity = \'orders\'` and `detail = \'bulk order #<id> qty=<quantity>\'`. Then delete order id=2 (quantity=3) and order id=3 (quantity=1), and finish by running `SELECT id, action, entity, detail FROM audit_log ORDER BY id` — only the bulk order must be logged.',
        ],
        de: [
          '## Ziel der Übung',
          'Erstellen Sie einen Trigger namens `bulk_cancel_audit`, der nach jedem `DELETE` auf `orders` **nur für Großbestellungen** (`OLD.quantity >= 2`, per `WHEN`) eine Zeile in `audit_log` mit `action = \'cancel\'`, `entity = \'orders\'` und `detail = \'bulk order #<id> qty=<quantity>\'` anhängt. Löschen Sie dann Bestellung id=2 (quantity=3) und Bestellung id=3 (quantity=1) und beenden Sie mit `SELECT id, action, entity, detail FROM audit_log ORDER BY id` — nur die Großbestellung muss geloggt sein.',
        ],
      },
    },
  ],
};

export const triggerLevels: Level[] = [trigAudit, trigStock, trigStatusAudit, trigWhenClause];
