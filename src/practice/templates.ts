/**
 * Practice challenge templates (roadmap R10b).
 *
 * A template = a trilingual mission + one reference solution. The engine
 * runs the reference solution against the seed-generated shop and builds
 * the goal from its actual result — no hand-written answers. `practice.test.ts`
 * replays every template over many seeds and fails CI if any reference
 * solution misses its computed goal.
 */
import type { Localized } from '../levels/types';
import type { DatasetId } from './datasets';

/**
 * Skill cluster a template exercises — drives the grouped practice UI and
 * lets the library be reasoned about (and balanced) across the curriculum.
 */
export type SkillCluster =
  | 'aggregation'
  | 'joins'
  | 'window'
  | 'ctes'
  | 'conditional'
  | 'strings'
  | 'dates'
  | 'subqueries'
  | 'setops';

export interface PracticeTemplate {
  /** Stable id (part of the challenge identity: seed + template). */
  id: string;
  /** Which generated dataset the challenge is played on. */
  dataset: DatasetId;
  /** Skill cluster for UI grouping. */
  skill: SkillCluster;
  /** Difficulty 1-5 (matches the level dots convention). */
  difficulty: 1 | 2 | 3 | 4 | 5;
  /** Short title for lists and the toolbar (trilingual). */
  title: Localized;
  /** The mission shown to the learner (trilingual). */
  prompt: Localized;
  /** Reference solution — engine-verified by the test suite. */
  referenceSolution: string;
  /** Statement-count target for the practice "golf" counter. */
  golfPar: number;
}

