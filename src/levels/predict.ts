/**
 * Predict-the-result sequence — the query is given (via `initialSql`), the
 * learner's job is to predict how many rows it returns *before* running it,
 * writing `-- predict: <N>` above the query. This trains the habit that
 * separates people who run SQL from people who *think* in SQL: forming a
 * mental model of the pipeline, then checking it against reality.
 */

import { shopSchema, shopSeed } from './shopSchema';
import type { Level } from './types';

/**
 * P1 — LEFT JOIN row count: every customer preserved, orders multiplied.
 */
export const predictLeftJoinRows: Level = {
  id: 'predict-leftjoin-rows',
  name: {
    fa: 'پیش‌بینی: چند ردیف برمی‌گردد؟ (LEFT JOIN)',
    en: 'Predict: how many rows? (LEFT JOIN)',
    de: 'Vorhersage: wie viele Zeilen? (LEFT JOIN)',
  },
  hint: {
    fa: 'هر مشتری به‌ازای **هر** سفارشش یک ردیف می‌گیرد؛ مشتریِ بدون سفارش یک ردیف با NULL. قبل از اجرا بشمار.',
    en: 'Each customer contributes one row **per** order; an order-less customer contributes one NULL row. Count before you run.',
    de: 'Jeder Kunde liefert eine Zeile **pro** Bestellung; ein Kunde ohne Bestellung eine NULL-Zeile. Zähle vor dem Ausführen.',
  },
  schema: shopSchema,
  seed: shopSeed,
  initialSql: `SELECT customers.name, orders.id
FROM customers
LEFT JOIN orders ON orders.customer_id = customers.id;`,
  solution: `-- predict: 10
SELECT customers.name, orders.id
FROM customers
LEFT JOIN orders ON orders.customer_id = customers.id;`,
  golfPar: 1,
  difficulty: 4,
  goal: { type: 'predict', rows: 10 },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## قانون این مرحله',
          'کوئری از قبل نوشته شده و شما فقط باید **قبل از اجرا** حدس بزنید چند ردیف برمی‌گرداند.',
          '۱. تعداد ردیف را در ذهنتان (یا روی کاغذ) بشمارید: هر مشتری چند سفارش دارد؟',
          '۲. بالای کوئری کامنت بنویسید: `-- predict: <تعداد>`',
          '۳. Run را بزنید. اگر حدستان درست بود، مرحله را پاس می‌کنید؛ اگر نه، عدد واقعی را می‌بینید و دوباره تلاش می‌کنید.',
          '> 💡 این همان عادتی است که برنامه‌نویس حرفه‌ای SQL را از مبتدی جدا می‌کند: اول مدل ذهنی از خط‌لوله، بعد اجرا.',
        ],
        en: [
          '## The rules of this level',
          'The query is already written; you only have to guess — **before running** — how many rows it returns.',
          '1. Count the rows mentally (or on paper): how many orders does each customer have?',
          '2. Write the guess above the query as a comment: `-- predict: <N>`',
          '3. Hit Run. A correct prediction clears the level; a wrong one shows you the real count so you can retry.',
          '> 💡 This is the habit that separates professional SQL thinkers from beginners: build the mental pipeline model first, execute second.',
        ],
        de: [
          '## Die Regeln dieses Levels',
          'Die Abfrage ist bereits geschrieben; du musst nur **vor dem Ausführen** raten, wie viele Zeilen sie liefert.',
          '1. Zähle die Zeilen im Kopf (oder auf Papier): wie viele Bestellungen hat jeder Kunde?',
          '2. Schreibe die Schätzung als Kommentar über die Abfrage: `-- predict: <N>`',
          '3. Drücke Run. Eine richtige Vorhersage beendet das Level; eine falsche zeigt die echte Zahl für einen neuen Versuch.',
          '> 💡 Diese Gewohnheit unterscheidet professionelle SQL-Denker von Anfängern: erst das mentale Pipeline-Modell, dann ausführen.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'حدس بزن این LEFT JOIN چند ردیف برمی‌گرداند، کامنت `-- predict:` را بنویس و اجرا کن تا حدست سنجیده شود.'],
        en: ['## Challenge Objective', 'Guess how many rows this LEFT JOIN returns, write the `-- predict:` comment, and run it to check your prediction.'],
        de: ['## Ziel der Übung', 'Schätze, wie viele Zeilen dieser LEFT JOIN liefert, schreibe den `-- predict:`-Kommentar und führe aus, um deine Vorhersage zu prüfen.'],
      },
    },
  ],
};

/**
 * P2 — GROUP BY collapses rows: the result is one row per group, not per row.
 */
