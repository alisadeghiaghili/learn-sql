// @vitest-environment jsdom
/**
 * ResultGrid component tests (B6): first DOM coverage for the UI.
 *
 * Covers the friendly-error rendering (C5), the empty/no-result states,
 * cell-match highlighting, and the LTR guarantee for the data grid so Persian
 * (RTL) mode never reverses tabular data (H7 proxy).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { ResultGrid } from './ResultGrid';
import type { QueryResult } from '../engine/types';

afterEach(cleanup);

const sample: QueryResult = {
  columns: ['name', 'city'],
  rows: [
    ['Ada', 'London'],
    ['Alan', null],
  ],
  changes: 0,
  message: '2 rows',
};

describe('ResultGrid', () => {
  it('renders columns, rows, and NULL cells', () => {
    render(<ResultGrid result={sample} locale="en" />);
    expect(screen.getByText('name')).toBeInTheDocument();
    expect(screen.getByText('city')).toBeInTheDocument();
    expect(screen.getByText('Ada')).toBeInTheDocument();
    expect(screen.getByText('London')).toBeInTheDocument();
    expect(screen.getByText('NULL')).toBeInTheDocument();
    expect(screen.getByText('2 rows')).toBeInTheDocument();
  });

  it('shows a friendly explanation + raw message for a known SQL error', () => {
    render(<ResultGrid result={null} error="no such column: foo" locale="en" />);
    // Friendly headline replaces the raw text in the status line…
    expect(screen.getByText('No column named "foo"')).toBeInTheDocument();
    // …the hint is shown…
    expect(document.querySelector('.err-hint')).not.toBeNull();
    // …and the raw engine message is kept below, LTR.
    const raw = document.querySelector('.err-raw');
    expect(raw).not.toBeNull();
    expect(raw!.textContent).toBe('no such column: foo');
    expect(raw!.getAttribute('dir')).toBe('ltr');
  });

  it('falls back to the raw message for an unmapped error', () => {
    render(<ResultGrid result={null} error="some custom engine error" locale="en" />);
    expect(screen.getByText('some custom engine error')).toBeInTheDocument();
    expect(document.querySelector('.err-hint')).toBeNull();
    expect(document.querySelector('.err-raw')).toBeNull();
  });

  it('shows the prompt when there is no result yet', () => {
    render(<ResultGrid result={null} locale="en" />);
    expect(screen.getByText('ready')).toBeInTheDocument();
  });

  it('shows "statement completed" for a result with no columns (DML)', () => {
    render(<ResultGrid result={{ columns: [], rows: [], changes: 1, message: 'OK' }} locale="en" />);
    expect(screen.getByText('Statement completed.')).toBeInTheDocument();
    expect(screen.getByText('no result set')).toBeInTheDocument();
  });

  it('marks matching and missing cells from cellMatches', () => {
    render(
      <ResultGrid
        result={sample}
        cellMatches={[
          [true, true],
          [true, false],
        ]}
        locale="en"
      />,
    );
    const tds = Array.from(document.querySelectorAll('.data-grid tbody td'));
    // Row 1: index + name + city → name/city both match.
    expect(tds[1]).toHaveClass('match');
    expect(tds[2]).toHaveClass('match');
    // Row 2: city is a miss.
    expect(tds[4]).toHaveClass('match');
    expect(tds[5]).toHaveClass('miss');
  });

  it('keeps the data grid LTR even in a RTL document (H7 proxy)', () => {
    document.documentElement.dir = 'rtl';
    render(<ResultGrid result={sample} locale="fa" />);
    const grid = document.querySelector('.grid-scroll');
    expect(grid).not.toBeNull();
    expect(grid!.getAttribute('dir')).toBe('ltr');
    document.documentElement.dir = 'ltr';
  });
});
