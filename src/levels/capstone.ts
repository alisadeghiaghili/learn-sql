/**
 * Capstone sequence — design a schema from scratch, then answer business
 * questions against it. Ties together DDL, joins, aggregation, NULL-aware
 * COUNT, and junction tables in one realistic blog domain.
 */

import type { Level } from './types';

export const blogSchemaDef = `
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE
);

CREATE TABLE posts (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE comments (
  id INTEGER PRIMARY KEY,
  post_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  body TEXT NOT NULL,
  FOREIGN KEY (post_id) REFERENCES posts(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE tags (
  id INTEGER PRIMARY KEY,
  name TEXT UNIQUE
);

CREATE TABLE post_tags (
  post_id INTEGER NOT NULL,
  tag_id INTEGER NOT NULL,
  PRIMARY KEY (post_id, tag_id),
  FOREIGN KEY (post_id) REFERENCES posts(id),
  FOREIGN KEY (tag_id) REFERENCES tags(id)
);
`;

export const blogSeed = `
INSERT INTO users (id, name, email) VALUES
  (1, 'Ada Lovelace', 'ada@example.com'),
  (2, 'Alan Turing', 'alan@example.com'),
  (3, 'Grace Hopper', 'grace@example.com');

INSERT INTO posts (id, user_id, title, created_at) VALUES
  (1, 1, 'On Nodes', '2024-01-10'),
  (2, 1, 'On Edges', '2024-02-11'),
  (3, 2, 'On Graphs', '2024-03-12'),
  (4, 3, 'On Colors', '2024-04-13'),
  (5, 2, 'On Machines', '2024-05-14');

INSERT INTO comments (id, post_id, user_id, body) VALUES
  (1, 1, 2, 'nice'),
  (2, 1, 3, 'thanks'),
  (3, 1, 3, 're'),
  (4, 3, 1, 'good'),
  (5, 4, 2, 'ok'),
  (6, 5, 3, 'hmm');

INSERT INTO tags (id, name) VALUES
  (1, 'sql'),
  (2, 'graphs'),
  (3, 'nodes'),
  (4, 'color');

INSERT INTO post_tags (post_id, tag_id) VALUES
  (1, 1),
  (1, 3),
  (2, 1),
  (2, 3),
  (3, 2),
  (4, 4),
  (5, 1);
`;

/**
 * C1 — design the schema from a written spec (schema goal).
 */
