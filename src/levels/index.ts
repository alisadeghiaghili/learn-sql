/**
 * Level sequences registry with trilingual support (fa, en, de).
 */

import type { Level, SequenceInfo, Localized } from './types';
import { introLevels } from './intro/selectBasics';
import { filtersLevels } from './filters/compound';
import { joinsLevels } from './joins/joinBasics';
import { groupsLevels } from './groups/aggregates';
import { functionLevels } from './functions';
import { advancedJoinLevels } from './advanced-joins';
import { subqueryLevels } from './subqueries';
import { windowLevels } from './window';
import { ddlLevels } from './ddl';
import { dmlLevels } from './dml';
import { setOpsLevels } from './set-ops';
import { viewLevels } from './views';
import { performanceLevels } from './performance';
import { transactionLevels } from './transactions';
import { debugLevels } from './debug';
import { predictLevels } from './predict';
import { capstoneLevels } from './capstone';
import { dialectLevels } from './dialects';
import { reportingLevels } from './reporting';
import { triggerLevels } from './triggers';
import { modelingLevels } from './modeling';
import { jsonLevels } from './json';
import { securityLevels } from './security';
import { shopSchema, shopSeed } from './shopSchema';

export const sequences: SequenceInfo[] = [
  {
    id: 'intro',
    displayName: {
      fa: '۱. مفاهیم پایه و استخراج داده‌ها (SELECT)',
      en: '1. Introduction to SELECT',
      de: '1. Einführung in SELECT',
    },
    about: {
      fa: 'انتخاب ستون‌ها، فیلتر ردیف‌ها با WHERE، مرتب‌سازی با ORDER BY و محدود کردن نتایج با LIMIT.',
      en: 'SELECT, columns, WHERE filtering, ORDER BY, and LIMIT.',
      de: 'SELECT, Spalten, WHERE-Filter, ORDER BY und LIMIT.',
    },
    levels: introLevels,
  },
  {
    id: 'filters',
    displayName: {
      fa: '۲. شرط‌ها و فیلترهای پیشرفته (WHERE)',
      en: '2. Advanced Filtering',
      de: '2. Erweiterte Filterung',
    },
    about: {
      fa: 'شرط‌های ترکیبی AND / OR، عملگرهای IN و BETWEEN، الگوهای متنی LIKE و رفتار مقادیر NULL.',
      en: 'Compound predicates, IN, BETWEEN, LIKE pattern matching, and NULL handling.',
      de: 'Zusammengesetzte Prädikate, IN, BETWEEN, LIKE-Muster und NULL-Werte.',
    },
    levels: filtersLevels,
  },
  {
    id: 'joins',
    displayName: {
      fa: '۳. اتصال و پیوند جدول‌ها (JOINs)',
      en: '3. Joining Tables',
      de: '3. Tabellen verknüpfen (JOIN)',
    },
    about: {
      fa: 'شروع با کلیدهای اصلی و خارجی (PK/FK)، سپس اتصال درونی (INNER JOIN) و اتصال بیرونی چپ (LEFT JOIN) با دیاگرام‌های مفهومی و بصری.',
      en: 'Start with primary & foreign keys (PK/FK), then INNER JOIN and LEFT JOIN across customers, products, and orders with visual schematics.',
      de: 'Zuerst Primär- und Fremdschlüssel (PK/FK), dann INNER JOIN und LEFT JOIN über Tabellen hinweg mit visuellen Spickzettel-Diagrammen.',
    },
    levels: joinsLevels,
  },
  {
    id: 'groups',
    displayName: {
      fa: '۴. تجمیع و گروه‌بندی داده‌ها (GROUP BY)',
      en: '4. Aggregation & Groups',
      de: '4. Aggregation & Gruppierung',
    },
    about: {
      fa: 'توابع تجمیعی COUNT، SUM، AVG و فیلتر کردن خروجی گروه‌ها با شرط HAVING.',
      en: 'Aggregate functions (COUNT, SUM, AVG), GROUP BY, and HAVING.',
      de: 'Aggregatfunktionen (COUNT, SUM, AVG), GROUP BY und HAVING.',
    },
    levels: groupsLevels,
  },
  {
    id: 'functions',
    displayName: {
      fa: '۵. توابع محاسباتی و منطق شرطی (Functions & CASE)',
      en: '5. Functions & Conditional Logic',
      de: '5. Funktionen & CASE-Logik',
    },
    about: {
      fa: 'توابع متنی، ریاضی و تاریخ، عبارت‌های شرطی CASE WHEN، مدیریت مقادیر تهی با COALESCE و تبدیل نوع با CAST.',
      en: 'String, math, and date helpers, CASE expressions, COALESCE, and type CAST.',
      de: 'Text-, Mathe- und Datumsfunktionen, CASE-Ausdrücke, COALESCE und Typumwandlung.',
    },
    levels: functionLevels,
  },
  {
    id: 'advanced-joins',
    displayName: {
      fa: '۶. اتصال‌های پیشرفته (Advanced JOINs)',
      en: '6. Advanced Joins',
      de: '6. Fortgeschrittene JOINs',
    },
    about: {
      fa: 'ضرب دکارتی CROSS JOIN، اتصال جدول به خود SELF JOIN، اتصالات RIGHT JOIN و FULL OUTER JOIN با دیاگرام‌های بصری.',
      en: 'CROSS, SELF, RIGHT, and FULL OUTER joins with visual schematics.',
      de: 'CROSS, SELF, RIGHT und FULL OUTER JOINs mit visuellen Diagrammen.',
    },
    levels: advancedJoinLevels,
  },
  {
    id: 'subqueries',
    displayName: {
      fa: '۷. زیرکوئری‌ها و عبارات جدول مشترک (Subqueries & CTEs)',
      en: '7. Subqueries & CTEs',
      de: '7. Unterabfragen & CTEs',
    },
    about: {
      fa: 'زیرکوئری‌های تک‌مقداری (Scalar)، عملگرهای IN و EXISTS، جدول‌های مشتق‌شده و CTEهای بازگشتی.',
      en: 'Scalar / IN / EXISTS subqueries, derived tables, WITH (CTEs), and recursive hierarchies.',
      de: 'Skalare / IN / EXISTS Unterabfragen, abgeleitete Tabellen, WITH (CTEs) und rekursive CTEs.',
    },
    levels: subqueryLevels,
  },
  {
    id: 'window',
    displayName: {
      fa: '۸. توابع پنجره‌ای و تحلیلی (Window Functions)',
      en: '8. Window Functions',
      de: '8. Fensterfunktionen',
    },
    about: {
      fa: 'رتبه‌بندی با RANK و DENSE_RANK، محاسبه مجموع تجمعی (Running Total)، افراز با PARTITION BY و توابع LAG/LEAD.',
      en: 'Ranking (RANK, DENSE_RANK), running totals, PARTITION BY, and positional LAG/LEAD.',
      de: 'Rangbildung (RANK, DENSE_RANK), laufende Summen, PARTITION BY und LAG/LEAD.',
    },
    levels: windowLevels,
  },
  {
    id: 'ddl',
    displayName: {
      fa: '۹. ساختار و معماری پایگاه‌داده (DDL)',
      en: '9. DDL & Schema Design',
      de: '9. DDL & Schemaentwurf',
    },
    about: {
      fa: 'تعریف جداول با CREATE، تغییر ساختار با ALTER، حذف با DROP و تعیین قیود PRIMARY KEY، UNIQUE و CHECK.',
      en: 'CREATE, ALTER, DROP, SQL storage data types, and integrity constraints.',
      de: 'CREATE, ALTER, DROP, SQL-Datentypen und Integritätsbedingungen (Constraints).',
    },
    levels: ddlLevels,
  },
  {
    id: 'dml',
    displayName: {
      fa: '۱۰. درج، ویرایش و حذف داده‌ها (DML)',
      en: '10. Modifying Data (DML)',
      de: '10. Datenmodifikation (DML)',
    },
    about: {
      fa: 'درج تکی و گروهی با INSERT، ویرایش رکوردها با UPDATE، حذف با DELETE و الگوی مدرن و اتمیک UPSERT.',
      en: 'Single & bulk INSERT, UPDATE, DELETE, and atomic UPSERT (ON CONFLICT).',
      de: 'Einzel- und Bulk-INSERT, UPDATE, DELETE und atomare UPSERT-Operationen.',
    },
    levels: dmlLevels,
  },
  {
    id: 'set-ops',
    displayName: {
      fa: '۱۱. عملگرهای مجموعه‌ای (Set Operations)',
      en: '11. Set Operations',
      de: '11. Mengenoperationen',
    },
    about: {
      fa: 'اجتماع داده‌ها با UNION و UNION ALL، اشتراک با INTERSECT و تفاضل با EXCEPT همراه با دیاگرام‌های ون.',
      en: 'UNION, UNION ALL, INTERSECT, and EXCEPT with visual set schematics.',
      de: 'UNION, UNION ALL, INTERSECT und EXCEPT mit visuellen Mengen-Diagrammen.',
    },
    levels: setOpsLevels,
  },
  {
    id: 'views',
    displayName: {
      fa: '۱۲. نماها و کش کردن نتایج (Views)',
      en: '12. Views & Materialized Patterns',
      de: '12. Views & Materialized Patterns',
    },
    about: {
      fa: 'ساخت نمای مجازی با CREATE VIEW، ساده‌سازی جوین‌های پیچیده و الگوی کش نمای مادی (Materialized View).',
      en: 'CREATE VIEW, encapsulating joins/aggregates, and the materialized-view caching pattern.',
      de: 'CREATE VIEW, Kapselung komplexer Verknüpfungen und Materialized-View Caching-Muster.',
    },
    levels: viewLevels,
  },
  {
    id: 'performance',
    displayName: {
      fa: '۱۳. ایندکس‌ها و افزایش کارایی (Performance)',
      en: '13. Indexes & Performance Tuning',
      de: '13. Indizes & Performance-Tuning',
    },
    about: {
      fa: 'ساخت ایندکس‌های درخت B، تحلیل پلن اجرای کوئری با EXPLAIN، ایندکس‌های مرکب و تکنیک‌های بهینه‌سازی.',
      en: 'B-Tree indexes, EXPLAIN QUERY PLAN inspection, composite indexes, and query tuning.',
      de: 'B-Tree Indizes, EXPLAIN QUERY PLAN Analyse, zusammengesetzte Indizes und Tuning.',
    },
    levels: performanceLevels,
  },
  {
    id: 'transactions',
    displayName: {
      fa: '۱۴. تراکنش‌ها و تضمین‌های ACID',
      en: '14. Transactions & ACID',
      de: '14. Transaktionen & ACID',
    },
    about: {
      fa: 'شروع و تثبیت تراکنش با BEGIN و COMMIT، بازگردانی با ROLLBACK، انتقال امن داده و اصول چهارگانه ACID.',
      en: 'BEGIN, COMMIT, ROLLBACK, atomic transfers, and the ACID transactional guarantees.',
      de: 'BEGIN, COMMIT, ROLLBACK, atomare Überweisungen und die ACID-Garantien.',
    },
    levels: transactionLevels,
  },
  {
    id: 'debug',
    displayName: {
      fa: '۱۵. عیب‌یابی کوئری‌های خراب (Debugging)',
      en: '15. Debugging Broken Queries',
      de: '15. Fehlerhafte Abfragen reparieren (Debugging)',
    },
    about: {
      fa: 'پنج کوئری خراب که اجرا می‌شوند ولی جواب غلط می‌دهند: تلهٔ `= NULL، تنزل LEFT JOIN به INNER، دام NOT IN با NULL، تورم SUM بر اثر fan-out، و LIMIT بدون ORDER BY.',
      en: 'Five queries that run but answer wrongly: the `= NULL` trap, LEFT JOIN degrading to INNER, the NOT IN + NULL trap, fan-out-inflated SUM, and LIMIT without ORDER BY.',
      de: 'Fünf Abfragen, die laufen aber falsch antworten: die `= NULL`-Falle, LEFT JOIN wird INNER, NOT IN + NULL, fan-out-aufgeblähte SUM und LIMIT ohne ORDER BY.',
    },
    levels: debugLevels,
  },
  {
    id: 'predict',
    displayName: {
      fa: '۱۶. پیش‌بینی خروجی (Predict the Result)',
      en: '16. Predict the Result',
      de: '16. Das Ergebnis vorhersagen (Predict the Result)',
    },
    about: {
      fa: 'کوئری داده می‌شود و شما قبل از اجرا باید تعداد ردیف‌های خروجی را حدس بزنید: LEFT JOIN، GROUP BY و JOIN+WHERE با کامنت `-- predict:`.',
      en: 'The query is given; before running it you must predict the row count: LEFT JOIN, GROUP BY and JOIN+WHERE with a `-- predict:` comment.',
      de: 'Die Abfrage ist gegeben; vor dem Ausführen musst du die Zeilenzahl vorhersagen: LEFT JOIN, GROUP BY und JOIN+WHERE mit `-- predict:`-Kommentar.',
    },
    levels: predictLevels,
  },
  {
    id: 'capstone',
    displayName: {
      fa: '۱۷. پروژهٔ پایانی: طراحی و گزارش‌گیری (Capstone)',
      en: '17. Capstone: Design & Reporting',
      de: '17. Abschlussprojekt: Entwurf & Berichte (Capstone)',
    },
    about: {
      fa: 'طراحی schema بلاگ از صفر، گزارش نویسنده با LEFT JOIN و COUNT هوشمند، و خواندن رابطهٔ N:M از جدول واسط.',
      en: 'Design the blog schema from scratch, the author report with LEFT JOIN and smart COUNT, and reading the N:M relation from the junction table.',
      de: 'Das Blog-Schema von Grund auf entwerfen, den Autorenbericht mit LEFT JOIN und cleverem COUNT, und die N:M-Beziehung aus der Verknüpfungstabelle lesen.',
    },
    levels: capstoneLevels,
  },
  {
    id: 'dialects',
    displayName: {
      fa: '۱۸. تور دیالکت‌ها (Dialect Tour)',
      en: '18. Dialect Tour',
      de: '18. Dialekt-Tour',
    },
    about: {
      fa: 'سه کار همیشگی با سه نحو: الحاق رشته (`||` در برابر CONCAT)، قالب‌بندی تاریخ (strftime در برابر DATE_FORMAT/to_char/FORMAT) و کلید خودافزا.',
      en: 'Three everyday jobs, three syntaxes: string concatenation (|| vs CONCAT), date formatting (strftime vs DATE_FORMAT/to_char/FORMAT), and auto-increment keys.',
      de: 'Alltägliche Aufgaben, drei Syntaxe: Verkettung (|| vs CONCAT), Datumsformatierung (strftime vs DATE_FORMAT/to_char/FORMAT) und Auto-Inkrement-Schlüssel.',
    },
    levels: dialectLevels,
  },
  {
    id: 'reporting',
    displayName: {
      fa: '۱۹. الگوهای گزارش‌سازی (Reporting Patterns)',
      en: '19. Reporting Patterns',
      de: '19. Berichtsmuster (Reporting Patterns)',
    },
    about: {
      fa: 'چهار شکل پرتکرارترین گزارش‌های واقعی: پیوت با تجمیع شرطی، تجمیع رشته‌ای با GROUP_CONCAT، پاک‌سازی با نگه‌داشتن آخرین رکورد هر گروه، و رشد ماهانه با LAG روی نتیجهٔ تجمیع.',
      en: 'The four shapes of the most common real reports: conditional-aggregation pivots, GROUP_CONCAT string folding, keep-latest-per-group cleanup, and LAG-based month-over-month growth.',
      de: 'Die vier Formen der gängigsten echten Berichte: bedingte Aggregation (Pivots), GROUP_CONCAT-Textfaltung, Behalten-des-neuesten-pro-Gruppe und LAG-basiertes monatliches Wachstum.',
    },
    levels: reportingLevels,
  },
  {
    id: 'triggers',
    displayName: {
      fa: '۲۰. خودکارسازی با Triggerها',
      en: '20. Trigger Automation',
      de: '20. Trigger-Automatisierung',
    },
    about: {
      fa: 'کدی که پایگاه‌داده خودش اجرا می‌کند: trigger AFTER INSERT برای دفتر وقایع (audit log) و نگهداری شمارندهٔ مشتق‌شده در جدول جداگانه.',
      en: 'Code the database runs by itself: an AFTER INSERT trigger for an audit log, and one maintaining a derived counter in a separate table.',
      de: 'Code, den die Datenbank selbst ausführt: ein AFTER-INSERT-Trigger für ein Audit-Log und einer, der einen abgeleiteten Zähler in einer eigenen Tabelle pflegt.',
    },
    levels: triggerLevels,
  },
  {
    id: 'modeling',
    displayName: {
      fa: '۲۱. مدل‌سازی داده و نرمال‌سازی',
      en: '21. Data Modeling & Normalization',
      de: '21. Datenmodellierung & Normalisierung',
    },
    about: {
      fa: 'از جدول «همه‌چیز در یک جدول» تا 3NF: شناسایی آنومی‌های به‌روزرسانی/درج/حذف، شکستن جدول به customers/products/orders، و مهاجرت واقعی داده با INSERT ... SELECT.',
      en: 'From the one-table-fits-all design to 3NF: spotting update/insert/delete anomalies, splitting into customers/products/orders, and migrating real data with INSERT ... SELECT.',
      de: 'Vom One-Table-fits-all-Design zu 3NF: Update-/Insert-/Delete-Anomalien erkennen, Aufteilung in customers/products/orders und echte Daten mit INSERT ... SELECT migrieren.',
    },
    levels: modelingLevels,
  },
  {
    id: 'json',
    displayName: {
      fa: '۲۲. JSON در پایگاه‌داده',
      en: '22. JSON in the Database',
      de: '22. JSON in der Datenbank',
    },
    about: {
      fa: 'سند JSON در یک ستون TEXT: استخراج فیلدها با json_extract (کلید غایب = NULL)، و باز کردن آرایه‌ها به ردیف با json_each.',
      en: 'A JSON document in a TEXT column: extracting fields with json_extract (missing key = NULL), and exploding arrays into rows with json_each.',
      de: 'Ein JSON-Dokument in einer TEXT-Spalte: Felder mit json_extract extrahieren (fehlender Schlüssel = NULL) und Arrays mit json_each in Zeilen auflösen.',
    },
    levels: jsonLevels,
  },
  {
    id: 'security',
    displayName: {
      fa: '۲۳. امنیت SQL: تزریق و دفاع',
      en: '23. SQL Security: Injection & Defense',
      de: '23. SQL-Sicherheit: Injection & Verteidigung',
    },
    about: {
      fa: 'وقتی الحاق رشته، داده را به SQL تبدیل می‌کند: بیرون‌کشی داده با UNION و دور زدن لاگین — و دفاع واقعی (parameter binding). هر دو level فقط خواندنی‌اند.',
      en: 'When string concatenation turns data into SQL: UNION exfiltration and login bypass — and the real defense (parameter binding). Both levels are read-only.',
      de: 'Wenn Zeichenkettenverkettung Daten zu SQL macht: UNION-Exfiltration und Login-Bypass — und die echte Verteidigung (parameter binding). Beide Level sind schreibgeschützt.',
    },
    levels: securityLevels,
  },
];