export const practiceTemplates: PracticeTemplate[] = [
  {
    id: 'top-product',
    dataset: 'shop',
    skill: 'aggregation',
    difficulty: 2,
    title: { fa: 'پرتکرارترین محصول', en: 'Top product', de: 'Topprodukt' },
    prompt: {
      fa: 'کدام محصول بیشترین مجموع تعداد را در سفارش‌ها دارد؟ (`product_id` و مجموع را با نام ستون `total_qty` برگردانید؛ در تساوی، کوچک‌ترین `product_id`.)',
      en: 'Which product has the highest total quantity across all orders? Return its `product_id` and the total in a column named `total_qty`; on ties, the smallest `product_id`.',
      de: 'Welches Produkt hat die höchste Gesamtmenge über alle Bestellungen? Gib seine `product_id` und die Summe in einer Spalte namens `total_qty` zurück; bei Gleichstand die kleinste `product_id`.',
    },
    referenceSolution: `SELECT product_id, SUM(quantity) AS total_qty
FROM orders
GROUP BY product_id
ORDER BY total_qty DESC, product_id
LIMIT 1;`,
    golfPar: 1,
  },
  {
    id: 'orders-per-customer',
    dataset: 'shop',
    skill: 'aggregation',
    difficulty: 2,
    title: { fa: 'سفارش‌های هر مشتری', en: 'Orders per customer', de: 'Bestellungen pro Kunde' },
    prompt: {
      fa: 'تعداد سفارش‌های هر مشتری را برگردانید (`customer_id` و شمارش با نام ستون `orders_n`)، به‌ترتیب مشتری.',
      en: 'Return the number of orders per customer (`customer_id` and the count in a column named `orders_n`), ordered by customer.',
      de: 'Gib die Anzahl der Bestellungen pro Kunde zurück (`customer_id` und die Zählung in einer Spalte namens `orders_n`), sortiert nach Kunde.',
    },
    referenceSolution: `SELECT customer_id, COUNT(*) AS orders_n
FROM orders
GROUP BY customer_id
ORDER BY customer_id;`,
    golfPar: 1,
  },
  {
    id: 'never-ordered',
    dataset: 'shop',
    skill: 'joins',
    difficulty: 3,
    title: { fa: 'مشتریان بی‌سفارش', en: 'Customers without orders', de: 'Kunden ohne Bestellung' },
    prompt: {
      fa: 'مشتریانی که **هرگز** سفارش نداده‌اند را پیدا کنید (فقط `name`، به‌ترتیب id) — از اتصال بیرونی و ردیف‌های تهی استفاده کنید.',
      en: 'Find the customers who have **never** placed an order (only `name`, ordered by id) — use an outer join and NULL rows.',
      de: 'Finde die Kunden, die **nie** eine Bestellung aufgegeben haben (nur `name`, sortiert nach id) — nutze einen äußeren Join und NULL-Zeilen.',
    },
    referenceSolution: `SELECT customers.name
FROM customers
LEFT JOIN orders ON orders.customer_id = customers.id
WHERE orders.id IS NULL
ORDER BY customers.id;`,
    golfPar: 1,
  },
  {
    id: 'monthly-revenue',
    dataset: 'shop',
    skill: 'dates',
    difficulty: 3,
    title: { fa: 'درآمد ماهانه', en: 'Monthly revenue', de: 'Monatsumsatz' },
    prompt: {
      fa: 'درآمد ماهانه را حساب کنید: مجموع `quantity × price` به‌تفکیک ماه (`strftime(\'%Y-%m\')`) با ستون‌های `month` و `revenue` (با `ROUND(..., 2)`)، به‌ترتیب ماه.',
      en: 'Compute monthly revenue: total `quantity × price` per month (`strftime(\'%Y-%m\')`) in columns `month` and `revenue` (with `ROUND(..., 2)`), ordered by month.',
      de: 'Berechne den Monatsumsatz: Summe aus `quantity × price` pro Monat (`strftime(\'%Y-%m\')`) in den Spalten `month` und `revenue` (mit `ROUND(..., 2)`), sortiert nach Monat.',
    },
    referenceSolution: `SELECT strftime('%Y-%m', orders.order_date) AS month,
       ROUND(SUM(orders.quantity * products.price), 2) AS revenue
FROM orders
JOIN products ON products.id = orders.product_id
GROUP BY month
ORDER BY month;`,
    golfPar: 1,
  },
  {
    id: 'top-customer',
    dataset: 'shop',
    skill: 'aggregation',
    difficulty: 2,
    title: { fa: 'پرفروش‌ترین مشتری', en: 'Top customer', de: 'Topkunde' },
    prompt: {
      fa: 'پرفروش‌ترین مشتری از نظر **تعداد سفارش** کدام است؟ (`customer_id` و شمارش با نام ستون `orders_n`؛ در تساوی، کوچک‌ترین `customer_id`.)',
      en: 'Which customer placed the most **orders**? Return `customer_id` and the count in a column named `orders_n`; on ties, the smallest `customer_id`.',
      de: 'Welcher Kunde hat die meisten **Bestellungen** aufgegeben? Gib `customer_id` und die Zählung in einer Spalte namens `orders_n` zurück; bei Gleichstand die kleinste `customer_id`.',
    },
    referenceSolution: `SELECT customer_id, COUNT(*) AS orders_n
FROM orders
GROUP BY customer_id
ORDER BY orders_n DESC, customer_id
LIMIT 1;`,
    golfPar: 1,
  },
  {
    id: 'avg-price-by-category',
    dataset: 'shop',
    skill: 'aggregation',
    difficulty: 2,
    title: { fa: 'میانگین قیمت دسته‌ها', en: 'Average price by category', de: 'Durchschnittspreis pro Kategorie' },
    prompt: {
      fa: 'میانگین قیمت هر دسته‌بندی را برگردانید (`category` و میانگین با نام ستون `avg_price`، با `ROUND(..., 2)`)، به‌ترتیب الفبای دسته.',
      en: 'Return the average price per category (`category` and the average in a column named `avg_price`, with `ROUND(..., 2)`), ordered alphabetically by category.',
      de: 'Gib den Durchschnittspreis pro Kategorie zurück (`category` und der Durchschnitt in einer Spalte namens `avg_price`, mit `ROUND(..., 2)`), alphabetisch nach Kategorie sortiert.',
    },
    referenceSolution: `SELECT category, ROUND(AVG(price), 2) AS avg_price
FROM products
GROUP BY category
ORDER BY category;`,
    golfPar: 1,
  },
  {
    id: 'top-customer-revenue',
    dataset: 'shop',
    skill: 'aggregation',
    difficulty: 3,
    title: { fa: 'پرهزینه‌ترین مشتری', en: 'Top spender', de: 'Umsatzstärkster Kunde' },
    prompt: {
      fa: 'کدام مشتری بیشترین مجموع **هزینه** را داشته؟ (`customer_id` و مجموع `quantity × price` با نام ستون `total_spend` و `ROUND(..., 2)`؛ در تساوی، کوچک‌ترین `customer_id`.)',
      en: 'Which customer spent the most in total? Return `customer_id` and the sum of `quantity × price` in a column named `total_spend` (with `ROUND(..., 2)`); on ties, the smallest `customer_id`.',
      de: 'Welcher Kunde hat insgesamt am meisten ausgegeben? Gib `customer_id` und die Summe aus `quantity × price` in einer Spalte namens `total_spend` (mit `ROUND(..., 2)`) zurück; bei Gleichstand die kleinste `customer_id`.',
    },
    referenceSolution: `SELECT customer_id, ROUND(SUM(orders.quantity * products.price), 2) AS total_spend
FROM orders
JOIN products ON products.id = orders.product_id
GROUP BY customer_id
ORDER BY total_spend DESC, customer_id
LIMIT 1;`,
    golfPar: 1,
  },
  {
    id: 'avg-order-value',
    dataset: 'shop',
    skill: 'aggregation',
    difficulty: 2,
    title: { fa: 'میانگین ارزش سفارش', en: 'Average order value', de: 'Durchschnittlicher Bestellwert' },
    prompt: {
      fa: 'میانگین ارزش هر سفارش را حساب کنید: میانگین `quantity × price` با نام ستون `avg_value` و `ROUND(..., 2)` — یک ردیف، یک ستون.',
      en: 'Compute the average value per order: the average of `quantity × price` in a column named `avg_value` (with `ROUND(..., 2)`) — one row, one column.',
      de: 'Berechne den durchschnittlichen Wert pro Bestellung: der Durchschnitt aus `quantity × price` in einer Spalte namens `avg_value` (mit `ROUND(..., 2)`) — eine Zeile, eine Spalte.',
    },
    referenceSolution: `SELECT ROUND(AVG(orders.quantity * products.price), 2) AS avg_value
FROM orders
JOIN products ON products.id = orders.product_id;`,
    golfPar: 1,
  },
  {
    id: 'top-category-revenue',
    dataset: 'shop',
    skill: 'aggregation',
    difficulty: 3,
    title: { fa: 'پرفروش‌ترین دسته', en: 'Top category by revenue', de: 'Umsatzstärkste Kategorie' },
    prompt: {
      fa: 'کدام دسته‌بندی کالا بیشترین مجموع **درآمد** را دارد؟ (`category` و مجموع `quantity × price` با نام ستون `revenue` و `ROUND(..., 2)`؛ در تساوی، نام الفبایی کوچک‌تر.)',
      en: 'Which product category earned the most in total? Return `category` and the sum of `quantity × price` in a column named `revenue` (with `ROUND(..., 2)`); on ties, the alphabetically smaller name.',
      de: 'Welche Produktkategorie hat den höchsten Gesamtumsatz? Gib `category` und die Summe aus `quantity × price` in einer Spalte namens `revenue` (mit `ROUND(..., 2)`) zurück; bei Gleichstand den alphabetisch kleineren Namen.',
    },
    referenceSolution: `SELECT products.category, ROUND(SUM(orders.quantity * products.price), 2) AS revenue
FROM orders
JOIN products ON products.id = orders.product_id
GROUP BY products.category
ORDER BY revenue DESC, products.category
LIMIT 1;`,
    golfPar: 1,
  },
  {
    id: 'orders-by-city',
    dataset: 'shop',
    skill: 'joins',
    difficulty: 3,
    title: { fa: 'شهر پرفروش', en: 'Busiest city', de: 'Bestellungen pro Stadt' },
    prompt: {
      fa: 'کدام شهر بیشترین تعداد سفارش را داشته؟ (`city` و شمارش با نام ستون `orders_n`؛ در تساوی، نام الفبایی کوچک‌تر.)',
      en: 'Which city has the most orders? Return `city` and the count in a column named `orders_n`; on ties, the alphabetically smaller name.',
      de: 'Welche Stadt hat die meisten Bestellungen? Gib `city` und die Zählung in einer Spalte namens `orders_n` zurück; bei Gleichstand den alphabetisch kleineren Namen.',
    },
    referenceSolution: `SELECT customers.city, COUNT(*) AS orders_n
FROM orders
JOIN customers ON customers.id = orders.customer_id
GROUP BY customers.city
ORDER BY orders_n DESC, customers.city
LIMIT 1;`,
    golfPar: 1,
  },
  {
    id: 'runner-up-product',
    dataset: 'shop',
    skill: 'aggregation',
    difficulty: 3,
    title: { fa: 'نایب قهرمان', en: 'Runner-up product', de: 'Zweitplatziertes Produkt' },
    prompt: {
      fa: 'دومین محصول از نظر مجموع **تعداد** سفارش‌ها کدام است؟ (`product_id` و مجموع با نام ستون `total_qty`؛ در تساوی، کوچک‌ترین `product_id`. ردیف دومِ فهرست مرتب‌شده را با OFFSET بسازید.)',
      en: 'Which product ranks **second** by total quantity ordered? Return `product_id` and the sum in a column named `total_qty`; on ties, the smallest `product_id`. Build the second row of the sorted list with OFFSET.',
      de: 'Welches Produkt liegt bei der Gesamtmenge **auf Platz 2**? Gib `product_id` und die Summe in einer Spalte namens `total_qty` zurück; bei Gleichstand die kleinste `product_id`. Erzeuge die zweite Zeile der sortierten Liste mit OFFSET.',
    },
    referenceSolution: `SELECT product_id, SUM(quantity) AS total_qty
FROM orders
GROUP BY product_id
ORDER BY total_qty DESC, product_id
LIMIT 1 OFFSET 1;`,
    golfPar: 1,
  },

  // ——— window functions on the shop ———
  {
    id: 'rank-products-qty',
    dataset: 'shop',
    skill: 'window',
    difficulty: 3,
    title: { fa: 'رتبه‌ی محصولات', en: 'Product ranking', de: 'Produktranking' },
    prompt: {
      fa: 'به هر محصول رتبه‌اش را بر اساس مجموع تعداد سفارش‌ها بده: `product_id`، `total_qty` و رتبه با نام ستون `rnk` (با `RANK()`).',
      en: 'Give each product its rank by total quantity ordered: return `product_id`, `total_qty` and the rank in a column named `rnk` (use `RANK()`).',
      de: 'Gib jedem Produkt seinen Rang nach Gesamtmenge: `product_id`, `total_qty` und der Rang in einer Spalte `rnk` (nutze `RANK()`).',
    },
    referenceSolution: `SELECT product_id,
       SUM(quantity) AS total_qty,
       RANK() OVER (ORDER BY SUM(quantity) DESC) AS rnk
FROM orders
GROUP BY product_id;`,
    golfPar: 1,
  },
  {
    id: 'running-revenue',
    dataset: 'shop',
    skill: 'window',
    difficulty: 4,
    title: { fa: 'درآمد تجمعی', en: 'Running revenue', de: 'Laufender Umsatz' },
    prompt: {
      fa: 'برای هر روز: درآمد آن روز (`daily_revenue`) و درآمد تجمعی تا آن روز (`running_total`) — هر دو با `ROUND(..., 2)` و ستون روز به نام `day`، به‌ترتیب روز.',
      en: 'For each day: that day\'s revenue (`daily_revenue`) and the cumulative revenue up to it (`running_total`) — both with `ROUND(..., 2)`, the day in a column named `day`, ordered by day.',
      de: 'Für jeden Tag: der Tagesumsatz (`daily_revenue`) und der kumulative Umsatz bis dahin (`running_total`) — beide mit `ROUND(..., 2)`, der Tag in einer Spalte `day`, sortiert nach Tag.',
    },
    referenceSolution: `SELECT o.order_date AS day,
       ROUND(SUM(o.quantity * p.price), 2) AS daily_revenue,
       ROUND(SUM(SUM(o.quantity * p.price)) OVER (ORDER BY o.order_date), 2) AS running_total
FROM orders o
JOIN products p ON p.id = o.product_id
GROUP BY o.order_date
ORDER BY o.order_date;`,
    golfPar: 1,
  },
  {
    id: 'customer-spend-rank',
    dataset: 'shop',
    skill: 'window',
    difficulty: 3,
    title: { fa: 'رتبه‌ی مشتری‌ها', en: 'Customer spend ranking', de: 'Kunden-Ranking nach Umsatz' },
    prompt: {
      fa: 'رتبه‌ی هر مشتری بر اساس مجموع هزینه: `customer_id`، `total_spend` (با `ROUND(..., 2)`) و رتبه با نام ستون `rnk` (با `RANK()`).',
      en: 'Rank each customer by total spend: `customer_id`, `total_spend` (with `ROUND(..., 2)`) and the rank in a column named `rnk` (use `RANK()`).',
      de: 'Ordne jeden Kunden nach Gesamtumsatz: `customer_id`, `total_spend` (mit `ROUND(..., 2)`) und der Rang in einer Spalte `rnk` (nutze `RANK()`).',
    },
    referenceSolution: `SELECT o.customer_id,
       ROUND(SUM(o.quantity * p.price), 2) AS total_spend,
       RANK() OVER (ORDER BY SUM(o.quantity * p.price) DESC) AS rnk
FROM orders o
JOIN products p ON p.id = o.product_id
GROUP BY o.customer_id;`,
    golfPar: 1,
  },
  {
    id: 'order-gap-days',
    dataset: 'shop',
    skill: 'window',
    difficulty: 4,
    title: { fa: 'فاصله‌ی سفارش‌ها', en: 'Days between orders', de: 'Tage zwischen Bestellungen' },
    prompt: {
      fa: 'برای هر سفارش، چند روز از سفارش قبلی همان مشتری فاصله دارد (`gap_days`)؟ ستون‌های `customer_id`، `order_date` و `gap_days`؛ سفارش اول هر مشتری NULL. با `LAG` و `julianday`.',
      en: 'For each order, how many days passed since that customer\'s previous order (`gap_days`)? Columns `customer_id`, `order_date` and `gap_days`; the first order of each customer is NULL. Use `LAG` and `julianday`.',
      de: 'Wie viele Tage liegen zwischen einer Bestellung und der vorherigen desselben Kunden (`gap_days`)? Spalten `customer_id`, `order_date` und `gap_days`; die erste Bestellung jedes Kunden ist NULL. Nutze `LAG` und `julianday`.',
    },
    referenceSolution: `SELECT customer_id,
       order_date,
       CAST(julianday(order_date)
            - julianday(LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date))
            AS INTEGER) AS gap_days
FROM orders
ORDER BY customer_id, order_date;`,
    golfPar: 1,
  },

  // ——— CTEs on the shop ———
  {
    id: 'cte-top-spenders',
    dataset: 'shop',
    skill: 'ctes',
    difficulty: 3,
    title: { fa: 'سه مشتری برتر (CTE)', en: 'Top 3 spenders (CTE)', de: 'Top 3 Kunden (CTE)' },
    prompt: {
      fa: 'با یک CTE مجموع هزینه‌ی هر مشتری را حساب کن و سه مشتری برتر را برگردان: `customer_id` و `total_spend` (با `ROUND(..., 2)`)؛ در تساوی، کوچک‌ترین `customer_id`.',
      en: 'Use a CTE to compute each customer\'s total spend, then return the top 3 spenders: `customer_id` and `total_spend` (with `ROUND(..., 2)`); on ties, the smallest `customer_id`.',
      de: 'Berechne mit einer CTE die Gesamtsumme pro Kunde und gib die Top 3 zurück: `customer_id` und `total_spend` (mit `ROUND(..., 2)`); bei Gleichstand die kleinste `customer_id`.',
    },
    referenceSolution: `WITH spend AS (
  SELECT o.customer_id, ROUND(SUM(o.quantity * p.price), 2) AS total_spend
  FROM orders o
  JOIN products p ON p.id = o.product_id
  GROUP BY o.customer_id
)
SELECT customer_id, total_spend
FROM spend
ORDER BY total_spend DESC, customer_id
LIMIT 3;`,
    golfPar: 1,
  },
  {
    id: 'cte-category-summary',
    dataset: 'shop',
    skill: 'ctes',
    difficulty: 3,
    title: { fa: 'خلاصه‌ی دسته‌ها (CTE)', en: 'Category summary (CTE)', de: 'Kategorie-Überblick (CTE)' },
    prompt: {
      fa: 'با یک CTE خلاصه‌ی هر دسته را بساز و برگردان: `category`، تعداد کالا (`n_products`) و میانگین قیمت (`avg_price` با `ROUND(..., 2)`)، به‌ترتیب الفبای دسته.',
      en: 'Build a CTE summarizing each category, then return `category`, the product count (`n_products`) and the average price (`avg_price` with `ROUND(..., 2)`), ordered alphabetically by category.',
      de: 'Erstelle mit einer CTE eine Übersicht pro Kategorie und gib `category`, die Produktanzahl (`n_products`) und den Durchschnittspreis (`avg_price` mit `ROUND(..., 2)`) zurück, alphabetisch nach Kategorie.',
    },
    referenceSolution: `WITH cat AS (
  SELECT category, COUNT(*) AS n_products, ROUND(AVG(price), 2) AS avg_price
  FROM products
  GROUP BY category
)
SELECT category, n_products, avg_price
FROM cat
ORDER BY category;`,
    golfPar: 1,
  },

  // ——— conditional logic (CASE) on the shop ———
  {
    id: 'order-size-buckets',
    dataset: 'shop',
    skill: 'conditional',
    difficulty: 2,
    title: { fa: 'دسته‌های تعداد', en: 'Order size buckets', de: 'Mengengruppen' },
    prompt: {
      fa: 'با `CASE` به هر سفارش یک برچسب بده: `quantity` حداکثر ۲ ← `small`، ۳ یا ۴ ← `medium`، ۵ ← `large`. ستون‌های `id`، `quantity` و `size`، به‌ترتیب id.',
      en: 'Label each order with `CASE`: `quantity` up to 2 → `small`, 3 or 4 → `medium`, 5 → `large`. Columns `id`, `quantity` and `size`, ordered by id.',
      de: 'Beschriftet jede Bestellung mit `CASE`: `quantity` bis 2 → `small`, 3 oder 4 → `medium`, 5 → `large`. Spalten `id`, `quantity` und `size`, sortiert nach id.',
    },
    referenceSolution: `SELECT id, quantity,
       CASE WHEN quantity <= 2 THEN 'small'
            WHEN quantity <= 4 THEN 'medium'
            ELSE 'large' END AS size
FROM orders
ORDER BY id;`,
    golfPar: 1,
  },
  {
    id: 'conditional-count',
    dataset: 'shop',
    skill: 'conditional',
    difficulty: 3,
    title: { fa: 'شمارش شرطی', en: 'Conditional count', de: 'Bedingte Zählung' },
    prompt: {
      fa: 'با تجمیع شرطی بشمار: چند سفارش `quantity` بزرگ (۳ یا بیشتر) و چند سفارش کوچک (کمتر از ۳) دارد؟ ستون‌های `big_orders` و `small_orders` — یک ردیف.',
      en: 'Count with conditional aggregation: how many orders have a large `quantity` (3 or more) and how many have a small one (under 3)? Columns `big_orders` and `small_orders` — one row.',
      de: 'Zähle mit bedingter Aggregation: wie viele Bestellungen haben eine große `quantity` (3 oder mehr) und wie viele eine kleine (unter 3)? Spalten `big_orders` und `small_orders` — eine Zeile.',
    },
    referenceSolution: `SELECT SUM(CASE WHEN quantity >= 3 THEN 1 ELSE 0 END) AS big_orders,
       SUM(CASE WHEN quantity < 3 THEN 1 ELSE 0 END) AS small_orders
FROM orders;`,
    golfPar: 1,
  },

  // ——— string functions on the shop ———
  {
    id: 'name-upper-length',
    dataset: 'shop',
    skill: 'strings',
    difficulty: 2,
    title: { fa: 'نام بزرگ و طول آن', en: 'Upper-case names & length', de: 'Großschreibung & Länge' },
    prompt: {
      fa: 'نام هر مشتری را با `UPPER` بزرگ کن و طول نام اصلی را با `LENGTH` بیاور: ستون‌های `name_upper` و `name_len`، به‌ترتیب id.',
      en: 'Upper-case each customer name with `UPPER` and return the original name\'s length with `LENGTH`: columns `name_upper` and `name_len`, ordered by id.',
      de: 'Schreibe jeden Kundennamen mit `UPPER` in Großbuchstaben und gib die Länge mit `LENGTH` zurück: Spalten `name_upper` und `name_len`, sortiert nach id.',
    },
    referenceSolution: `SELECT UPPER(name) AS name_upper, LENGTH(name) AS name_len
FROM customers
ORDER BY id;`,
    golfPar: 1,
  },
  {
    id: 'customer-initials',
    dataset: 'shop',
    skill: 'strings',
    difficulty: 2,
    title: { fa: 'نام اول و شهر', en: 'Initials & city', de: 'Anfangsbuchstabe & Stadt' },
    prompt: {
      fa: 'با `SUBSTR` حرف اول نام را جدا کن: ستون‌های `initial` ( حرف اول)، `name` و `city`، به‌ترتیب id.',
      en: 'Extract the first letter of each name with `SUBSTR`: columns `initial` (the first letter), `name` and `city`, ordered by id.',
      de: 'Extrahiere mit `SUBSTR` den ersten Buchstaben jedes Namens: Spalten `initial` (erster Buchstabe), `name` und `city`, sortiert nach id.',
    },
    referenceSolution: `SELECT SUBSTR(name, 1, 1) AS initial, name, city
FROM customers
ORDER BY id;`,
    golfPar: 1,
  },

  // ——— date functions on the shop ———
  {
    id: 'orders-by-weekday',
    dataset: 'shop',
    skill: 'dates',
    difficulty: 3,
    title: { fa: 'سفارش‌ها به تفکیک روز هفته', en: 'Orders by weekday', de: 'Bestellungen pro Wochentag' },
    prompt: {
      fa: 'تعداد سفارش‌ها را به‌تفکیک روز هفته بشمار: `weekday` (عدد `strftime(\'%w\')`، یعنی ۰=یکشنبه) و `n`، به‌ترتیب روز هفته.',
      en: 'Count orders per weekday: `weekday` (the numeric `strftime(\'%w\')`, i.e. 0=Sunday) and `n`, ordered by weekday.',
      de: 'Zähle Bestellungen pro Wochentag: `weekday` (die Zahl aus `strftime(\'%w\')`, also 0=Sonntag) und `n`, sortiert nach Wochentag.',
    },
    referenceSolution: `SELECT CAST(strftime('%w', order_date) AS INTEGER) AS weekday, COUNT(*) AS n
FROM orders
GROUP BY weekday
ORDER BY weekday;`,
    golfPar: 1,
  },
  {
    id: 'first-order-date',
    dataset: 'shop',
    skill: 'dates',
    difficulty: 2,
    title: { fa: 'اولین سفارش هر مشتری', en: 'First order per customer', de: 'Erste Bestellung pro Kunde' },
    prompt: {
      fa: 'اولین تاریخ سفارش هر مشتری را برگردان: `customer_id` و `first_order` (با `MIN(order_date)`)، به‌ترتیب مشتری.',
      en: 'Return each customer\'s first order date: `customer_id` and `first_order` (with `MIN(order_date)`), ordered by customer.',
      de: 'Gib das erste Bestelldatum jedes Kunden zurück: `customer_id` und `first_order` (mit `MIN(order_date)`), sortiert nach Kunde.',
    },
    referenceSolution: `SELECT customer_id, MIN(order_date) AS first_order
FROM orders
GROUP BY customer_id
ORDER BY customer_id;`,
    golfPar: 1,
  },

  // ——— subqueries on the shop ———
  {
    id: 'above-avg-price',
    dataset: 'shop',
    skill: 'subqueries',
    difficulty: 3,
    title: { fa: 'گران‌تر از میانگین', en: 'Above-average price', de: 'Über dem Durchschnitt' },
    prompt: {
      fa: 'کالاهایی را برگردان که قیمتشان از میانگین قیمت همه‌ی کالاها بیشتر است (`name` و `price`)، به‌ترتیب نزولی قیمت — با یک زیرکوئری scalar.',
      en: 'Return the products priced above the average price of all products (`name` and `price`), by price descending — use a scalar subquery.',
      de: 'Gib die Produkte zurück, deren Preis über dem Durchschnittspreis aller Produkte liegt (`name` und `price`), absteigend nach Preis — mit einer Skalar-Unterabfrage.',
    },
    referenceSolution: `SELECT name, price
FROM products
WHERE price > (SELECT AVG(price) FROM products)
ORDER BY price DESC;`,
    golfPar: 1,
  },
  {
    id: 'customers-exists-ordered',
    dataset: 'shop',
    skill: 'subqueries',
    difficulty: 3,
    title: { fa: 'مشتریان دارای سفارش', en: 'Customers with orders', de: 'Kunden mit Bestellungen' },
    prompt: {
      fa: 'نام مشتریانی را برگردان که دست‌کم یک سفارش دارند — با `EXISTS` (به‌ترتیب id).',
      en: 'Return the names of customers who have at least one order — using `EXISTS` (ordered by id).',
      de: 'Gib die Namen der Kunden zurück, die mindestens eine Bestellung haben — mit `EXISTS` (sortiert nach id).',
    },
    referenceSolution: `SELECT name
FROM customers
WHERE EXISTS (
  SELECT 1 FROM orders WHERE orders.customer_id = customers.id
)
ORDER BY id;`,
    golfPar: 1,
  },
  {
    id: 'max-order-quantity',
    dataset: 'shop',
    skill: 'subqueries',
    difficulty: 2,
    title: { fa: 'سفارش‌های رکورد‌شکن', en: 'Record-quantity orders', de: 'Bestellungen mit Höchstmenge' },
    prompt: {
      fa: 'سفارش‌هایی که بیشترین `quantity` را دارند برگردان (`id`، `customer_id`، `quantity`)، به‌ترتیب id — با یک زیرکوئری `MAX`.',
      en: 'Return the orders with the highest `quantity` (`id`, `customer_id`, `quantity`), ordered by id — using a `MAX` subquery.',
      de: 'Gib die Bestellungen mit der höchsten `quantity` zurück (`id`, `customer_id`, `quantity`), sortiert nach id — mit einer `MAX`-Unterabfrage.',
    },
    referenceSolution: `SELECT id, customer_id, quantity
FROM orders
WHERE quantity = (SELECT MAX(quantity) FROM orders)
ORDER BY id;`,
    golfPar: 1,
  },

  // ——— set operations on the shop ———
  {
    id: 'products-never-ordered-except',
    dataset: 'shop',
    skill: 'setops',
    difficulty: 3,
    title: { fa: 'کالاهای بی‌سفارش', en: 'Products never ordered', de: 'Nie bestellte Produkte' },
    prompt: {
      fa: 'شناسه‌ی کالاهایی را برگردان که هرگز سفارش نشده‌اند — با عملگر مجموعه‌ای `EXCEPT` (نه با JOIN)، به‌ترتیب شناسه.',
      en: 'Return the ids of products that have never been ordered — using the `EXCEPT` set operator (not a JOIN), ordered by id.',
      de: 'Gib die IDs der Produkte zurück, die nie bestellt wurden — mit dem Mengenoperator `EXCEPT` (nicht mit einem JOIN), sortiert nach id.',
    },
    referenceSolution: `SELECT id FROM products
EXCEPT
SELECT product_id FROM orders
ORDER BY 1;`,
    golfPar: 1,
  },
  {
    id: 'high-or-early-orders',
    dataset: 'shop',
    skill: 'setops',
    difficulty: 2,
    title: { fa: 'پرتعداد یا زودهنگام', en: 'High or early orders', de: 'Große oder frühe Bestellungen' },
    prompt: {
      fa: 'شناسه‌ی سفارش‌هایی را برگردان که یا `quantity` آن‌ها ۴ یا بیشتر است یا پیش از `2024-02-01` ثبت شده‌اند — با `UNION` (بدون تکرار)، به‌ترتیب شناسه.',
      en: 'Return the ids of orders that either have `quantity` of 4 or more, or were placed before `2024-02-01` — using `UNION` (no duplicates), ordered by id.',
      de: 'Gib die IDs der Bestellungen zurück, die entweder `quantity` ab 4 haben oder vor `2024-02-01` aufgegeben wurden — mit `UNION` (ohne Duplikate), sortiert nach id.',
    },
    referenceSolution: `SELECT id FROM orders WHERE quantity >= 4
UNION
SELECT id FROM orders WHERE order_date < '2024-02-01'
ORDER BY 1;`,
    golfPar: 1,
  },

  // ——— richer aggregation on the shop ———
  {
    id: 'category-revenue-share',
    dataset: 'shop',
    skill: 'aggregation',
    difficulty: 4,
    title: { fa: 'سهم درآمد دسته‌ها', en: 'Category revenue share', de: 'Umsatzanteil je Kategorie' },
    prompt: {
      fa: 'برای هر دسته: درآمد (`revenue` با `ROUND(..., 2)`) و درصدش از کل درآمد (`pct` با `ROUND(..., 1)`)، به‌ترتیب الفبای دسته.',
      en: 'For each category: its revenue (`revenue` with `ROUND(..., 2)`) and its percent of total revenue (`pct` with `ROUND(..., 1)`), ordered alphabetically by category.',
      de: 'Für jede Kategorie: ihr Umsatz (`revenue` mit `ROUND(..., 2)`) und ihr Anteil am Gesamtumsatz (`pct` mit `ROUND(..., 1)`), alphabetisch nach Kategorie.',
    },
    referenceSolution: `SELECT category,
       ROUND(SUM(o.quantity * p.price), 2) AS revenue,
       ROUND(100.0 * SUM(o.quantity * p.price)
             / (SELECT SUM(o2.quantity * p2.price)
                FROM orders o2 JOIN products p2 ON p2.id = o2.product_id), 1) AS pct
FROM orders o
JOIN products p ON p.id = o.product_id
GROUP BY category
ORDER BY category;`,
    golfPar: 1,
  },
  {
    id: 'multi-metric-per-category',
    dataset: 'shop',
    skill: 'aggregation',
    difficulty: 3,
    title: { fa: 'چند سنجه برای هر دسته', en: 'Multi-metric per category', de: 'Mehrere Kennzahlen je Kategorie' },
    prompt: {
      fa: 'برای هر دسته: تعداد کالا (`n`) و میانگین/کمترین/بیشترین قیمت (`avg_price`، `min_price`، `max_price` با `ROUND(..., 2)`)، به‌ترتیب الفبای دسته.',
      en: 'For each category: the product count (`n`) and the average/min/max price (`avg_price`, `min_price`, `max_price` with `ROUND(..., 2)`), ordered alphabetically by category.',
      de: 'Für jede Kategorie: Produktanzahl (`n`) sowie Durchschnitts-/Min-/Maxpreis (`avg_price`, `min_price`, `max_price` mit `ROUND(..., 2)`), alphabetisch nach Kategorie.',
    },
    referenceSolution: `SELECT category,
       COUNT(*) AS n,
       ROUND(AVG(price), 2) AS avg_price,
       ROUND(MIN(price), 2) AS min_price,
       ROUND(MAX(price), 2) AS max_price
FROM products
GROUP BY category
ORDER BY category;`,
    golfPar: 1,
  },

  // ——— employees dataset: self-joins & hierarchy ———
  {
    id: 'emp-with-manager',
    dataset: 'employees',
    skill: 'joins',
    difficulty: 3,
    title: { fa: 'کارمند و مدیرش', en: 'Employee and manager', de: 'Mitarbeiter und Vorgesetzter' },
    prompt: {
      fa: 'برای هر کارمندی که مدیر دارد، نام کارمند و نام مدیرش را برگردان (`employee` و `manager`)، به‌ترتیب id کارمند — با self-join.',
      en: 'For every employee who has a manager, return the employee name and their manager name (`employee` and `manager`), ordered by employee id — with a self-join.',
      de: 'Gib für jeden Mitarbeiter mit Vorgesetzter dessen Namen und den Namen des Vorgesetzten zurück (`employee` und `manager`), sortiert nach Mitarbeiter-id — mit einem Self-Join.',
    },
    referenceSolution: `SELECT e.name AS employee, m.name AS manager
FROM employees e
JOIN employees m ON e.manager_id = m.id
ORDER BY e.id;`,
    golfPar: 1,
  },
  {
    id: 'emp-managers-reports',
    dataset: 'employees',
    skill: 'joins',
    difficulty: 3,
    title: { fa: 'تعداد مستقیم‌های هر مدیر', en: 'Direct reports per manager', de: 'Direktberichte pro Vorgesetzter' },
    prompt: {
      fa: 'برای هر کارمند، تعداد کارمندانی که مستقیماً به او گزارش می‌دهند را برگردان (`manager` و `reports`) — حتی صفر — به‌ترتیب id.',
      en: 'For every employee, return how many employees report directly to them (`manager` and `reports`) — including zero — ordered by id.',
      de: 'Gib für jeden Mitarbeiter an, wie viele direkt an ihn berichten (`manager` und `reports`) — auch Null — sortiert nach id.',
    },
    referenceSolution: `SELECT e.name AS manager, COUNT(e2.id) AS reports
FROM employees e
LEFT JOIN employees e2 ON e2.manager_id = e.id
GROUP BY e.id, e.name
ORDER BY e.id;`,
    golfPar: 1,
  },
  {
    id: 'emp-depth-recursive',
    dataset: 'employees',
    skill: 'ctes',
    difficulty: 5,
    title: { fa: 'عمق سلسله‌مراتب', en: 'Org hierarchy depth', de: 'Hierarchietiefe' },
    prompt: {
      fa: 'با یک CTE بازگشتی عمق هر کارمند در چارت سازمانی را حساب کن (مدیا = ۰): `name` و `lvl`، به‌ترتیب نزولی عمق و سپس نام.',
      en: 'Use a recursive CTE to compute each employee\'s depth in the org chart (the CEO = 0): `name` and `lvl`, ordered by depth descending then name.',
      de: 'Berechne mit einer rekursiven CTE die Tiefe jedes Mitarbeiters in der Organisationsstruktur (CEO = 0): `name` und `lvl`, sortiert nach Tiefe absteigend und dann Name.',
    },
    referenceSolution: `WITH RECURSIVE depth AS (
  SELECT id, name, 0 AS lvl
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, d.lvl + 1
  FROM employees e
  JOIN depth d ON e.manager_id = d.id
)
SELECT name, lvl
FROM depth
ORDER BY lvl DESC, name;`,
    golfPar: 1,
  },
  {
    id: 'emp-dept-stats',
    dataset: 'employees',
    skill: 'aggregation',
    difficulty: 2,
    title: { fa: 'آمار بخش‌ها', en: 'Department stats', de: 'Abteilungsstatistik' },
    prompt: {
      fa: 'برای هر بخش: تعداد کارمندان (`headcount`) و میانگین حقوق (`avg_salary` با `ROUND(..., 2)`)، به‌ترتیب الفبای بخش.',
      en: 'For each department: the headcount (`headcount`) and average salary (`avg_salary` with `ROUND(..., 2)`), ordered alphabetically by department.',
      de: 'Für jede Abteilung: Mitarbeiterzahl (`headcount`) und Durchschnittsgehalt (`avg_salary` mit `ROUND(..., 2)`), alphabetisch nach Abteilung.',
    },
    referenceSolution: `SELECT department, COUNT(*) AS headcount, ROUND(AVG(salary), 2) AS avg_salary
FROM employees
GROUP BY department
ORDER BY department;`,
    golfPar: 1,
  },
  {
    id: 'emp-salary-rank-dept',
    dataset: 'employees',
    skill: 'window',
    difficulty: 4,
    title: { fa: 'رتبه‌ی حقوق در بخش', en: 'Salary rank within department', de: 'Gehaltsrang in der Abteilung' },
    prompt: {
      fa: 'حقوق هر کارمند را درون بخشش رتبه‌بندی کن: `name`، `department`، `salary` و رتبه با نام ستون `rnk` (با `RANK()` و `PARTITION BY department`)، به‌ترتیب بخش و رتبه.',
      en: 'Rank each employee\'s salary within their department: `name`, `department`, `salary` and the rank in a column named `rnk` (use `RANK()` with `PARTITION BY department`), ordered by department then rank.',
      de: 'Ordne das Gehalt jedes Mitarbeiters innerhalb seiner Abteilung ein: `name`, `department`, `salary` und der Rang in einer Spalte `rnk` (nutze `RANK()` mit `PARTITION BY department`), sortiert nach Abteilung und Rang.',
    },
    referenceSolution: `SELECT name, department, salary,
       RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS rnk
FROM employees
ORDER BY department, rnk, name;`,
    golfPar: 1,
  },
  {
    id: 'emp-top-earner-per-dept',
    dataset: 'employees',
    skill: 'window',
    difficulty: 5,
    title: { fa: 'بالاترین حقوق هر بخش', en: 'Top earner per department', de: 'Bestbezahlter pro Abteilung' },
    prompt: {
      fa: 'کارمند با بالاترین حقوق در هر بخش را برگردان: `name`، `department` و `salary` — با `RANK()` و فیلتر رتبه‌ی ۱، به‌ترتیب بخش.',
      en: 'Return the highest-paid employee in each department: `name`, `department` and `salary` — using `RANK()` filtered to rank 1, ordered by department.',
      de: 'Gib den bestbezahlten Mitarbeiter jeder Abteilung zurück: `name`, `department` und `salary` — mit `RANK()` gefiltert auf Rang 1, sortiert nach Abteilung.',
    },
    referenceSolution: `SELECT name, department, salary
FROM (
  SELECT name, department, salary,
         RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS rnk
  FROM employees
)
WHERE rnk = 1
ORDER BY department;`,
    golfPar: 1,
  },

  // ——— events dataset: time-series analysis ———
  {
    id: 'events-per-user',
    dataset: 'events',
    skill: 'aggregation',
    difficulty: 2,
    title: { fa: 'رویداد هر کاربر', en: 'Events per user', de: 'Ereignisse pro Nutzer' },
    prompt: {
      fa: 'تعداد رویدادهای هر کاربر را برگردان (`user_id` و شمارش با نام ستون `n`)، به‌ترتیب کاربر.',
      en: 'Return the number of events per user (`user_id` and the count in a column named `n`), ordered by user.',
      de: 'Gib die Anzahl Ereignisse pro Nutzer zurück (`user_id` und die Zählung als Spalte `n`), sortiert nach Nutzer.',
    },
    referenceSolution: `SELECT user_id, COUNT(*) AS n
FROM events
GROUP BY user_id
ORDER BY user_id;`,
    golfPar: 1,
  },
  {
    id: 'events-top-user',
    dataset: 'events',
    skill: 'aggregation',
    difficulty: 2,
    title: { fa: 'پراروییدترین کاربر', en: 'Most active user', de: 'Aktivster Nutzer' },
    prompt: {
      fa: 'کدام کاربر بیشترین رویداد را داشته؟ (`user_id` و شمارش با نام ستون `n`؛ در تساوی، کوچک‌ترین `user_id`.)',
      en: 'Which user has the most events? Return `user_id` and the count in a column named `n`; on ties, the smallest `user_id`.',
      de: 'Welcher Nutzer hat die meisten Ereignisse? Gib `user_id` und die Zählung in einer Spalte `n` zurück; bei Gleichstand die kleinste `user_id`.',
    },
    referenceSolution: `SELECT user_id, COUNT(*) AS n
FROM events
GROUP BY user_id
ORDER BY n DESC, user_id
LIMIT 1;`,
    golfPar: 1,
  },
  {
    id: 'events-by-type',
    dataset: 'events',
    skill: 'aggregation',
    difficulty: 2,
    title: { fa: 'رویدادها به تفکیک نوع', en: 'Events by type', de: 'Ereignisse nach Typ' },
    prompt: {
      fa: 'برای هر نوع رویداد: تعداد (`n`) و مجموع مقدار (`total_value` با `ROUND(..., 2)`)، به‌ترتیب الفبای نوع.',
      en: 'For each event type: the count (`n`) and the total value (`total_value` with `ROUND(..., 2)`), ordered alphabetically by type.',
      de: 'Für jeden Ereignistyp: Anzahl (`n`) und Summe der Werte (`total_value` mit `ROUND(..., 2)`), alphabetisch nach Typ.',
    },
    referenceSolution: `SELECT event_type, COUNT(*) AS n, ROUND(SUM(value), 2) AS total_value
FROM events
GROUP BY event_type
ORDER BY event_type;`,
    golfPar: 1,
  },
  {
    id: 'events-by-day',
    dataset: 'events',
    skill: 'dates',
    difficulty: 2,
    title: { fa: 'رویدادها به تفکیک روز', en: 'Events per day', de: 'Ereignisse pro Tag' },
    prompt: {
      fa: 'تعداد رویدادها را به‌تفکیک روز برگردان: `day` (از `strftime(\'%Y-%m-%d\', event_ts)`) و `n`، به‌ترتیب روز.',
      en: 'Return the event count per day: `day` (from `strftime(\'%Y-%m-%d\', event_ts)`) and `n`, ordered by day.',
      de: 'Gib die Ereignisanzahl pro Tag zurück: `day` (aus `strftime(\'%Y-%m-%d\', event_ts)`) und `n`, sortiert nach Tag.',
    },
    referenceSolution: `SELECT strftime('%Y-%m-%d', event_ts) AS day, COUNT(*) AS n
FROM events
GROUP BY day
ORDER BY day;`,
    golfPar: 1,
  },
  {
    id: 'events-by-hour',
    dataset: 'events',
    skill: 'dates',
    difficulty: 3,
    title: { fa: 'رویدادها به تفکیک ساعت', en: 'Events by hour', de: 'Ereignisse nach Tageszeit' },
    prompt: {
      fa: 'تعداد رویدادها را به‌تفکیک ساعت روز برگردان: `hour` (عدد ۰–۲۳ از `strftime(\'%H\', event_ts)`) و `n`، به‌ترتیب ساعت.',
      en: 'Return the event count per hour of day: `hour` (the 0–23 number from `strftime(\'%H\', event_ts)`) and `n`, ordered by hour.',
      de: 'Gib die Ereignisanzahl pro Tagesstunde zurück: `hour` (die Zahl 0–23 aus `strftime(\'%H\', event_ts)`) und `n`, sortiert nach Stunde.',
    },
    referenceSolution: `SELECT CAST(strftime('%H', event_ts) AS INTEGER) AS hour, COUNT(*) AS n
FROM events
GROUP BY hour
ORDER BY hour;`,
    golfPar: 1,
  },
  {
    id: 'events-running-total',
    dataset: 'events',
    skill: 'window',
    difficulty: 4,
    title: { fa: 'رویدادهای تجمعی', en: 'Running event total', de: 'Laufende Ereignissumme' },
    prompt: {
      fa: 'برای هر روز: تعداد رویدادهای آن روز (`daily`) و مجموع تجمعی تا آن روز (`running`)، به‌ترتیب روز.',
      en: 'For each day: that day\'s event count (`daily`) and the cumulative total up to it (`running`), ordered by day.',
      de: 'Für jeden Tag: die Tagesanzahl (`daily`) und die kumulative Summe bis dahin (`running`), sortiert nach Tag.',
    },
    referenceSolution: `SELECT strftime('%Y-%m-%d', event_ts) AS day,
       COUNT(*) AS daily,
       SUM(COUNT(*)) OVER (ORDER BY strftime('%Y-%m-%d', event_ts)) AS running
FROM events
GROUP BY day
ORDER BY day;`,
    golfPar: 1,
  },
  {
    id: 'events-lag-gap',
    dataset: 'events',
    skill: 'window',
    difficulty: 4,
    title: { fa: 'فاصله‌ی رویدادها', en: 'Gap between events', de: 'Abstand zwischen Ereignissen' },
    prompt: {
      fa: 'برای هر رویداد، چند ساعت از رویداد قبلی همان کاربر فاصله دارد (`hours_since_prev` با `ROUND(..., 1)`)؟ ستون‌های `user_id`، `event_ts` و `hours_since_prev`؛ رویداد اول هر کاربر NULL. با `LAG` و `julianday`.',
      en: 'For each event, how many hours passed since that user\'s previous event (`hours_since_prev` with `ROUND(..., 1)`)? Columns `user_id`, `event_ts` and `hours_since_prev`; the first event of each user is NULL. Use `LAG` and `julianday`.',
      de: 'Wie viele Stunden liegen zwischen einem Ereignis und dem vorherigen desselben Nutzers (`hours_since_prev` mit `ROUND(..., 1)`)? Spalten `user_id`, `event_ts` und `hours_since_prev`; das erste Ereignis jedes Nutzers ist NULL. Nutze `LAG` und `julianday`.',
    },
    referenceSolution: `SELECT user_id, event_ts,
       ROUND((julianday(event_ts)
              - julianday(LAG(event_ts) OVER (PARTITION BY user_id ORDER BY event_ts))) * 24, 1) AS hours_since_prev
FROM events
ORDER BY user_id, event_ts;`,
    golfPar: 1,
  },
];