export const predictGroupRows: Level = {
  id: 'predict-group-rows',
  name: {
    fa: 'پیش‌بینی: چند ردیف برمی‌گردد؟ (GROUP BY)',
    en: 'Predict: how many rows? (GROUP BY)',
    de: 'Vorhersage: wie viele Zeilen? (GROUP BY)',
  },
  hint: {
    fa: 'GROUP BY ردیف‌های ۵ محصول را به ازای **هر دسته** فرو می‌ریزد؛ تعداد خروجی = تعداد دسته‌ها، نه تعداد محصولات.',
    en: 'GROUP BY collapses the 5 product rows into **one row per category**; the output count is the number of categories, not products.',
    de: 'GROUP BY faltet die 5 Produktzeilen auf **eine Zeile pro Kategorie**; die Ausgabeanzahl ist die Anzahl der Kategorien, nicht der Produkte.',
  },
  schema: shopSchema,
  seed: shopSeed,
  initialSql: `SELECT category, COUNT(*) AS n
FROM products
GROUP BY category;`,
  solution: `-- predict: 2
SELECT category, COUNT(*) AS n
FROM products
GROUP BY category;`,
  golfPar: 1,
  difficulty: 3,
  goal: { type: 'predict', rows: 2 },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## تفکر قبل از اجرا',
          'این کوئری ۵ ردیف دارد (۵ محصول) ولی خروجی‌اش **۵ ردیف نیست**. GROUP BY مثل سطل‌های برچسب‌دار است: هر دستهٔ یکتا یک سطل و یک ردیف خروجی می‌سازد.',
          'از جدول `products` روی پنل چپ، دسته‌های یکتا را بشمارید — همان‌قدر ردیف انتظار داشته باشید.',
        ],
        en: [
          '## Think before you run',
          'This query has 5 source rows (5 products) but its output is **not 5 rows**. GROUP BY works like labelled bins: one bin — and one output row — per distinct category.',
          'Look at the `products` table in the schema rail on the left and count the distinct categories — predict exactly that many rows.',
        ],
        de: [
          '## Denken vor dem Ausführen',
          'Diese Abfrage hat 5 Ausgangszeilen (5 Produkte), aber ihre Ausgabe sind **nicht 5 Zeilen**. GROUP BY funktioniert wie beschriftete Boxen: eine Box — und eine Ausgabenzeile — für verschiedene Kategorien.',
          'Zähle in der `products`-Tabelle im Schema-Rail links die verschiedenen Kategorien — genau so viele Zeilen liegt.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'تعداد دسته‌های یکتا را بشمار، `-- predict:` را بنویس و اجرا کن.'],
        en: ['## Challenge Objective', 'Count the distinct categories, write `-- predict:`, and run it.'],
        de: ['## Ziel der Übung', 'Zähle die verschiedenen Kategorien, schreibe `-- predict:` und führe aus.'],
      },
    },
  ],
};

/**
 * P3 — filtered INNER JOIN: only matching rows survive, so the count is the
 * number of joins, not the size of either table.
 */
export const predictJoinFilterRows: Level = {
  id: 'predict-join-filter-rows',
  name: {
    fa: 'پیش‌بینی: چند ردیف برمی‌گردد؟ (JOIN + WHERE)',
    en: 'Predict: how many rows? (JOIN + WHERE)',
    de: 'Vorhersage: wie viele Zeilen? (JOIN + WHERE)',
  },
  hint: {
    fa: 'فقط سفارش‌هایی می‌مانند که کالایشان Hardware باشد؛ اول آن سفارش‌ها را در جدول `orders` بشمارید.',
    en: 'Only orders whose product is Hardware survive; count those orders in the `orders` table first.',
    de: 'Nur Bestellungen mit Hardware-Produkt überleben; zähle diese Bestellungen zuerst in der `orders`-Tabelle.',
  },
  schema: shopSchema,
  seed: shopSeed,
  initialSql: `SELECT orders.id, products.name
FROM orders
JOIN products ON products.id = orders.product_id
WHERE products.category = 'Hardware';`,
  solution: `-- predict: 6
SELECT orders.id, products.name
FROM orders
JOIN products ON products.id = orders.product_id
WHERE products.category = 'Hardware';`,
  golfPar: 1,
  difficulty: 4,
  goal: { type: 'predict', rows: 6 },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## تفکر قبل از اجرا',
          'نه ۱۰ ردیف (کل سفارش‌ها) و نه ۳ ردیف (تعداد کالای Hardware) — پاسخ، **تعداد سفارش‌هایی** است که کالایشان Hardware است.',
          'از پنل schema، `product_id` سفارش‌ها را با کالاهای Hardware (Keyboard، Mouse، Monitor) تطبیق دهید و ردیف‌های جفت‌شده را بشمارید.',
        ],
        en: [
          '## Think before you run',
          'Not 10 rows (all orders) and not 3 rows (Hardware products) — the answer is the **number of orders** whose product is Hardware.',
          'Using the schema rail, match each order\u2019s `product_id` against the Hardware products (Keyboard, Mouse, Monitor) and count the paired rows.',
        ],
        de: [
          '## Denken vor dem Ausführen',
          'Weder 10 Zeilen (alle Bestellungen) noch 3 Zeilen (Hardware-Produkte) — die Antwort ist die **Anzahl der Bestellungen**, deren Produkt Hardware ist.',
          'Gleiche im Schema-Rail jede Bestellung\u2019s `product_id` mit den Hardware-Produkten (Keyboard, Mouse, Monitor) ab und zähle die gepaarten Zeilen.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'تعداد سفارش‌های Hardware را بشمار، `-- predict:` را بنویس و اجرا کن.'],
        en: ['## Challenge Objective', 'Count the Hardware orders, write `-- predict:`, and run it.'],
        de: ['## Ziel der Übung', 'Zähle die Hardware-Bestellungen, schreibe `-- predict:` und führe aus.'],
      },
    },
  ],
};

export const predictLevels: Level[] = [
  predictLeftJoinRows,
  predictGroupRows,
  predictJoinFilterRows,
];