export const allLevels: Level[] = sequences.flatMap((s) => s.levels);

export function getLevel(id: string): Level | undefined {
  return allLevels.find((l) => l.id === id);
}

export function getNextLevel(id: string): Level | undefined {
  const idx = allLevels.findIndex((l) => l.id === id);
  if (idx < 0 || idx + 1 >= allLevels.length) return undefined;
  return allLevels[idx + 1];
}

export function getSequenceForLevel(id: string): SequenceInfo | undefined {
  return sequences.find((s) => s.levels.some((l) => l.id === id));
}

/**
 * Returns level difficulty 1-5 dots.
 *
 * Since the R2 content-audit pass (docs/CONTENT-ROADMAP.md) every level
 * carries an explicit `difficulty` judged per level, and `ramp.test.ts`
 * enforces it — the sequence-based mapping below is only a safety net for
 * levels added without one.
 *
 * Note on ordering: the registry order is pedagogical, not difficulty-ordered.
 * `ddl`/`dml` (mostly difficulty 2) intentionally come after `window` (4-5)
 * because learners need query fluency before mutating data; the dots may
 * therefore go down between sequences. This is documented in DESIGN.md.
 */
export function getLevelDifficulty(level: Level): 1 | 2 | 3 | 4 | 5 {
  if (level.difficulty) return level.difficulty;
  const seq = getSequenceForLevel(level.id);
  const seqId = seq?.id ?? '';
  switch (seqId) {
    case 'intro':
      return 1;
    case 'filters':
    case 'dml':
    case 'ddl':
      return 2;
    case 'joins':
    case 'groups':
    case 'functions':
    case 'set-ops':
    case 'views':
      return 3;
    case 'advanced-joins':
    case 'performance':
    case 'transactions':
    case 'debug':
    case 'predict':
    case 'reporting':
    case 'triggers':
    case 'modeling':
    case 'capstone':
    case 'dialects':
    case 'security':
      return 4;
    case 'json':
      return 3;
    case 'subqueries':
    case 'window':
      return 5;
    default:
      return 3;
  }
}

export { shopSchema, shopSeed };
export type { Level, SequenceInfo, Localized };