export const capstoneSchema: Level = {
  id: 'capstone-schema',
  name: {
    fa: 'کپستون ۱: طراحی schema بلاگ از صفر',
    en: 'Capstone 1: design the blog schema from scratch',
    de: 'Abschlussprojekt 1: das Blog-Schema von Grund auf entwerfen',
  },
  hint: {
    fa: 'پنج جدول را با `CREATE TABLE` بسازید: `users`، `posts`، `comments`، `tags` و `post_tags` (جدول واسط با کلید مرکب `PRIMARY KEY (post_id, tag_id)`).',
    en: 'Create the five tables with `CREATE TABLE`: `users`, `posts`, `comments`, `tags`, and `post_tags` (the junction with composite `PRIMARY KEY (post_id, tag_id)`).',
    de: 'Erstellen Sie die fünf Tabellen mit `CREATE TABLE`: `users`, `posts`, `comments`, `tags` und `post_tags` (die Verknüpfung mit zusammengesetztem `PRIMARY KEY (post_id, tag_id)`).',
  },
  schema: '',
  seed: '',
  solution: blogSchemaDef,
  golfPar: 5,
  difficulty: 5,
  goal: {
    type: 'schema',
    tables: ['users', 'posts', 'comments', 'tags', 'post_tags'],
    columns: {
      users: ['id', 'name', 'email'],
      posts: ['id', 'user_id', 'title', 'created_at'],
      comments: ['id', 'post_id', 'user_id', 'body'],
      tags: ['id', 'name'],
      post_tags: ['post_id', 'tag_id'],
    },
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## پروژهٔ پایانی: از Spec تا Schema',
          'تا اینجا schema ها را *خوانده‌اید*؛ حالا نوبت شماست که طراح شوید. مشخصات محصول — «یک وبلاگ با کاربران، پست‌ها، نظرات و برچسب‌ها» — این جداول را می‌خواهد:',
          '- `users(id, name, email)` — ایمیل یکتا.',
          '- `posts(id, user_id, title, created_at)` — هر پست یک نویسنده دارد (۱:N به users).',
          '- `comments(id, post_id, user_id, body)` — هر نظر روی یک پست و توسط یک کاربر (دو FK).',
          '- `tags(id, name)` — نام یکتا.',
          '- `post_tags(post_id, tag_id)` — جدول واسط N:M بین پست و برچسب؛ کلید مرکب، هر جفت فقط یک‌بار.',
          '> 💡 قیود را فراموش نکنید: NOT NULLها، UNIQUEها و FOREIGN KEYها — همان‌هایی که در sequence های DDL/DML یاد گرفتید اینجا به کار محصول تبدیل می‌شوند.',
        ],
        en: [
          '## The capstone: from spec to schema',
          'So far you have *read* schemas; now it is your turn to design one. The product spec — "a blog with users, posts, comments and tags" — asks for these tables:',
          '- `users(id, name, email)` — email unique.',
          '- `posts(id, user_id, title, created_at)` — each post has one author (1:N to users).',
          '- `comments(id, post_id, user_id, body)` — each comment sits on one post by one user (two FKs).',
          '- `tags(id, name)` — unique name.',
          '- `post_tags(post_id, tag_id)` — the N:M junction between posts and tags; composite key, each pair once.',
          '> 💡 Do not forget the constraints: NOT NULLs, UNIQUEs and FOREIGN KEYs — the same ones from the DDL/DML sequences, now doing product work.',
        ],
        de: [
          '## Das Abschlussprojekt: von Spec zu Schema',
          'Bisher haben Sie Schemas *gelesen*; jetzt sind Sie dran am Entwerfen. Die Produktspezifikation — „ein Blog mit Benutzern, Beiträgen, Kommentaren und Tags“ — verlangt diese Tabellen:',
          '- `users(id, name, email)` — E-Mail eindeutig.',
          '- `posts(id, user_id, title, created_at)` — jeder Beitrag hat einen Autor (1:N zu users).',
          '- `comments(id, post_id, user_id, body)` — jeder Kommentar sitzt an einem Beitrag von einem Benutzer (zwei FKs).',
          '- `tags(id, name)` — eindeutiger Name.',
          '- `post_tags(post_id, tag_id)` — die N:M-Verknüpfung zwischen Beiträgen und Tags; zusammengesetzter Schlüssel, jedes Paar nur einmal.',
          '> 💡 Denken Sie an die Bedingungen: NOT NULL, UNIQUE und FOREIGN KEY — dieselben aus den DDL/DML-Sequenzen, jetzt mit Produktauftrag.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'هر پنج جدول را با ستون‌ها و قیود بالا بسازید (پایگاه خالی است؛ چیزی برای seed کردن نیست).'],
        en: ['## Challenge Objective', 'Create all five tables with the columns and constraints above (the database is empty; there is nothing to seed).'],
        de: ['## Ziel der Übung', 'Erstellen Sie alle fünf Tabellen mit den Spalten und Bedingungen oben (die Datenbank ist leer; nichts zu seeden).'],
      },
    },
  ],
};

/**
 * C2 — the author report: posts with author and comment count, where the
 * LEFT JOIN + COUNT(col) pattern keeps zero-comment posts alive.
 */
