// @vitest-environment jsdom
/**
 * SchemaPanel component tests (B6): DOM coverage for the schema rail,
 * including the views / indexes / constraint markers added in #31.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { SchemaPanel } from './SchemaPanel';
import type { TableInfo } from '../engine/types';

afterEach(cleanup);

const customers: TableInfo = {
  name: 'customers',
  kind: 'table',
  rowCount: 5,
  columns: [
    { name: 'id', type: 'INTEGER', pk: true, notnull: false },
    { name: 'name', type: 'TEXT', pk: false, notnull: true },
    { name: 'city', type: 'TEXT', pk: false, notnull: false, dflt: "'unknown'" },
  ],
  indexes: [{ name: 'idx_city', unique: false, columns: ['city'] }],
};

describe('SchemaPanel', () => {
  it('renders tables with row counts and columns', () => {
    render(<SchemaPanel tables={[customers]} locale="en" />);
    expect(screen.getByText('customers')).toBeInTheDocument();
    expect(screen.getByText('5 rows')).toBeInTheDocument();
    expect(screen.getByText('id')).toBeInTheDocument();
    expect(screen.getByText('name')).toBeInTheDocument();
    expect(screen.getByText('city')).toBeInTheDocument();
  });

  it('shows PK / DEFAULT markers and a NOT NULL pill beside the type', () => {
    render(<SchemaPanel tables={[customers]} locale="en" />);
    expect(document.querySelector('.col-row .pk')).toHaveTextContent('PK');
    expect(document.querySelector('.col-row .dflt')).toHaveTextContent('=');
    // NOT NULL is now a pill grouped with the type, not an "NN" prefix.
    const pill = document.querySelector('.col-row .nn-pill');
    expect(pill).not.toBeNull();
    expect(pill).toHaveTextContent('NOT NULL');
    expect(document.querySelector('.col-row .nn')).toBeNull();
    // The pill sits inside a type group, right next to the column's type.
    const group = pill!.parentElement;
    expect(group).toHaveClass('col-type-group');
    expect(group!.querySelector('.type')).not.toBeNull();
    // The pill now comes *before* the type (type and pill were swapped).
    expect(group!.firstElementChild).toBe(pill);
  });

  it('renders indexes with their columns and a unique marker', () => {
    render(<SchemaPanel tables={[customers]} locale="en" />);
    const idx = document.querySelector('.idx-row');
    expect(idx).not.toBeNull();
    expect(idx!.textContent).toContain('idx_city');
    expect(idx!.textContent).toContain('(city)');
    // unique index gets a * marker
    const uniq: TableInfo = {
      ...customers,
      indexes: [{ name: 'uq', unique: true, columns: ['name'] }],
    };
    cleanup();
    render(<SchemaPanel tables={[uniq]} locale="en" />);
    expect(document.querySelector('.idx-name')!.textContent).toContain('*');
  });

  it('lists views in their own group with a "view" tag and no row count', () => {
    const hw: TableInfo = {
      name: 'hw',
      kind: 'view',
      rowCount: 0,
      columns: [{ name: 'name', type: 'TEXT', pk: false, notnull: false }],
    };
    render(<SchemaPanel tables={[customers]} views={[hw]} locale="en" />);
    expect(screen.getByText('Views')).toBeInTheDocument();
    expect(screen.getByText('hw')).toBeInTheDocument();
    expect(screen.getByText('view')).toBeInTheDocument();
  });

  it('shows the empty state when there is nothing', () => {
    render(<SchemaPanel tables={[]} locale="en" />);
    expect(screen.getByText('No tables yet')).toBeInTheDocument();
  });

  it('calls onInsertTableName when a table name is clicked', () => {
    const onInsert = vi.fn();
    render(<SchemaPanel tables={[customers]} onInsertTableName={onInsert} locale="en" />);
    screen.getByText('customers').click();
    expect(onInsert).toHaveBeenCalledWith('customers');
  });
});
