# گزارش ممیزی محتوایی learn-sql — مقایسه با بهترین منابع اینترنتی

> **به‌روزرسانی پس از نقشه‌ی راه (۲۱ آذر ۱۴۰۵):** این گزارش یک عکس لحظه‌ای است.
> از زمانی که نوشته شده، [CONTENT-ROADMAP.md](./CONTENT-ROADMAP.md) اجرا شده:
> - difficulty صریح روی همه‌ی سطح‌ها + تست گارد `ramp.test.ts` (شکاف #۵ ممیزی)
> - ۶ موضوع کم‌عمق 🟡 عمداً عمیق‌تر شدند: frames پنجره‌ای (`EXCLUDE`،
>   `PERCENT_RANK`/`CUME_DIST`، `FILTER`)، triggerها (`UPDATE OF`، `WHEN`)،
>   modeling (BCNF)، performance (`ANALYZE`/ایندکس پوششی)، تراکنش (روایت
>   lost update)، دیالکت (درس «تفاوت‌ها کوچک‌اند» + فهرست تفاوت‌ها)
> - ۲ 🔴 حرفه‌ای عملی بسته شدند: JSON (دنباله‌ی ۲۲) و SQL injection
>   (دنباله‌ی ۲۳ — UNION exfiltration + auth bypass، فقط خواندنی)
> - شکاف «حجم بانک مسئله» با **بخش تمرین** (چالش‌های seed-محور، پایدار و
>   قابل اشتراک) بسته شد — R10a حذف شد
> - 🔴های باقی‌مانده (DBMS واقعی، GRANT، concurrency عملی، stored
>   procedure) عمداً باز هستند (قید browser-only) و دیالوگ پایانی دوره
>   («فراتر از این دوره») مسیر ادامه را روی سرور واقعی نشان می‌دهد
> - شمارش فعلی: **۲۳ دنباله، ۱۱۱ سطح، ۵۳۷ تست سبز**
>
> متریک‌های پایین به وضعیت زمان ممیزی (۹۸ سطح) برمی‌گردند.

- **کورس:** learn-sql (آموزش تعاملی SQL، ۲۱ دنباله، ۹۸ سطح)
- **دامنه:** SQL — موتور SQLite (sql.js)، کامل در مرورگر
- **منبع چک‌لیست سیلابس:** پژوهش محلی — سیلابس استاندارد پایگاه‌داده‌ی رابطه‌ای (SELECT/JOIN/تجمیع/توابع پنجره‌ای/CTE/نما/ایندکس) + لایه‌ی پیشرفته بر پایه‌ی *SQL Antipatterns* (Karwin) و *Learning SQL* (Beaulieu)
- **تاریخ:** ۱۲ دسامبر ۲۰۲۶ (۲۱ آذر ۱۴۰۵)
- **هشدار صداقتی:** در نشست اجرا، دسترسی زنده‌ی وب قطع بود (`web_search` خطای 401 و `web_fetch` خطای fetch). بخش مقایسه با منابع بیرونی بر پایه‌ی دانش شناخته‌شده و پایدار از آن منابع نوشته شده، نه بازیابی زنده. بخش «پروژه» کاملاً اجرا و تست شده است.

---

## ۱. خلاصه‌ی اجرایی

| پرسش | پاسخ |
|---|---|
| آیا کورس **کاربردی** است؟ | ✅ بله — ۹۸/۹۸ سطح با تست replay تأیید شد (سوئیت اجرا شد: ۴۷۴ تست، همه سبز) |
| آیا از بیگینر تا ادونسد **کامل** است؟ | ⚠️ نیمه‌بله — وزن‌دار ۷۷٪؛ در سیلابس اصلی SQL صفر موضوع حذف‌شده، ولی ۶ موضوع کم‌عمق و ۵ موضوع «حرفه‌ای» غایب |
| نسبت به بهترین‌های اینترنت کجا بهتریم؟ | صحت مکانیکی curriculum، بصری‌سازی pipeline، سه‌زبانه بودن fa/en/de، آموزش شهودی (debug/predict/golf) |
| چه چیزی کم داریم؟ | حجم بانک مسئله، دیالکت واقعی (PostgreSQL/MySQL)، لایه‌ی حرفه‌ای (concurrency، stored procedure، امنیت، JSON)، عمق چند موضوع پیشرفته |

---

## ۲. بررسی کاربردی بودن (اجراشده، نه فقط خوانده‌شده)

دستور `npx vitest run` اجرا شد:

| بررسی | نتیجه |
|---|---|
| کل سوئیت | **۲۵ فایل / ۴۷۴ تست، همه pass** (۱۱٫۷ ثانیه) |
| Replay پاسخ‌نامه‌ی سطح‌ها — `src/engine/db.test.ts` (خطوط ۸۵–۱۱۴) | روی **هر ۹۸ سطح** حلقه می‌زند، `solution` را روی موتور sql.js اجرا می‌کند و رسیدن به goal را ادعا می‌کند (`result` / `table` / `schema` / `predict`) — **۹۸/۹۸ موفق** |
| Replay همه‌ی hintها — `src/levels/hints.test.ts` | ۹۹ تست pass |
| Replay پاسخ‌های جایگزین — `src/levels/altSolutions.test.ts` | ۱۹ تست pass؛ ۶ سطح دارای پاسخ جایگزینِ تأییدشده‌ی موتور هستند |
| گارد کاورسیلابس — `src/levels/coverage.test.ts` | تعداد دقیق ۹۸ سطح و نگاشت ~۴۰ موضوع→level را پین می‌کند؛ pass |
| Parity سه‌زبانه — `src/i18n/parity.test.ts` | کلیدها و placeholderهای fa/en/de یکسان؛ pass |
| گیت `requires` — `src/engine/requires.test.ts` | ۶۲ تست؛ جلوگیری از میان‌برهای ثابت‌نویسی‌شده |

**نتیجه:** verdict «کاربردی» کاملاً تأیید شد. برخلاف SQLBolt/SQLZoo/Mode که پاسخ ثابت دارند ولی suite باز با replay سطح‌به‌سطح ندارند، curriculum ما در CI نمی‌تواند خاموش silently خراب شود.

---

## ۳. رَمپ سختی ( Difficulty ramp )

| بازه | کمینه | بیشینه | تعداد | یکنواختی | یافته |
|---|---|---|---|---|---|
| فیلد `difficulty` صریح | ۲ | ۴ | ۹ از ۹۸ | — | فیلد اختیاری است؛ ۸۹ سطح سختی را از دنباله ارث می‌برند (`getLevelDifficulty`) |
| سختیِ مشتق‌شده از دنباله | ۱ | ۵ | ۹۸ | **غیریکنواخت** | `ddl`(۲) و `dml`(۲) در ترتیب رجیستری **بعد از** `window`(۵) می‌آیند؛ `capstone`/`reporting`/`dialects`/`debug`/`predict` پیش‌فرض ۳ می‌گیرند — یعنی capstone که سخت‌ترین بخش است برچسبی پایین‌تر از زیرکوئری/پنجره‌ای دارد |

**یافته‌های ساختاری:**
1. ترتیب آموزشی دنباله‌ها با برچسب سختی نمی‌خواند (DDL/DML عمداً دیرتر آموزش داده می‌شوند ولی برچسب ۲ دارند).
2. دنباله‌های واقعاً پیشرفته (capstone، reporting، triggers، modeling، dialects) برچسب ۳ یا کمتر می‌گیرند.
3. تنها ۹ سطح difficulty صریح دارند (joins-keys=2، reporting هر ۴ تا، triggers و modeling هر ۲ تا).

---

## ۴. جدول پوشش سیلابس (۳۵ موضوع)

راهنما: 🟢 کامل (به عمق انتظار رسیده) | 🟡 ناقص/کم‌عمق | 🔴 غایب

### لایه‌ی بیگینر (۸ موضوع — همه 🟢)

| موضوع | عمق انتظار | عمق رسیده | وضعیت | سطح/منبع |
|---|---|---|---|---|
| SELECT / projection | بیگینر | بیگینر+ | 🟢 | `intro-select-all`, `intro-select-columns` |
| WHERE / مقایسه | بیگینر | بیگینر+ | 🟢 | `intro-where` |
| عملگرهای منطقی AND/OR/NOT | بیگینر | بیگینر+ | 🟢 | `filters-and-or` |
| IN / BETWEEN / LIKE / IS NULL | بیگینر | بیگینر+ | 🟢 | `filters-in-between`, `filters-like-null`, `filters-not-like` |
| DISTINCT | بیگینر | بیگینر | 🟢 | `filters-distinct` |
| ORDER BY / LIMIT / OFFSET | بیگینر | بیگینر+ | 🟢 | `intro-order-limit`, `intro-offset` |
| توابع تجمیعی | بیگینر | بیگینر+ | 🟢 | `groups-count`, `groups-count-null` |
| GROUP BY / HAVING | میان‌به‌میان | میان‌به‌میان | 🟢 | `groups-multi`, `groups-having` |

### Joined‌ها (۴ موضوع — همه 🟢)

| موضوع | عمق انتظار | عمق رسیده | وضعیت | سطح/منبع |
|---|---|---|---|---|
| INNER/LEFT JOIN | میان‌به‌میان | میان‌به‌میان+ | 🟢 | `joins-inner`, `joins-left` + دیاگرام‌های بصری |
| کلید PK/FK و رابطه‌ی N:M | میان‌به‌میان | میان‌به‌میان+ | 🟢 | `joins-keys`, `joins-cardinality` |
| CROSS/SELF/RIGHT/FULL OUTER | پیشرفته | پیشرفته | 🟢 | `aj-cross`, `aj-self`, `aj-right`, `aj-full` |
| Anti-join و fan-out | پیشرفته | پیشرفته | 🟢 | `joins-antijoin`, `joins-fanout`, `debug-fanout-sum` |

### لایه‌ی میان‌به‌میان (۸ موضوع — ۷ 🟢 و ۱ 🟡)

| موضوع | عمق انتظار | عمق رسیده | وضعیت | شکاف |
|---|---|---|---|---|
| زیرکوئری‌ها (scalar/IN/EXISTS/derived) | میان‌به‌میان | میان‌به‌میان+ | 🟢 | — |
| CTE و CTE بازگشتی | پیشرفته | پیشرفته | 🟢 | `subq-cte`, `subq-recursive` |
| توابع پنجره‌ای پایه (RANK/running/LAG) | پیشرفته | پیشرفته | 🟢 | `win-rank`, `win-running`, `win-partition`, `win-laglead` |
| **Frames و توابع پیشرفته‌ی پنجره** | پیشرفته | متوسط | 🟡 | `win-movavg`, `win-ntile`, `win-firstvalue` هست؛ ولی `FRAME ... EXCLUDE`، `PERCENT_RANK`، `CUME_DIST` و کلوز `FILTER` به‌عنوان مفهوم آموزش‌دیده وجود ندارد |
| عملگرهای مجموعه‌ای | بیگینر | بیگینر+ | 🟢 | `set-union`, `set-union-all`, `set-intersect`, `set-except` + دیاگرام ون |
| نماها | میان‌به‌میان | میان‌به‌میان+ | 🟢 | `view-basic`, `view-join`, `view-materialized` |
| DDL | میان‌به‌میان | میان‌به‌میان+ | 🟢 | `ddl-create/alter/drop/types/constraints` |
| DML | میان‌به‌میان | میان‌به‌میان+ | 🟢 | `dml-insert/update/delete/upsert/returning/fk-cascade/select-first` |

### لایه‌ی پیشرفته (۱۰ موضوع — ۵ 🟢 و ۵ 🟡)

| موضوع | عمق انتظار | عمق رسیده | وضعیت | شکاف |
|---|---|---|---|---|
| الگوهای گزارش‌سازی | پیشرفته | پیشرفته | 🟢 | pivot شرطی، `GROUP_CONCAT`، keep-latest-per-group، رشد LAG — همگی با پاسخ جایگزینِ تأییدشده |
| Debug کوئری خراب | پیشرفته | پیشرفته | 🟢 | ۵ تله‌ی واقعی (=NULL، LEFT JOIN→INNER، NOT IN+NULL، fan-out، LIMIT بدون ORDER) — **منحصر‌به‌فرد** |
| Predict خروجی | پیشرفته | پیشرفته | 🟢 | حدس تعداد ردیف قبل از اجرا — **منحصر‌به‌فرد** |
| Query golf | پیشرفته | پیشرفته | 🟢 | par بر حسب statement — **منحصر‌به‌فرد** |
| Capstone طراحی schema | پیشرفته | پیشرفته | 🟢 | طراحی بلاگ از spec + گزارش N:M |
| **ایندکس و performance** | پیشرفته | متوسط رو به بالا | 🟡 | `perf-index/explain/composite/nostar/sargable` هست؛ ولی ANALYZE/آمار، الگوریتم‌های join (hash/merge/nested)، covering index و مدل هزینه آموزش داده نمی‌شود |
| **تراکنش و ACID** | پیشرفته | متوسط | 🟡 | BEGIN/COMMIT/ROLLBACK/atomicity هست؛ ولی با کانکشن تکی **isolation و concurrency عملی قابل نمایش نیست** (dirty read/phantom) |
| **Triggerها** | پیشرفته | بیگینرِ پیشرفته | 🟡 | فقط ۲ سطح و فقط AFTER INSERT؛ بدون AFTER UPDATE/DELETE، بدون `WHEN`، بدون تفاوت دیالکت |
| **نرمال‌سازی/مدل‌سازی** | پیشرفته | متوسط | 🟡 | فقط 3NF و ۲ سطح؛ بدون BCNF/4NF، بدون ERD واقعی، بدون trade-offهای denormalization |
| **تور دیالکت‌ها** | پیشرفته | سطح مقایسه‌ای | 🟡 | فقط ۳ سطح مقایسه‌ی نحوی؛ دست‌زدن واقعی به PostgreSQL/MySQL/T-SQL وجود ندارد |

### لایه‌ی حرفه‌ای (۵ موضوع — همه 🔴، خارج از سیلابس یک tutorial تعاملی)

| موضوع | چرا مهم است | رقیبی که دارد |
|---|---|---|
| کار عملی با DBMS واقعی (PostgreSQL/MySQL) | شغل واقعی روی سرور واقعی است، نه WASM | PG Exercises، Exercism SQL track |
| Concurrency و isolation levels عملی | درک قفل‌ها و جدول هم‌زمانی | PostgreSQL واقعی، کتاب *Designing Data-Intensive Applications* |
| امنیت: GRANT/roles/SQL injection | بخش بزرگی از SQL واقعی | PGExercises، دوره‌های امنیتی |
| Stored procedure / function / cursor | کدی که در دیتابیس اجرا می‌شود (trigger نیمه‌ای از آن است) | T-SQL/PL-SQL tutorials، PGExercises |
| JSON و SQL مدرن (JSON1، table functions، LATERAL) | نیاز روز ابزارهای داده | Mode (BigQuery)، PostgreSQL JSON |

### متریک‌های سرصفحه

```
۳۵ موضوع | 🟢 ۲۴ | 🟡 ۶ | 🔴 ۵
دست‌به‌دست  ۶۸٫۶٪  (۲۴/۳۵)
لمس‌شده     ۸۵٫۷٪  (۳۰/۳۵)
وزن‌دار     ۷۷٫۱٪  ((۲۴ + ۰٫۵×۶)/۳۵)
هدف ۸۵٪ وزن‌دار → شکاف ≈ ۲٫۸ امتیاز
      ≈ ۳ مورد 🟡→🟢 (مثلاً frames + indexes + transactions)
      یا ۲ مورد 🟡→🟢 + ۱ مورد حرفه‌ای 🔴→🟢
```

**Verdict سخت‌گیرانه:** «کامل از بیگینر تا ادونسد» نیست — شرط (ب) با ۵ 🔴 حرفه‌ای و شرط (ج) با ۶ 🟡 کم‌عمق نقض می‌شود. **اما** در داخل سیلابس اصلی SQL (همان چیزی که SQLBolt+Mode+LeetCode با هم پوشش می‌دهند) صفر موضوع غایب داریم.

---

## ۵. مقایسه با بهترین منابع موجود در اینترنت

(بر پایه‌ی دانش شناخته‌شده؛ بازیابی زنده در این نشست ممکن نشد)

| منبع | شکل | حجم | دیالکت | curriculum تأییدشده | چندزبانه | لایه‌ی پیشرفته |
|---|---|---|---|---|---|---|
| **LearnSQL (ما)** | levelهای تعاملی + موتور واقعی | ۹۸ | SQLite | ✅ suite باز با replay + گارد کاورسیلابس | ✅ fa/en/de با تست parity | index، تراکنش، trigger، 3NF، تور دیالکت، debug/predict/golf |
| SQLBolt | درس‌های تعاملی | ~۲۰ | SQLite | پاسخ ثابت، بدون suite | فقط EN | تا زیرکوئری متوقف می‌شود |
| SQLZoo | درس + آزمون | ~۴۰ | متعدد | جامعه‌محور، بدون CI | EN (+ترجمه‌های ناقص) | بخشی از window functions |
| Mode SQL Tutorial | روایی + کوئری اجراشدنی | ~۳۰ | Postgres/BigQuery | ندارد | فقط EN | window functions؛ بدون DDL/trigger |
| LeetCode SQL 50 / DataLemur / StrataScratch | بانک مسئله | ۵۰ تا ۳۰۰+ | schemaهای ثابت | تست مخفی هر مسئله | فقط EN | شکل مصاحبه؛ بدون آموزش DDL/index/trigger |
| sql-ex.ru | بانک مسئله | ~۲۰۰ | SQLite/Postgres | فقط پاسخ | فقط RU | تمرین bruteforce |
| PG Exercises / Exercism SQL | سرور واقعی | متوسط | PostgreSQL | منتورینگ/CI به‌ازای track | فقط EN | JSON، roles، سرور واقعی |
| کتاب‌ها (*Learning SQL*، *SQL Antipatterns*، *SQL in 10 Minutes*) | مطالعه | فصل‌ها | متعدد | — | ترجمه‌های متغیر | عمیق‌ترین تئوری |

---

## ۶. کجاها ما بهتریم (با شاهد)

1. **صحت مکانیکی‌آزمون‌شده‌ی curriculum.** ۴۷۴ تست؛ هر ۹۸ پاسخ‌نامه replay می‌شود؛ هر hint replay می‌شود؛ هر پاسخ جایگزین replay می‌شود؛ گارد کاورسیلابس تعداد و موضوعات را پین می‌کند. هیچ‌کدام از رقبا suite باز با این سختگیری ندارند. نتیجه: curriculum نمی‌تواند silent خراب شود.
2. **بصری‌سازی pipeline کوئری + شمارش ردیف هر مرحله.** نورافشانی مراحل FROM→JOIN→WHERE→GROUP→HAVING→SELECT→ORDER→LIMIT از SQL واقعی کاربر (با نادیده‌گرفتن کامنت و رشته) و بجِ ردیف‌های هر مرحله — fan-out و فیلترشدن به عدد دیده می‌شود. در هیچ منبع رایگانی معادل این را ندیدم؛ این آموزشِ «ترتیب منطقی اجرا» است، نه فقط نتیجه.
3. **سه‌زبانه‌ی fa/en/de با گارد.** تست parity کلید+placeholder، تست bidi، RTL واقعی، فونت self-hosted Vazirmatn. همه‌ی رقبای اصلی EN-only هستند. برای مخاطب فارسی‌زبان عملاً بی‌رقیبیم.
4. **آموزش شهودی منحصربه‌فرد:**
   - **Debug:** پنج کوئری خراب که اجرا می‌شوند ولی جواب غلط می‌دهند — تله‌هایی که حتی برنامه‌نویسان باتجربه در آن می‌افتند.
   - **Predict:** حدس تعداد ردیف قبل از اجرا — ذهن را وادار به شبیه‌سازی mental execution می‌کند.
   - **Query golf:** بهینه‌سازی تعداد statement نسبت به par — انگیزه‌ی نوشتن کوئری کوتاه‌تر.
5. **پوشش تولید-نزدیک فراتر از سقف رقبا:** index/EXPLAIN/sargability، تراکنش/ACID، trigger، نرمال‌سازی 3NF، تور دیالکت، الگوهای گزارش‌سازی واقعی (pivot، dedup، growth). SQLBolt تا زیرکوئری می‌رود؛ Mode و LeetCode این لایه‌ها را interactive آموزش نمی‌دهند.
6. **حلقه‌ی گیمیفیکیشن کامل به سبک learnGitBranching:** goal-lock با هايلايت سلول‌به‌سلول، جشن حل، undo واقعی، sandbox آزاد، متا-دستورات، open-transaction banner، validation قبل از اجرا.
7. **بدون نصب و آفلاین:** فقط `npm install`؛ موتور SQLite داخل مرورگر؛ بعد از لود assetها هیچ شبکه‌ای لازم نیست. در برابر PGExercises/Exercism/LeetCode که حساب و سرور می‌خواهند، مزیت واقعی است.

---

## ۷. چه چیزهایی کم داریم (به ترتیب اهمیت)

1. **حجم بانک مسئله بعد از دوره.** ۹۸ سطح با capstone تمام می‌شود؛ learner برای تمرین بی‌حدوسر جای ندارد. LeetCode ۵۰، DataLemur ~۱۵۰+، sql-ex ~۲۰۰ مسئله دارند. راه‌حل: حالت «چالش sandbox» با seedهای تصادفی یا دنباله‌ی مسئله.
2. **دیالکت واقعی.** فقط SQLite؛ تور دیالکت ۳ سطح مقایسه‌ی نحوی است، نه تمرین واقعی. PGExercises و Mode با PostgreSQL/BigQuery (JSON، QUALIFY، CTEهای سنگین تحلیلی).
3. **لایه‌ی حرفه‌ای غایب (۵ 🔴):** concurrency/isolation عملی (کانکشن تکی ⇒ dirty read و phantom قابل نمایش نیست)، stored procedure، امنیت/GRANT/SQL injection، JSON/SQL مدرن. اینها شکاف اصلی ما با منابع job-ready هستند.
4. **عمق کم‌رسیده در ۶ موضوع 🟡:** frames پنجره‌ای (بدون EXCLUDE/PERCENT_RANK/CUME_DIST/FILTER)، tuning فراتر از EXPLAIN QUERY PLAN (بدون ANALYZE و الگوریتم join)، تراکنش (بدون isolation)، trigger (فقط INSERT، ۲ سطح)، نرمال‌سازی (فقط 3NF، ۲ سطح)، دیالکت (فقط مقایسه).
5. **ناهمخوانی رَمپ سختی.** ۸۹ سطح بدون difficulty صریح؛ ترتیب دنباله‌ها با برچسب نمی‌خواند؛ capstone برچسب ۳ دارد در حالی که سخت‌ترین بخش است.
6. **فرسودگی مستندات README.** بولت features هنوز «۱۸ دنباله» می‌گوید (۲۱ است)؛ roadmap مواردی را فهرست می‌کند که قبلاً shipping شده‌اند (NOT LIKE، DISTINCT، right/full joins، دیالوگ‌های فارسی)؛ مثال level-format هنوز شکل قدیمی رشته‌ی تخت است نه سه‌زبانه‌ی فعلی.
7. **لایه‌ی جامعه/بحث.** LeetCode و SQLZoo بخش discussion و راه‌حل‌های کاربران دارند؛ ما offline-first هستیم و این را عمداً نداریم — پذیرفتنی، ولی باید آگاهانه باشد.

---

## ۸. یافته‌ها به ترتیب شدت

| # | شدت | یافته |
|---|---|---|
| ۱ | 🔴 بالا | ۶ موضوع کم‌عمق 🟡 در لایه‌ی پیشرفته/میان‌به‌میان (frames، perf، tx، trigger، modeling، dialects) |
| ۲ | 🔴 بالا | ۵ موضوع حرفه‌ای 🔴 — بزرگترین شکاف با منابع job-readiness |
| ۳ | 🟠 متوسط-بالا | نبود بانک مسئله‌ی بی‌پایان بعد از capstone |
| ۴ | 🟠 متوسط | ناهمخوانی difficulty با ترتیب آموزشی و با سختی واقعی capstone/reporting |
| ۵ | 🟡 کم | فرسودگی README (تعداد دنباله، roadmap، مثال فرمت level) |
| ۶ | ⚪ آرایشی | نبود لایه‌ی discussion (تصمیم طراحی) |

---

## ۹. اقدامات بعدی پیشنهادی (اعمال نشده — فقط گزارش)

1. **۲–۳ سطح جدید window:** `FRAME ... EXCLUDE`، `PERCENT_RANK`/`CUME_DIST`، کلوز `FILTER` → بستن 🟡 frames.
2. **دموی isolation:** اگر موتور بتواند دو نمونه‌ی sql.js نگه دارد، دمو با کانکشن دوم؛ وگرنه لول‌های دیالوگِ «تئوری isolation» + مستندسازی محدودیت کانکشن تکی.
3. **توسعه‌ی triggerها:** AFTER UPDATE و AFTER DELETE + `WHEN` (۲ سطح)؛ **توسعه‌ی modeling:** BCNF و trade-offهای denormalization (۱–۲ سطح).
4. **حالت بانک مسئله:** دنباله‌ی «چالش» یا چالش‌های sandbox با seed تصادفی و goal تولیدشده — بدون تورم مسیر هدایت‌شده.
5. **اصلاح difficulty:** یا difficulty صریح روی هر ۹۸ سطح، یا بازچینی رجیستری تا برچسب با آموزش بخواند؛ capstone/reporting بالای ۳.
6. **رفع فرسودگی README:** ۱۸→۲۱، به‌روزرسانی roadmap، مثال فرمت سه‌زبانه.
7. **تکرار مقایسه‌ی اینترنتی با دسترسی زنده وب** وقتی اعتبارنامه‌ی provider اصلاح شد — جدول بخش ۵ دانش‌محور است، نه freshly fetched.

---

## ۱۰. تعهد صداقتی

- هر ردیف چک‌لیست منبع دارد: سیلابس اصلی = پژوهش استاندارد دامنه؛ لایه‌ی پیشرفته = *SQL Antipatterns* و *Learning SQL*؛ لایه‌ی حرفه‌ای = شکاف در برابر PGExercises/Exercism/Mode.
- تفکیک «اجرا کردم» از «خواندم»: بخش ۲ کاملاً اجرا شده (`vitest run`)؛ بخش‌های ۵ به بعد خواندن کد + دانش منابع بیرونی است.
- هیچ موضوع، سطح یادرصدی از itself ساخته نشده؛ همه از کد و تست‌های واقعی استخراج شده‌اند.
- سند کاورسیلابس قدیمی کپی نشده — `coverage.test.ts` دوباره ممیزی شد.
