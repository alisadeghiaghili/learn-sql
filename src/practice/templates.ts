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

export interface PracticeTemplate {
  /** Stable id (part of the challenge identity: seed + template). */
  id: string;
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
];