export const capstoneReport: Level = {
  id: 'capstone-report',
  name: {
    fa: 'کپستون ۲: گزارش نویسنده و تعداد نظرات',
    en: 'Capstone 2: the author & comment-count report',
    de: 'Abschlussprojekt 2: Autoren- und Kommentarbericht',
  },
  hint: {
    fa: '`posts` را به `users` جوین کنید و به `comments` با **LEFT JOIN** (پستِ بدون نظر باید بماند!)؛ بعد `COUNT(comments.id)` — نه `COUNT(*)` — و GROUP BY روی پست.',
    en: 'Join `posts` to `users`, and to `comments` with a **LEFT JOIN** (zero-comment posts must survive!); then `COUNT(comments.id)` — not `COUNT(*)` — grouping per post.',
    de: 'Verlinken Sie `posts` mit `users` und mit `comments` per **LEFT JOIN** (Beiträge ohne Kommentare müssen überleben!); dann `COUNT(comments.id)` — nicht `COUNT(*)` — und pro Beitrag gruppieren.',
  },
  schema: blogSchemaDef,
  seed: blogSeed,
  solution: `SELECT posts.title, users.name AS author, COUNT(comments.id) AS comments
FROM posts
JOIN users ON users.id = posts.user_id
LEFT JOIN comments ON comments.post_id = posts.id
GROUP BY posts.id, posts.title, users.name;`,
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['title', 'author', 'comments'],
    rows: [
      ['On Nodes', 'Ada Lovelace', 3],
      ['On Edges', 'Ada Lovelace', 0],
      ['On Graphs', 'Alan Turing', 1],
      ['On Colors', 'Grace Hopper', 1],
      ['On Machines', 'Alan Turing', 1],
    ],
    orderMatters: false,
    requires: ['select'],
  },
  altSolutions: [
    {
      note: {
        fa: 'شمارش نظرات با زیرکوئری همبسته به‌جای LEFT JOIN: هر پست شمارش نظراتش را جداگانه می‌گیرد — پست بدون نظر خودبه‌خود صفر می‌شود و تلهٔ `COUNT(*)` در برابر NULL این‌جا اصلاً مطرح نیست.',
        en: 'Counting comments with a correlated subquery instead of a LEFT JOIN: each post fetches its own comment count — zero-comment posts naturally score 0, and the `COUNT(*)` vs NULL trap simply does not arise here.',
        de: 'Kommentarzahlung per korrelierter Subquery statt per LEFT JOIN: jeder Beitrag holt seine eigene Kommentarzahl — Beiträge ohne Kommentar ergeben natürlich 0, und die `COUNT(*)`/NULL-Falle entsteht hier einfach nicht.',
      },
      sql: `SELECT posts.title, users.name AS author,
       (SELECT COUNT(*) FROM comments c WHERE c.post_id = posts.id) AS comments
FROM posts
JOIN users ON users.id = posts.user_id;`,
    },
  ],
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## سه مفهوم در یک کوئری',
          'این گزارش سه تلهٔ دوره را یک‌جا دارد:',
          '1. **JOIN چندجدولی**: posts→users برای نام نویسنده.',
          '2. **LEFT JOIN برای صفرها**: پست «On Edges» هیچ نظری ندارد؛ با INNER JOIN از گزارش *حذف* می‌شد. باید بماند و صفر بشمارد.',
          '3. **COUNT(comments.id) نه COUNT(*)**: بعد از LEFT JOIN، ردیف‌های بدون نظر ستون‌های راست NULL دارند؛ `COUNT(*)` آن ردیفِ NULL را ۱ می‌شمارد و به‌جای صفر، ۱ می‌دهد! `COUNT(ستونِ سمت راست)`NULLها را رد می‌کند.',
        ],
        en: [
          '## Three course concepts in one query',
          'This report combines three traps from the course:',
          '1. **Multi-table JOIN**: posts→users for the author name.',
          '2. **LEFT JOIN for zeros**: the post "On Edges" has no comments; an INNER JOIN would *drop* it from the report. It must survive and count zero.',
          '3. **COUNT(comments.id), not COUNT(*)**: after a LEFT JOIN, comment-less rows carry NULL on the right; `COUNT(*)` counts that NULL row as 1, giving 1 instead of 0! `COUNT(right-side column)` skips NULLs.',
        ],
        de: [
          '## Drei Kurskonzepte in einer Abfrage',
          'Dieser Bericht kombiniert drei Fallen aus dem Kurs:',
          '1. **Mehrschichtiger JOIN**: posts→users für den Autorennamen.',
          '2. **LEFT JOIN für Nullen**: der Beitrag „On Edges“ hat keine Kommentare; ein INNER JOIN würde ihn *verwerfen*. Er muss überleben und null zählen.',
          '3. **COUNT(comments.id), nicht COUNT(*)**: nach dem LEFT JOIN tragen Zeilen ohne Kommentare rechts NULL; `COUNT(*)` zählt diese NULL-Zeile als 1 — also 1 statt 0! `COUNT(rechte Spalte)` überspringt NULLs.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'برای هر پست: عنوان (`title`)، نام نویسنده (`author`) و تعداد نظرات (`comments`) را برگردانید — پست‌های بدون نظر هم با صفر ظاهر شوند.'],
        en: ['## Challenge Objective', 'For every post return the title, the author name (`author`), and the comment count (`comments`) — zero-comment posts appear with 0.'],
        de: ['## Ziel der Übung', 'Gib pro Beitrag den Titel, den Autorennamen (`author`) und die Kommentarzahl (`comments`) zurück — Beiträge ohne Kommentar erscheinen mit 0.'],
      },
    },
  ],
};

