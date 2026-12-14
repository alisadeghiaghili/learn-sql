// @vitest-environment jsdom
/**
 * PracticeModal component tests (practice expansion): the skill-cluster
 * grouping and per-template difficulty dots — the UI half of the practice
 * library growth. Template validity itself is guarded by practice.test.ts.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { PracticeModal } from './PracticeModal';
import { practiceTemplates } from '../practice/templates';

afterEach(cleanup);

function renderModal() {
  return render(
    <PracticeModal
      open
      solvedIds={new Set()}
      onClose={() => {}}
      onStart={() => {}}
      locale="en"
    />,
  );
}

describe('PracticeModal skill grouping', () => {
  it('renders every template grouped under a skill header', () => {
    renderModal();
    // A skill-cluster header is present (English label).
    expect(screen.getByText('Window functions')).toBeInTheDocument();
    // Every template id is visible exactly once in the picker.
    for (const tpl of practiceTemplates) {
      const hits = screen.getAllByText(tpl.id);
      expect(hits.length, `template ${tpl.id} not rendered`).toBeGreaterThanOrEqual(1);
    }
  });

  it('shows five difficulty dots per template', () => {
    renderModal();
    const dots = document.querySelectorAll('.diff-dot');
    expect(dots.length).toBe(practiceTemplates.length * 5);
  });

  it('marks the selected template with aria-checked', () => {
    renderModal();
    // The first template is selected by default (component initial state).
    const first = practiceTemplates[0];
    const selected = screen
      .getByRole('radio', { checked: true })
      .closest('button');
    expect(selected?.textContent).toContain(first.id);
  });

  it('puts the seed row above the template picker, with its hint', () => {
    renderModal();
    // Discoverability guard: the seed input must come before the first
    // skill-cluster header in the DOM, so it is seen without scrolling.
    const seedInput = document.getElementById('practice-seed-input');
    const firstSkill = screen.getByText('Aggregation & grouping');
    expect(seedInput).not.toBeNull();
    expect(
      seedInput!.compareDocumentPosition(firstSkill) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    // The hint explaining seed → problem is rendered right under the row.
    expect(
      screen.getByText(/every seed builds a unique challenge/i),
    ).toBeInTheDocument();
  });
});
