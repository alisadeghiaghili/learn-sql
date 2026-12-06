/**
 * Friendly SQL error explanations (issue C5).
 *
 * Raw SQLite messages (`no such column: London`, `near "SELEC": syntax error`)
 * are terse and engine-specific. This module maps the common ones to a short,
 * plain explanation in fa/en/de, plus an optional hint with an example, while
 * the UI keeps the raw message visible underneath for honesty.
 *
 * The message formats below were verified against the sql.js engine this app
 * ships (SQLite 3.49), not guessed.
 */

import type { Locale } from '../i18n';

export interface FriendlyError {
  /** Short, plain-language headline. */
  title: string;
  /** Optional extra guidance / example. */
  hint?: string;
}

interface Rule {
  /** Matches the raw SQLite message. */
  re: RegExp;
  /** Capture group holding the offending name (default 1). */
  group?: number;
  title: Record<Locale, string>;
  hint?: Record<Locale, string>;
}

const RULES: Rule[] = [
  {
    re: /no such column:\s*(.+)/i,
    title: {
      fa: 'ستون «{name}» وجود ندارد',
      en: 'No column named "{name}"',
      de: 'Spalte „{name}" existiert nicht',
    },
    hint: {
      fa: 'املا را چک کنید یا مطمئن شوید این ستون در جدولی که کوئری زده‌اید وجود دارد.',
      en: 'Check the spelling, or make sure the column exists in the table you queried.',
      de: 'Prüfe die Schreibweise oder ob die Spalte in der abgefragten Tabelle existiert.',
    },
  },
  {
    re: /no such table:\s*(.+)/i,
    title: {
      fa: 'جدول «{name}» وجود ندارد',
      en: 'No table named "{name}"',
      de: 'Tabelle „{name}" existiert nicht',
    },
    hint: {
      fa: 'نام جدول را چک کنید؛ شاید هنوز ساخته نشده یا غلط تایپ شده است.',
      en: 'Check the table name — it may not exist yet or be misspelled.',
      de: 'Prüfe den Namen der Tabelle — existiert sie vielleicht noch nicht oder ist sie falsch geschrieben?',
    },
  },
  {
    re: /no such function:\s*(.+)/i,
    title: {
      fa: 'تابع «{name}» در SQLite شناخته نشده',
      en: 'SQLite has no function "{name}"',
      de: 'SQLite kennt keine Funktion „{name}"',
    },
    hint: {
      fa: 'این تابع یا غلط تایپ شده، یا مخصوص یک موتور دیگر است و در SQLite وجود ندارد.',
      en: 'It may be misspelled, specific to another database, or simply not exist in SQLite.',
      de: 'Möglicherweise falsch geschrieben, spezifisch für eine andere Datenbank, oder in SQLite nicht vorhanden.',
    },
  },
  {
    re: /ambiguous column name:\s*(.+)/i,
    title: {
      fa: 'ستون «{name}» مبهم است',
      en: 'Ambiguous column "{name}"',
      de: 'Mehrdeutige Spalte „{name}"',
    },
    hint: {
      fa: 'بیش از یک جدول این ستون را دارد؛ آن را با نام جدول محدود کنید (مثلاً `t.{name}`).',
      en: 'More than one table has this column; qualify it with the table name (e.g. `t.{name}`).',
      de: 'Mehr als eine Tabelle hat diese Spalte; qualifiziere sie mit dem Tabellennamen (z. B. `t.{name}`).',
    },
  },
  {
    re: /UNIQUE constraint failed:\s*(.+)/i,
    title: {
      fa: 'مقدار تکراری: «{name}» باید یکتا باشد',
      en: 'Duplicate value: "{name}" must be unique',
      de: 'Doppelter Wert: „{name}" muss eindeutig sein',
    },
    hint: {
      fa: 'قید UNIQUE رد شد؛ ردیفی با این مقدار از قبل وجود دارد.',
      en: 'A row with this value already exists (UNIQUE constraint).',
      de: 'Eine Zeile mit diesem Wert existiert bereits (UNIQUE-Bedingung).',
    },
  },
  {
    re: /NOT NULL constraint failed:\s*(.+)/i,
    title: {
      fa: '«{name}» نمی‌تواند NULL باشد',
      en: '"{name}" cannot be NULL',
      de: '„{name}" darf nicht NULL sein',
    },
    hint: {
      fa: 'این ستون NOT NULL است؛ مقدارِ غیر تهی به آن بدهید.',
      en: 'This column is NOT NULL; provide a value.',
      de: 'Diese Spalte ist NOT NULL; gib einen Wert an.',
    },
  },
  {
    re: /FOREIGN KEY constraint failed/i,
    title: {
      fa: 'نقض کلید خارجی',
      en: 'Foreign key violation',
      de: 'Fremdschlüsselverletzung',
    },
    hint: {
      fa: 'مقداری که وارد می‌کنید به ردیفی اشاره دارد که وجود ندارد.',
      en: 'The value references a row that does not exist.',
      de: 'Der Wert verweist auf eine Zeile, die nicht existiert.',
    },
  },
  {
    re: /CHECK constraint failed/i,
    title: {
      fa: 'نقض قید CHECK',
      en: 'CHECK constraint violated',
      de: 'CHECK-Bedingung verletzt',
    },
    hint: {
      fa: 'مقدار از شرط CHECK که برای این ستون تعریف شده رد می‌شود.',
      en: "The value fails the table's CHECK condition.",
      de: 'Der Wert erfüllt die CHECK-Bedingung der Tabelle nicht.',
    },
  },
  {
    re: /cannot start a transaction within a transaction/i,
    title: {
      fa: 'یک تراکنش از قبل باز است',
      en: 'A transaction is already open',
      de: 'Eine Transaktion ist bereits offen',
    },
    hint: {
      fa: 'با `ROLLBACK;` تراکنش باز را ببندید یا با `COMMIT;` ذخیره‌اش کنید، سپس دوباره `BEGIN;` بزنید.',
      en: 'Run `ROLLBACK;` to close it or `COMMIT;` to save it, then start a new `BEGIN;`.',
      de: 'Führe `ROLLBACK;` aus, um sie zu schließen, oder `COMMIT;` zum Speichern, und starte dann ein neues `BEGIN;`.',
    },
  },
  {
    re: /table\s+(.+?)\s+already exists/i,
    title: {
      fa: 'جدول «{name}» از قبل وجود دارد',
      en: 'Table "{name}" already exists',
      de: 'Tabelle „{name}" existiert bereits',
    },
    hint: {
      fa: 'نام دیگری انتخاب کنید یا ابتدا جدول را با `DROP TABLE` حذف کنید.',
      en: 'Pick another name, or DROP the table first.',
      de: 'Wähle einen anderen Namen oder lösche die Tabelle zuerst mit `DROP TABLE`.',
    },
  },
  {
    re: /near "(.+?)":\s*syntax error/i,
    title: {
      fa: 'خطای سینتکس نزدیک «{name}»',
      en: 'Syntax error near "{name}"',
      de: 'Syntaxfehler in der Nähe von „{name}"',
    },
    hint: {
      fa: 'این قسمت SQL معتبر نیست؛ Around آن را بررسی کنید — نقل‌قول‌ها، کاماها و کلیدواژه‌ها.',
      en: 'The statement is not valid SQL here; check around this spot — quotes, commas, and keywords.',
      de: 'Die Anweisung ist hier kein gültiges SQL; prüfe die Umgebung — Anführungszeichen, Kommas und Schlüsselwörter.',
    },
  },
  {
    re: /incomplete input/i,
    title: {
      fa: 'دستور ناتمام است',
      en: 'Incomplete input',
      de: 'Unvollständige Eingabe',
    },
    hint: {
      fa: 'چیزی بسته نشده — یک پرانتز، نقل‌قول یا کلیدواژه؛ انتهای کوئری را کامل کنید.',
      en: 'Something is unclosed — a parenthesis, quote, or keyword; complete the end of the query.',
      de: 'Etwas ist nicht geschlossen — eine Klammer, ein Anführungszeichen oder ein Schlüsselwort; vervollständige das Ende der Abfrage.',
    },
  },
  {
    re: /unrecognized token:\s*"?([^"]+)"?/i,
    title: {
      fa: 'توکن ناشناخته: «{name}»',
      en: 'Unrecognized token: "{name}"',
      de: 'Unbekanntes Token: „{name}"',
    },
    hint: {
      fa: 'موتور این کلمه را نمی‌شناسد؛ املا یا ساختار جمله را بررسی کنید.',
      en: 'The engine does not recognize this word; check spelling or sentence structure.',
      de: 'Die Engine erkennt dieses Wort nicht; prüfe Schreibweise oder Satzbau.',
    },
  },
  {
    re: /misuse of aggregate|aggregate functions are not allowed/i,
    title: {
      fa: 'تابع تجمیعی در جای اشتباه استفاده شده',
      en: 'Aggregate function used in the wrong place',
      de: 'Aggregatfunktion am falschen Ort verwendet',
    },
    hint: {
      fa: 'توابعی مثل `SUM`/`COUNT` را نمی‌توان در `WHERE` یا `GROUP BY` به کار برد؛ برای فیلتر گروه‌ها `HAVING` بنویسید.',
      en: 'Aggregates like `SUM`/`COUNT` cannot be used in `WHERE` or `GROUP BY`; use `HAVING` to filter groups.',
      de: 'Aggregte wie `SUM`/`COUNT` können nicht in `WHERE` oder `GROUP BY` verwendet werden; verwende `HAVING`, um Gruppen zu filtern.',
    },
  },
];

/**
 * Map a raw SQLite error message to a friendly, localized explanation.
 * Returns `null` when no rule matches, so the caller can show the raw message.
 */
export function explainSqlError(message: string, locale: Locale): FriendlyError | null {
  for (const rule of RULES) {
    const m = rule.re.exec(message);
    if (!m) continue;
    const name = (m[rule.group ?? 1] ?? '').trim();
    const fill = (s: string) => s.replaceAll('{name}', name);
    return {
      title: fill(rule.title[locale] ?? rule.title.en),
      hint: rule.hint ? fill(rule.hint[locale] ?? rule.hint.en) : undefined,
    };
  }
  return null;
}