/**
 * C3 — the N:M junction in the wild: posts per tag.
 */
export const capstoneTags: Level = {
  id: 'capstone-tags',
  name: {
    fa: 'کپستون ۳: برچسب‌ها و تعداد پست‌هایشان',
    en: 'Capstone 3: tags and their post counts',
    de: 'Abschlussprojekt 3: Tags und ihre Beitragszahlen',
  },
  hint: {
    fa: 'جدول واسط `post_tags` را به `tags` جوین کنید و به‌ازای هر برچسب ردیف‌های junction را بشمارید (`COUNT(post_tags.post_id)`).',
    en: 'Join the `post_tags` junction to `tags` and count the junction rows per tag (`COUNT(post_tags.post_id)`).',
    de: 'Verlinken Sie die Verknüpfungstabelle `post_tags` mit `tags` und zählen Sie pro Tag die Verknüpfungszeilen (`COUNT(post_tags.post_id)`).',
  },
  schema: blogSchemaDef,
  seed: blogSeed,
  solution: `SELECT tags.name AS tag, COUNT(post_tags.post_id) AS post_count
FROM tags
JOIN post_tags ON post_tags.tag_id = tags.id
GROUP BY tags.name;`,
  golfPar: 1,
  difficulty: 4,
  goal: {
    type: 'result',
    columns: ['tag', 'post_count'],
    rows: [
      ['sql', 3],
      ['nodes', 2],
      ['color', 1],
      ['graphs', 1],
    ],
    orderMatters: false,
    requires: ['select'],
  },
  startDialog: [
    {
      type: 'modal',
      markdowns: {
        fa: [
          '## جدول واسط در عمل',
          'رابطهٔ «پست ↔ برچسب» چندبه‌چند است و فقط از راه `post_tags` خوانده می‌شود: هر ردیف junction یعنی «این برچسب، روی این پست». پس «تعداد پست‌های یک برچسب» = «تعداد ردیف‌های junction آن برچسب».',
          '> 💡 الگوی کلی: برای هر سؤال N:M، اول جدول واسط را پیدا کنید، بعد یک طرف را جوین و طرف دیگر را GROUP BY کنید. برچسبی که هیچ پستی ندارد در این کوئری ظاهر نمی‌شود (INNER JOIN) — اگر باید ظاهر شود، LEFT JOIN از `tags` شروع کنید.',
        ],
        en: [
          '## The junction table in the wild',
          'The "post ↔ tag" relation is many-to-many and is read only through `post_tags`: each junction row means "this tag, on this post". So "how many posts a tag has" = "how many junction rows that tag has".',
          '> 💡 General pattern: for any N:M question, find the junction table, join one side, GROUP BY the other. A tag with no posts does not appear here (INNER JOIN) — start from `tags` with a LEFT JOIN if it must.',
        ],
        de: [
          '## Die Verknüpfungstabelle in der Praxis',
          'Die Beziehung „Beitrag ↔ Tag“ ist viele-zu-viele und wird nur über `post_tags` gelesen: Jede Verknüpfungszeile bedeutet „dieses Tag, auf diesem Beitrag“. Also „Wie viele Beiträge ein Tag hat“ = „Wie viele Verknüpfungszeilen dieses Tag hat“.',
          '> 💡 Allgemeines Muster: Für jede N:M-Frage die Verknüpfungstabelle finden, eine Seite joinen, die andere GROUP BY. Ein Tag ohne Beiträge erscheint hier nicht (INNER JOIN) — von `tags` aus mit LEFT JOIN beginnen, wenn er erscheinen muss.',
        ],
      },
    },
    {
      type: 'modal',
      markdowns: {
        fa: ['## مأموریت این مرحله', 'به‌ازای هر برچسب تعداد پست‌هایش را با نام ستون `tag` و `post_count` برگردانید.'],
        en: ['## Challenge Objective', 'For each tag return its post count with the column names `tag` and `post_count`.'],
        de: ['## Ziel der Übung', 'Gib pro Tag die Anzahl seiner Beiträge mit den Spaltennamen `tag` und `post_count` zurück.'],
      },
    },
  ],
};

export const capstoneLevels: Level[] = [capstoneSchema, capstoneReport, capstoneTags];