/**
 * Rich SQL Editor component with:
 * 1. Syntax highlighting overlay (keywords, functions, tables, columns, strings, numbers, comments).
 * 2. SSMS-style IntelliSense autocompletion popup with table/column/keyword icons and doc details.
 * 3. Automatic SQL keyword auto-casing on typing space/enter/semicolon.
 * 4. Caret position tracking and scroll synchronization.
 */

import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { TableInfo } from '../engine/types';
import {
  autoFormatSqlCasing,
  buildCandidates,
  completeToken,
  getSuggestions,
  type SuggestionItem,
} from '../autocomplete';
import { type Locale, t } from '../i18n';
import { DEFAULT_LOCALE } from '../defaultLocale';
import { highlightSqlToHtml } from '../syntax';
import type { Dialect } from '../engine/dialects';

export interface SqlEditorHandle {
  insertText: (text: string, options?: { cursorOffset?: number; smartSpace?: boolean }) => void;
  triggerComplete: () => void;
  focus: () => void;
}

interface SqlEditorProps {
  value: string;
  onChange: (val: string) => void;
  onRun: () => void;
  tables: TableInfo[];
  placeholder?: string;
  className?: string;
  locale?: Locale;
  /** Executed queries for up/down-arrow history navigation (#60). */
  history?: string[];
  /** Active SQL dialect (roadmap R16): drives dialect-aware IntelliSense. */
  dialect?: Dialect;
}

const QUICK_CHIPS: {
  label: string;
  insert: string;
  cursorOffset?: number;
  smartSpace?: boolean;
}[] = [
  { label: 'SELECT', insert: 'SELECT ', smartSpace: true },
  { label: 'FROM', insert: 'FROM ', smartSpace: true },
  { label: 'WHERE', insert: 'WHERE ', smartSpace: true },
  { label: '*', insert: '*', smartSpace: true },
  { label: 'AND', insert: 'AND ', smartSpace: true },
  { label: 'OR', insert: 'OR ', smartSpace: true },
  { label: 'JOIN', insert: 'JOIN ', smartSpace: true },
  { label: 'ON', insert: 'ON ', smartSpace: true },
  { label: 'GROUP BY', insert: 'GROUP BY ', smartSpace: true },
  { label: 'ORDER BY', insert: 'ORDER BY ', smartSpace: true },
  { label: 'LIMIT', insert: 'LIMIT ', smartSpace: true },
  { label: '=', insert: ' = ' },
  { label: ',', insert: ', ' },
  { label: "''", insert: "''", cursorOffset: 1 },
  { label: '()', insert: '()', cursorOffset: 1 },
  { label: ';', insert: ';' },
];

