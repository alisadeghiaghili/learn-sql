// @vitest-environment jsdom
/**
 * UiGuideModal tests: the guide must come back after a highlight tour so the
 * next region can be highlighted. Regression cover for the bug where the
 * parent's re-render (fresh inline `onClose` identity) cancelled the pending
 * reopen timer, leaving the modal faded out forever.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { UiGuideModal } from './UiGuideModal';

afterEach(cleanup);

describe('UiGuideModal reopen after tour', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('reopens after a single highlight even when the parent re-renders with a new onClose identity', () => {
    vi.useFakeTimers();
    const onTour = vi.fn();
    const onReopen = vi.fn();
    const onClose = vi.fn();
    const { rerender } = render(
      <UiGuideModal open onTour={onTour} onReopen={onReopen} onClose={onClose} locale="en" />,
    );

    // Click the first region's Highlight button.
    fireEvent.click(screen.getAllByRole('button', { name: 'Highlight' })[0]);
    expect(onTour).toHaveBeenCalledOnce();
    // The modal is fading out while the region is outlined.
    expect(document.querySelector('.modal-backdrop.is-closing')).not.toBeNull();

    // App re-renders with a NEW onClose identity (inline arrow, as in App.tsx).
    // This must not cancel the pending reopen timer.
    rerender(
      <UiGuideModal
        open
        onTour={onTour}
        onReopen={onReopen}
        onClose={() => onClose()}
        locale="en"
      />,
    );

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(onReopen).toHaveBeenCalledOnce();
    expect(document.querySelector('.modal-backdrop.is-closing')).toBeNull();
  });

  it('reopens after the full tour started from the footer button', () => {
    vi.useFakeTimers();
    const onTour = vi.fn();
    const onReopen = vi.fn();
    render(<UiGuideModal open onTour={onTour} onReopen={onReopen} onClose={vi.fn()} locale="en" />);

    // The footer Highlight button is the last one (all regions have one too).
    const buttons = screen.getAllByRole('button', { name: 'Highlight' });
    fireEvent.click(buttons[buttons.length - 1]);
    expect(onTour).toHaveBeenCalledOnce();
    // Full tour calls onTour with no focus id.
    expect(onTour.mock.calls[0]).toEqual([]);

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(onReopen).toHaveBeenCalledOnce();
    expect(document.querySelector('.modal-backdrop.is-closing')).toBeNull();
  });

  it('does not reopen when the guide is closed during the tour', () => {
    vi.useFakeTimers();
    const onReopen = vi.fn();
    const { rerender } = render(
      <UiGuideModal open onTour={vi.fn()} onReopen={onReopen} onClose={vi.fn()} locale="en" />,
    );

    fireEvent.click(screen.getAllByRole('button', { name: 'Highlight' })[0]);
    // Parent closes the guide mid-tour (e.g. Escape) — the pending reopen
    // timer must be cancelled and nothing fires afterwards.
    rerender(
      <UiGuideModal
        open={false}
        onTour={vi.fn()}
        onReopen={onReopen}
        onClose={vi.fn()}
        locale="en"
      />,
    );

    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(onReopen).not.toHaveBeenCalled();
  });
});
