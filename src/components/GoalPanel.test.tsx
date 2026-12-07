// @vitest-environment jsdom
/**
 * GoalPanel component tests (B6): DOM coverage for the goal rail, including
 * the sandbox message (#35) and the "solved reflects the current run"
 * behaviour (#33).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { GoalPanel } from './GoalPanel';
import type { Level } from '../levels/types';

afterEach(cleanup);

const level: Level = {
  id: 'test-level',
  name: 'Test Level',
  hint: 'a hint',
  schema: '',
  seed: '',
  solution: 'SELECT id FROM t;',
  goal: { type: 'result', columns: ['id'], rows: [[1], [2]] },
};

describe('GoalPanel', () => {
  it('shows the sandbox message and workspace guide when there is no level (#35)', () => {
    render(<GoalPanel level={null} win={null} visible currentMatch={false} locale="en" />);
    // lead sentence (coral) — the "no goal / free playground" message
    expect(screen.getByText(/free playground for SQL/i)).toBeInTheDocument();
    // workspace guide: title + each area the learner sees in the sandbox
    expect(screen.getByText(/Your workspace/i)).toBeInTheDocument();
    expect(screen.getByText(/write your SQL here/i)).toBeInTheDocument();
    expect(screen.getByText(/logical execution order/i)).toBeInTheDocument();
    expect(screen.getByText(/rows your query returns/i)).toBeInTheDocument();
    expect(screen.getByText(/tables, columns, and constraints/i)).toBeInTheDocument();
    // the "goal hidden" message must NOT show when there is no level at all
    expect(screen.queryByText(/Goal hidden/i)).not.toBeInTheDocument();
  });

  it('shows the hidden message when a level exists but the panel is hidden', () => {
    render(
      <GoalPanel level={level} win={null} visible={false} currentMatch={false} locale="en" />,
    );
    expect(
      screen.getByText('Goal hidden. Click Goal in the toolbar to display.'),
    ).toBeInTheDocument();
  });

  it('previews the goal result and prompts to match it', () => {
    render(<GoalPanel level={level} win={null} visible currentMatch={false} locale="en" />);
    expect(screen.getByText('result')).toBeInTheDocument();
    expect(screen.getByText('Match this result to clear the level.')).toBeInTheDocument();
    // goal preview renders the column header and the row values
    expect(screen.getByText('id')).toBeInTheDocument();
    expect(screen.getAllByText('1').length).toBeGreaterThan(0);
    expect(screen.getAllByText('2').length).toBeGreaterThan(0);
  });

  it('shows the solved state only when the current run matches (#33)', () => {
    const { container } = render(
      <GoalPanel
        level={level}
        win={{ solved: true, reason: 'ok' }}
        visible
        currentMatch
        locale="en"
      />,
    );
    expect(screen.getByText(/Solved! Output matches perfectly/)).toBeInTheDocument();
    expect(container.querySelector('.goal-panel')).toHaveClass('solved');
  });

  it('drops the solved state when a later query no longer matches (#33)', () => {
    const { container } = render(
      <GoalPanel
        level={level}
        win={{ solved: false, reason: 'Row count 1 != expected 2' }}
        visible
        currentMatch={false}
        locale="en"
      />,
    );
    expect(screen.getByText('Row count 1 != expected 2')).toBeInTheDocument();
    expect(container.querySelector('.goal-panel')).not.toHaveClass('solved');
    expect(container.querySelector('.goal-status')).toHaveClass('fail');
  });
});