export const SqlEditor = forwardRef<SqlEditorHandle, SqlEditorProps>(function SqlEditor(
  {
    value,
    onChange,
    onRun,
    tables,
    placeholder,
    className = '',
    locale = DEFAULT_LOCALE,
    history,
    dialect = 'sqlite',
  },
  ref,
) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const highlightRef = useRef<HTMLDivElement | null>(null);
  const lastSelectionRef = useRef<{ start: number; end: number }>({
    start: value.length,
    end: value.length,
  });
  // Query-history navigation state (#60): -1 = not browsing history.
  const histIdxRef = useRef(-1);
  const draftBeforeHistRef = useRef<string | null>(null);

  // IntelliSense state
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(0);
  const [suggestions, setSuggestions] = useState<{
    items: SuggestionItem[];
    token: string;
    tokenStart: number;
    isDot: boolean;
  } | null>(null);
  const [popupPos, setPopupPos] = useState<{ top: number; left: number; width: number } | null>(
    null,
  );

  // Precomputed table and column names for syntax highlighting
  const tableNames = useMemo(
    () => new Set(tables.map((t) => t.name.toLowerCase())),
    [tables],
  );
  const columnNames = useMemo(() => {
    const set = new Set<string>();
    for (const tbl of tables) {
      for (const c of tbl.columns) {
        set.add(c.name.toLowerCase());
      }
    }
    return set;
  }, [tables]);

  const syncSelection = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    lastSelectionRef.current = {
      start: ta.selectionStart ?? value.length,
      end: ta.selectionEnd ?? value.length,
    };
  }, [value.length]);

  // Synchronize scroll between textarea and highlighted overlay
  const handleScroll = useCallback(() => {
    if (textareaRef.current && highlightRef.current) {
      highlightRef.current.scrollTop = textareaRef.current.scrollTop;
      highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  }, []);

  const computePopupGeometry = useCallback((textVal: string, cursor: number) => {
    const ta = textareaRef.current;
    if (!ta) return null;

    const cs = window.getComputedStyle(ta);
    const fontSize = parseFloat(cs.fontSize) || 13;
    const lineHeight = parseFloat(cs.lineHeight) || fontSize * 1.5;
    const charWidth = fontSize * 0.6;
    const padTop = parseFloat(cs.paddingTop) || 12;
    const padLeft = parseFloat(cs.paddingLeft) || 14;

    const textBefore = textVal.slice(0, cursor);
    const lines = textBefore.split('\n');
    const lineNum = lines.length;
    const colNum = lines[lines.length - 1].length;

    const popupWidth = Math.min(260, Math.max(180, ta.clientWidth - 16));
    const maxTop = Math.max(4, ta.clientHeight - 140);
    const rawTop = lineNum * lineHeight - ta.scrollTop + padTop + 2;
    const top = Math.max(4, Math.min(maxTop, rawTop));

    const maxLeft = Math.max(8, ta.clientWidth - popupWidth - 8);
    const rawLeft = colNum * charWidth - ta.scrollLeft + padLeft;
    const left = Math.max(8, Math.min(maxLeft, rawLeft));

    return { top, left, width: popupWidth };
  }, []);

  // Update popup position based on cursor in textarea
  const updatePopup = useCallback(
    (textVal: string, cursor: number) => {
      const sug = getSuggestions(textVal, cursor, tables, dialect);
      if (!sug || sug.items.length === 0) {
        setSuggestions(null);
        setPopupPos(null);
        return;
      }

      setSuggestions(sug);
      setActiveSuggestionIndex(0);
      setPopupPos(computePopupGeometry(textVal, cursor));
    },
    [computePopupGeometry, tables, dialect],
  );

  const applySuggestion = useCallback(
    (item: SuggestionItem) => {
      if (!suggestions) return;
      const ta = textareaRef.current;
      const cursor = ta?.selectionStart ?? lastSelectionRef.current.start;
      const safeCursor = Math.min(value.length, cursor);
      const before = value.slice(0, suggestions.tokenStart);
      const after = value.slice(safeCursor);
      const nextVal = before + item.label + after;
      const nextCursor = suggestions.tokenStart + item.label.length;

      lastSelectionRef.current = { start: nextCursor, end: nextCursor };
      onChange(nextVal);
      setSuggestions(null);
      setPopupPos(null);

      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          textareaRef.current.setSelectionRange(nextCursor, nextCursor);
        }
      }, 0);
    },
    [onChange, suggestions, value],
  );

  const insertText = useCallback(
    (text: string, options?: { cursorOffset?: number; smartSpace?: boolean }) => {
      const ta = textareaRef.current;
      const isFocused = ta != null && document.activeElement === ta;
      const start = Math.min(
        value.length,
        isFocused ? (ta.selectionStart ?? value.length) : lastSelectionRef.current.start,
      );
      const end = Math.min(
        value.length,
        isFocused ? (ta.selectionEnd ?? start) : lastSelectionRef.current.end,
      );
      const before = value.slice(0, start);
      const after = value.slice(end);

      let prefix = '';
      if (options?.smartSpace && before.length > 0 && !/[\s(.,]$/.test(before)) {
        prefix = ' ';
      }

      const inserted = prefix + text;
      const nextVal = before + inserted + after;
      const offsetInText = options?.cursorOffset ?? text.length;
      const nextCursor = start + prefix.length + offsetInText;

      lastSelectionRef.current = { start: nextCursor, end: nextCursor };
      onChange(nextVal);

      setTimeout(() => {
        if (textareaRef.current && textareaRef.current.offsetParent !== null) {
          textareaRef.current.focus();
          textareaRef.current.setSelectionRange(nextCursor, nextCursor);
          updatePopup(nextVal, nextCursor);
        }
      }, 0);
    },
    [onChange, updatePopup, value],
  );

  const triggerComplete = useCallback(() => {
    const ta = textareaRef.current;
    const cursor = Math.min(
      value.length,
      ta?.selectionStart ?? lastSelectionRef.current.start,
    );

    if (suggestions && suggestions.items.length > 0) {
      const item = suggestions.items[activeSuggestionIndex] ?? suggestions.items[0];
      if (item) applySuggestion(item);
      return;
    }

    const sug = getSuggestions(value, cursor, tables, dialect);
    if (sug && sug.items.length > 0) {
      setSuggestions(sug);
      setActiveSuggestionIndex(0);
      setPopupPos(computePopupGeometry(value, cursor));
      ta?.focus();
      return;
    }

    const res = completeToken(value, cursor, buildCandidates(tables, dialect));
    if (res) {
      lastSelectionRef.current = { start: res.cursor, end: res.cursor };
      onChange(res.value);
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          textareaRef.current.setSelectionRange(res.cursor, res.cursor);
        }
      }, 0);
      return;
    }

    // Fallback: show tables + core SQL keywords so touch users can always tap to insert
    const fallbackItems: SuggestionItem[] = [
      ...tables.map((tbl) => ({
        label: tbl.name,
        kind: 'table' as const,
        detail: `${tbl.rowCount} rows`,
      })),
      ...['SELECT', 'FROM', 'WHERE', 'JOIN', 'GROUP BY', 'ORDER BY', 'LIMIT'].map((kw) => ({
        label: kw,
        kind: 'keyword' as const,
      })),
    ];
    if (fallbackItems.length > 0) {
      setSuggestions({
        items: fallbackItems,
        token: '',
        tokenStart: cursor,
        isDot: false,
      });
      setActiveSuggestionIndex(0);
      setPopupPos(computePopupGeometry(value, cursor));
      ta?.focus();
    }
  }, [
    activeSuggestionIndex,
    applySuggestion,
    computePopupGeometry,
    dialect,
    onChange,
    suggestions,
    tables,
    value,
  ]);

  useImperativeHandle(
    ref,
    () => ({
      insertText,
      triggerComplete,
      focus: () => textareaRef.current?.focus(),
    }),
    [insertText, triggerComplete],
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // 1. Run query on Ctrl+Enter or Cmd+Enter
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      setSuggestions(null);
      onRun();
      return;
    }

    // 2. IntelliSense navigation when popup is visible
    if (suggestions && suggestions.items.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveSuggestionIndex((i) => (i + 1) % suggestions.items.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveSuggestionIndex((i) =>
          i === 0 ? suggestions.items.length - 1 : i - 1,
        );
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        const item = suggestions.items[activeSuggestionIndex];
        if (item) applySuggestion(item);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setSuggestions(null);
        return;
      }
    }

    // Query-history navigation (#60): Up on the first line / Down on the
    // last line walks the executed queries; typing or leaving the edge
    // restores the in-progress draft.
    if (history && history.length > 0 && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      const ta = e.currentTarget;
      const up = e.key === 'ArrowUp';
      const caret = up ? (ta.selectionStart ?? 0) : (ta.selectionEnd ?? value.length);
      const onEdge = up
        ? !value.slice(0, caret).includes('\n')
        : !value.slice(caret).includes('\n');
      if (onEdge) {
        e.preventDefault();
        if (up) {
          if (histIdxRef.current === -1) {
            draftBeforeHistRef.current = value;
            histIdxRef.current = history.length - 1;
          } else if (histIdxRef.current > 0) {
            histIdxRef.current -= 1;
          }
        } else {
          if (histIdxRef.current === -1) return;
          histIdxRef.current += 1;
        }
        const idx = histIdxRef.current;
        const entry = idx < history.length ? (history[idx] ?? '') : (draftBeforeHistRef.current ?? '');
        if (idx >= history.length) histIdxRef.current = -1;
        onChange(entry);
        setTimeout(() => {
          const el = textareaRef.current;
          if (el) {
            el.focus();
            el.setSelectionRange(entry.length, entry.length);
          }
        }, 0);
        return;
      }
    }

    // 3. Fallback Tab-key completion if popup is not active
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = e.currentTarget;
      const start = ta.selectionStart ?? value.length;
      const res = completeToken(value, start, buildCandidates(tables, dialect));
      if (res) {
        onChange(res.value);
        setTimeout(() => {
          if (textareaRef.current) {
            textareaRef.current.setSelectionRange(res.cursor, res.cursor);
          }
        }, 0);
      }
      return;
    }

    // 4. Trigger auto-casing on space or semicolon
    if (e.key === ' ' || e.key === ';' || e.key === 'Enter') {
      const ta = e.currentTarget;
      const cursor = ta.selectionStart;
      const formatted = autoFormatSqlCasing(value, cursor, dialect);
      if (formatted.text !== value) {
        onChange(formatted.text);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextVal = e.target.value;
    const cursor = e.target.selectionStart;
    lastSelectionRef.current = { start: cursor, end: cursor };
    histIdxRef.current = -1; // typing ends history browsing (#60)
    onChange(nextVal);
    updatePopup(nextVal, cursor);
  };

  const handleClick = (e: React.MouseEvent<HTMLTextAreaElement>) => {
    syncSelection();
    updatePopup(value, e.currentTarget.selectionStart);
  };

  const highlightedHtml = useMemo(() => {
    return highlightSqlToHtml(value, tableNames, columnNames);
  }, [value, tableNames, columnNames]);

  return (
    <div className="sql-editor-root">
      <div className={`sql-editor-container ${className}`} dir="ltr">
        {/* Background syntax highlighting overlay */}
        <div
          ref={highlightRef}
          className="sql-highlight-overlay"
          aria-hidden="true"
          dir="ltr"
          dangerouslySetInnerHTML={{ __html: highlightedHtml + '\n' }}
        />

        {/* Actual interactive textarea */}
        <textarea
          ref={textareaRef}
          className="sql-editor-textarea"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onClick={handleClick}
          onSelect={syncSelection}
          onKeyUp={syncSelection}
          onBlur={() => {
            syncSelection();
            window.setTimeout(() => setSuggestions(null), 150);
          }}
          onScroll={handleScroll}
          placeholder={placeholder}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          dir="ltr"
          aria-label="SQL editor"
        />

        {/* SSMS IntelliSense Popup */}
        {suggestions && popupPos && (
          <div
            className="ssms-popup"
            style={{ top: popupPos.top, left: popupPos.left, width: popupPos.width }}
            role="listbox"
            onMouseDown={(e) => e.preventDefault()}
          >
            <div className="ssms-popup-header">
              <span>SQL IntelliSense</span>
              <span>{suggestions.items.length}</span>
            </div>
            <div className="ssms-list">
              {suggestions.items.slice(0, 15).map((item, idx) => {
                const isSelected = idx === activeSuggestionIndex;
                let iconChar = 'T';
                let iconCls = 'table';
                if (item.kind === 'column') {
                  iconChar = 'C';
                  iconCls = 'column';
                } else if (item.kind === 'function') {
                  iconChar = 'ƒ';
                  iconCls = 'function';
                } else if (item.kind === 'keyword') {
                  iconChar = 'K';
                  iconCls = 'keyword';
                }

                return (
                  <div
                    key={item.label + item.kind}
                    className={`ssms-item ${isSelected ? 'active' : ''}`}
                    onClick={() => applySuggestion(item)}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <span className={`ssms-icon ${iconCls}`}>{iconChar}</span>
                    <span className="ssms-label">{item.label}</span>
                    {item.detail && (
                      <span className="ssms-detail">{item.detail}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Touch-friendly SQL quick-insert strip (shown on tablet/phone) */}
      <div className="sql-quick-bar" dir="ltr" aria-label="SQL quick insert">
        <button
          type="button"
          className="quick-chip quick-complete"
          onMouseDown={(e) => e.preventDefault()}
          onClick={triggerComplete}
        >
          ⚡ {t('quickComplete', locale)}
        </button>
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip.label}
            type="button"
            className="quick-chip"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() =>
              insertText(chip.insert, {
                cursorOffset: chip.cursorOffset,
                smartSpace: chip.smartSpace,
              })
            }
          >
            {chip.label}
          </button>
        ))}
      </div>
    </div>
  );
});
