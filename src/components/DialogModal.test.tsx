// @vitest-environment jsdom
/**
 * DialogModal component tests (B6): DOM coverage for the lesson dialog,
 * including the markdown rendering fixed in #37 (single-asterisk emphasis and
 * inline code inside bold) plus step navigation.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { DialogModal } from './DialogModal';
import type { DialogStep } from '../levels/types';

afterEach(cleanup);

const markdownStep: DialogStep = {
  type: 'modal',
  markdowns: [
    '## Heading here',
    'Plain **bold** and `code` and *emphasis* together.',
    'Nested: **`IS NULL`** matters.',
    '- item one',
    '- item two',
    '```sql',
    'SELECT 1;',
    '```',
  ],
};

describe('DialogModal markdown', () => {
  it('renders headings, bold, code, and single-asterisk emphasis', () => {
    render(<DialogModal title="T" steps={[markdownStep]} onClose={() => {}} locale="en" />);
    expect(screen.getByRole('heading', { name: 'Heading here' })).toBeInTheDocument();
    expect(screen.getByText('bold').tagName).toBe('STRONG');
    expect(screen.getByText('code').tagName).toBe('CODE');
    // #37: single-asterisk *emphasis* renders as <em>, not raw asterisks.
    expect(screen.getByText('emphasis').tagName).toBe('EM');
    expect(document.body.textContent).not.toContain('*emphasis*');
  });

  it('renders inline code inside bold as <strong><code>', () => {
    render(<DialogModal title="T" steps={[markdownStep]} onClose={() => {}} locale="en" />);
    // #37: **`IS NULL`** must not show raw backticks.
    const strongCode = document.querySelector('strong code');
    expect(strongCode).not.toBeNull();
    expect(strongCode!.textContent).toBe('IS NULL');
    expect(document.body.textContent).not.toContain('`IS NULL`');
  });

  it('renders lists and fenced code blocks', () => {
    render(<DialogModal title="T" steps={[markdownStep]} onClose={() => {}} locale="en" />);
    expect(screen.getByText('item one')).toBeInTheDocument();
    expect(screen.getByText('item two')).toBeInTheDocument();
    const pre = document.querySelector('pre');
    expect(pre).not.toBeNull();
    expect(pre!.textContent).toContain('SELECT 1;');
  });
});

describe('DialogModal navigation', () => {
  const twoSteps: DialogStep[] = [
    { type: 'modal', markdowns: ['First step text'] },
    { type: 'modal', markdowns: ['Second step text'] },
  ];

  it('advances through steps and closes on the last', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<DialogModal title="T" steps={twoSteps} onClose={onClose} locale="en" />);
    expect(screen.getByText('First step text')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Second step text')).toBeInTheDocument();
    // On the last step the button becomes "Start Challenge" and closes.
    await user.click(screen.getByRole('button', { name: 'Start Challenge' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('closes immediately via the header Close button (skip the lesson)', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<DialogModal title="T" steps={twoSteps} onClose={onClose} locale="en" />);
    // The close button is present on the first step (no need to reach the end).
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('renders nothing for an empty step list', () => {
    const { container } = render(
      <DialogModal title="T" steps={[]} onClose={() => {}} locale="en" />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
