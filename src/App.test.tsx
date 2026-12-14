// @vitest-environment jsdom
/**
 * App-level tests for the Solution gate: the Solution button (and the typed
 * `solution` command) stay locked until the learner's first failed attempt —
 * a SQL error or a goal miss — in the current level.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { App } from './App';
import { ensureLevelsLoaded, getLevel } from './levels';
import { practiceTemplates } from './practice/templates';

await ensureLevelsLoaded();
import { getLevelTask, localize } from './levels/types';

const LOCKED_TITLE = 'The solution unlocks after your first failed attempt';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('learnsql.lang', 'en');
  // Skip the welcome dialog (App reads ?NODEMO at boot).
  window.history.replaceState({}, '', '/?NODEMO');
  vi.spyOn(window, 'confirm').mockReturnValue(true);
});

function solutionButtons(): HTMLButtonElement[] {
  return screen.getAllByRole('button', { name: 'Solution' }) as HTMLButtonElement[];
}

async function enterFirstLevel(): Promise<HTMLTextAreaElement> {
  render(<App />);
  // Wait for the sandbox database to boot and render its schema.
  await waitFor(() => {
    expect(document.querySelectorAll('.table-card').length).toBeGreaterThan(0);
  });
  fireEvent.click(screen.getByRole('button', { name: 'Levels' }));
  fireEvent.click(await screen.findByRole('button', { name: /intro-select-all/ }));
  // Level mode: the header switches from "Sandbox" to the level name.
  await waitFor(() => {
    expect(document.querySelector('.level-title')?.textContent).toContain('Retrieve Everything');
  });
  return screen.getByLabelText('SQL editor') as HTMLTextAreaElement;
}

describe('Solution gate', () => {
  it('locks until the first failed attempt, then unlocks and re-locks on reset', async () => {
    const ta = await enterFirstLevel();

    // Both Solution buttons (nav drawer + editor toolbar) start locked.
    expect(solutionButtons()).toHaveLength(2);
    for (const b of solutionButtons()) {
      expect(b).toBeDisabled();
      expect(b).toHaveAttribute('title', LOCKED_TITLE);
    }

    // The typed `solution` command is gated too: the draft stays untouched.
    fireEvent.change(ta, { target: { value: 'solution' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run SQL' }));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(ta.value).toBe('solution');

    // A SQL error counts as the first failed attempt → buttons unlock.
    fireEvent.change(ta, { target: { value: 'SELECT * FROM nope;' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run SQL' }));
    await waitFor(() => {
      for (const b of solutionButtons()) expect(b).toBeEnabled();
    });

    // Unlocked: clicking Solution fills the reference solution.
    fireEvent.click(solutionButtons()[0]);
    await waitFor(() => {
      expect(ta.value).toBe('SELECT * FROM customers;\n');
    });

    // Reset re-locks the button for a fresh attempt.
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() => {
      for (const b of solutionButtons()) expect(b).toBeDisabled();
    });
  }, 15000);

  it('unlocks on a wrong-but-runnable query (goal miss, no SQL error)', async () => {
    const ta = await enterFirstLevel();
    for (const b of solutionButtons()) expect(b).toBeDisabled();

    // Valid SQL that misses the goal: runs cleanly, still counts as a failed
    // attempt (the statement counter proves the run had no SQL error).
    fireEvent.change(ta, { target: { value: 'SELECT id FROM customers;' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run SQL' }));
    await waitFor(() => {
      expect(document.querySelector('.level-meta')?.textContent).toContain('Statements: 1');
    });
    for (const b of solutionButtons()) expect(b).toBeEnabled();
  }, 15000);

  it('keeps Solution disabled in the sandbox (nothing to solve there)', async () => {
    render(<App />);
    // Wait for the sandbox database to boot.
    await waitFor(() => {
      expect(document.querySelectorAll('.table-card').length).toBeGreaterThan(0);
    });
    // The landing view (sandbox) must not offer a Solution before any attempt.
    const buttons = solutionButtons();
    expect(buttons.length).toBeGreaterThan(0);
    for (const b of buttons) {
      expect(b).toBeDisabled();
      expect(b).toHaveAttribute('title', 'Not available in the sandbox');
    }
  }, 15000);

  it('pre-fills the editor with the debugging level initialSql', async () => {
    render(<App />);
    await waitFor(() => {
      expect(document.querySelectorAll('.table-card').length).toBeGreaterThan(0);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Levels' }));
    fireEvent.click(await screen.findByRole('button', { name: /debug-null-equality/ }));
    await waitFor(() => {
      expect(document.querySelector('.level-title')?.textContent).toBeTruthy();
    });
    const ta = screen.getByLabelText('SQL editor') as HTMLTextAreaElement;
    // The mission comment seeds first, then the broken query below it.
    expect(ta.value).toContain('WHERE city = NULL;');
    expect(ta.value.startsWith('--')).toBe(true);
    expect(ta.value.indexOf('SELECT name FROM customers')).toBeGreaterThan(ta.value.indexOf('--'));
  }, 15000);
});

describe('Draft and history persistence (#60)', () => {
  it('restores the sandbox draft and keeps query history across reloads', async () => {
    const first = render(<App />);
    await waitFor(() => {
      expect(document.querySelectorAll('.table-card').length).toBeGreaterThan(0);
    });
    const ta = screen.getByLabelText('SQL editor') as HTMLTextAreaElement;
    fireEvent.change(ta, { target: { value: 'SELECT COUNT(*) FROM customers;' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run SQL' }));
    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem('learnsql.history') ?? '[]')).toContain(
        'SELECT COUNT(*) FROM customers;',
      );
    });
    first.unmount();

    // "Reload": a fresh App mount must restore the draft from storage.
    render(<App />);
    await waitFor(() => {
      expect(document.querySelectorAll('.table-card').length).toBeGreaterThan(0);
    });
    const ta2 = screen.getByLabelText('SQL editor') as HTMLTextAreaElement;
    expect(ta2.value).toBe('SELECT COUNT(*) FROM customers;');
  }, 15000);

  it('lists executed queries in the History menu and inserts on click (#60)', async () => {
    render(<App />);
    await waitFor(() => {
      expect(document.querySelectorAll('.table-card').length).toBeGreaterThan(0);
    });
    const ta = screen.getByLabelText('SQL editor') as HTMLTextAreaElement;
    fireEvent.change(ta, { target: { value: 'SELECT COUNT(*) FROM customers;' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run SQL' }));
    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem('learnsql.history') ?? '[]')).toContain(
        'SELECT COUNT(*) FROM customers;',
      );
    });

    // The History button reveals the executed queries; clicking one inserts it.
    fireEvent.click(screen.getByRole('button', { name: 'History' }));
    const item = await screen.findByRole('menuitem', {
      name: 'SELECT COUNT(*) FROM customers;',
    });
    fireEvent.click(item);
    await waitFor(() => {
      const hits = ta.value.match(/SELECT COUNT\(\*\) FROM customers;/g) ?? [];
      expect(hits.length).toBeGreaterThanOrEqual(2);
    });
  }, 15000);
});

describe('Sandbox statement panels (#77)', () => {
  it('shows a labelled panel per statement and keeps them on partial failure', async () => {
    render(<App />);
    await waitFor(() => {
      expect(document.querySelectorAll('.table-card').length).toBeGreaterThan(0);
    });
    const ta = screen.getByLabelText('SQL editor') as HTMLTextAreaElement;

    // Two SELECTs → two labelled panels.
    fireEvent.change(ta, { target: { value: 'SELECT 1 AS a;\nSELECT 2 AS b;' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run SQL' }));
    await waitFor(() => {
      expect(document.querySelectorAll('.statement-panel').length).toBe(2);
    });
    expect(screen.getByText('Statement 1')).toBeTruthy();
    expect(screen.getByText('Statement 2')).toBeTruthy();

    // A failing second statement: the first statement's panel stays visible.
    fireEvent.change(ta, { target: { value: 'SELECT 1 AS a;\nSELEC 2;' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run SQL' }));
    await waitFor(() => {
      expect(document.querySelectorAll('.statement-panel').length).toBe(1);
    });
    expect(screen.getByText('Statement 1')).toBeTruthy();
  }, 15000);

  it('keeps the single-result display for a lone statement', async () => {
    render(<App />);
    await waitFor(() => {
      expect(document.querySelectorAll('.table-card').length).toBeGreaterThan(0);
    });
    const ta = screen.getByLabelText('SQL editor') as HTMLTextAreaElement;
    fireEvent.change(ta, { target: { value: 'SELECT 1 AS a;' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run SQL' }));
    await waitFor(() => {
      expect(document.querySelectorAll('.data-grid').length).toBe(1);
    });
    expect(document.querySelectorAll('.statement-panel').length).toBe(0);
  }, 15000);
});

describe('History management (#78)', () => {
  it('numbers entries, deletes individually, and clears all with confirmation', async () => {
    render(<App />);
    await waitFor(() => {
      expect(document.querySelectorAll('.table-card').length).toBeGreaterThan(0);
    });
    const ta = screen.getByLabelText('SQL editor') as HTMLTextAreaElement;
    fireEvent.change(ta, { target: { value: 'SELECT 1 AS a;' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run SQL' }));
    fireEvent.change(ta, { target: { value: 'SELECT 2 AS b;' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run SQL' }));

    fireEvent.click(screen.getByRole('button', { name: 'History' }));
    // Newest first, numbered by execution order.
    const nums = Array.from(document.querySelectorAll('.editor-history-num')).map(
      (n) => n.textContent,
    );
    expect(nums).toEqual(['2', '1']);

    // Delete the newest entry (the menu's first delete button).
    const dels = screen.getAllByRole('button', { name: 'Delete this query' });
    expect(dels).toHaveLength(2);
    fireEvent.click(dels[0]);
    await waitFor(() => {
      expect(screen.getAllByRole('menuitem')).toHaveLength(1);
    });
    expect(screen.getAllByRole('menuitem')[0].textContent).toBe('SELECT 1 AS a;');

    // Clear all asks for confirmation (mocked to true in beforeEach)…
    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));
    await waitFor(() => {
      expect(screen.queryAllByRole('menuitem')).toHaveLength(0);
    });
    expect(screen.getByText('No queries yet — run one to build your history.')).toBeTruthy();
    // …and the deletion persists.
    expect(JSON.parse(localStorage.getItem('learnsql.history') ?? 'null')).toEqual([]);
  }, 15000);

  it('persists deletions across reloads', async () => {
    const first = render(<App />);
    await waitFor(() => {
      expect(document.querySelectorAll('.table-card').length).toBeGreaterThan(0);
    });
    const ta = screen.getByLabelText('SQL editor') as HTMLTextAreaElement;
    fireEvent.change(ta, { target: { value: 'SELECT 1 AS a;' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run SQL' }));
    fireEvent.change(ta, { target: { value: 'SELECT 2 AS b;' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run SQL' }));
    fireEvent.click(screen.getByRole('button', { name: 'History' }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete this query' })[0]);
    await waitFor(() => {
      expect(screen.getAllByRole('menuitem')).toHaveLength(1);
    });
    first.unmount();

    // "Reload": only the surviving entry comes back.
    render(<App />);
    await waitFor(() => {
      expect(document.querySelectorAll('.table-card').length).toBeGreaterThan(0);
    });
    fireEvent.click(screen.getByRole('button', { name: 'History' }));
    expect(screen.getAllByRole('menuitem')).toHaveLength(1);
    expect(screen.getAllByRole('menuitem')[0].textContent).toBe('SELECT 1 AS a;');
  }, 15000);
});

describe('English default (#88)', () => {
  it('opens in English when localStorage is unavailable', async () => {
    // Private mode / blocked storage: every reader throws. The app must still
    // open in English (DEFAULT_LOCALE), never fall back to Persian.
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });
    render(<App />);
    await waitFor(() => {
      expect(document.querySelectorAll('.table-card').length).toBeGreaterThan(0);
    });
    expect(document.querySelector('.lang-btn span')?.textContent).toBe('EN');
    expect(document.querySelector('.level-title')?.textContent).toContain('Sandbox');
  });

  it('re-localizes app comments in a restored level draft', async () => {
    // A draft written during a previous fa session keeps its mission comment
    // in fa; opening the level in the English-default session must translate
    // the app-generated header (the learner's SQL stays verbatim).
    const level = getLevel('intro-select-all');
    expect(level).toBeTruthy();
    const faTask = getLevelTask(level!, 'fa');
    const enTask = getLevelTask(level!, 'en');
    expect(faTask).toBeTruthy();
    expect(enTask).toBeTruthy();
    localStorage.setItem(
      'learnsql.drafts',
      JSON.stringify({ [`level:${level!.id}`]: `-- ${faTask}\nSELECT * FROM customers;` }),
    );
    render(<App />);
    await waitFor(() => {
      expect(document.querySelectorAll('.table-card').length).toBeGreaterThan(0);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Levels' }));
    fireEvent.click(await screen.findByRole('button', { name: /intro-select-all/ }));
    await waitFor(() => {
      expect(document.querySelector('.level-title')?.textContent).toContain(
        localize(level!.name, 'en'),
      );
    });
    const ta = screen.getByLabelText('SQL editor') as HTMLTextAreaElement;
    expect(ta.value).toContain(`-- ${enTask}`);
    expect(ta.value).not.toContain(`-- ${faTask}`);
    expect(ta.value).toContain('SELECT * FROM customers;');
  });
});

describe('Dialect-aware live syntax check (TOP regression)', () => {
  // The live pre-execution check must transpile the draft with the active
  // dialect exactly like Run does — otherwise dialect-correct T-SQL such as
  // `SELECT TOP 20 * FROM customers;` is flagged with a raw SQLite error
  // ("near \"20\": syntax error") while typing, even though Run executes it.
  async function openSandboxEditor(): Promise<HTMLTextAreaElement> {
    render(<App />);
    await waitFor(() => {
      expect(document.querySelectorAll('.table-card').length).toBeGreaterThan(0);
    });
    return screen.getByLabelText('SQL editor') as HTMLTextAreaElement;
  }

  // Wait out the 500 ms debounce of the live check, inside act().
  async function settleLiveCheck(): Promise<void> {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 900));
    });
  }

  it('does not flag SQL Server TOP n while typing', async () => {
    localStorage.setItem('learnsql.dialect', 'sqlserver');
    const ta = await openSandboxEditor();
    fireEvent.change(ta, { target: { value: 'SELECT TOP 20 * FROM customers;\n' } });
    await settleLiveCheck();
    expect(document.querySelector('.syntax-warn-msg')).toBeNull();
  });

  it('still flags genuinely broken SQL under a non-SQLite dialect', async () => {
    localStorage.setItem('learnsql.dialect', 'sqlserver');
    const ta = await openSandboxEditor();
    fireEvent.change(ta, { target: { value: 'SELEC * FROM customers;\n' } });
    await settleLiveCheck();
    expect(document.querySelector('.syntax-warn-msg')?.textContent).toContain('syntax error');
  });

  it('shows the teaching diagnostic for a blocked construct (bare TOP)', async () => {
    localStorage.setItem('learnsql.dialect', 'sqlserver');
    const ta = await openSandboxEditor();
    fireEvent.change(ta, { target: { value: 'SELECT TOP * FROM customers;\n' } });
    await settleLiveCheck();
    expect(document.querySelector('.syntax-warn-msg')?.textContent).toContain('TOP 5');
  });

  it('flags SQLite LIMIT while the SQL Server dialect is active (owner audit)', async () => {
    localStorage.setItem('learnsql.dialect', 'sqlserver');
    const ta = await openSandboxEditor();
    fireEvent.change(ta, { target: { value: 'SELECT * FROM customers LIMIT 10;\n' } });
    await settleLiveCheck();
    expect(document.querySelector('.syntax-warn-msg')?.textContent).toContain('TOP 5');
  });

  it('flags SQLite LIMIT while the Oracle dialect is active (owner audit)', async () => {
    localStorage.setItem('learnsql.dialect', 'oracle');
    const ta = await openSandboxEditor();
    fireEvent.change(ta, { target: { value: 'SELECT * FROM customers LIMIT 10;\n' } });
    await settleLiveCheck();
    expect(document.querySelector('.syntax-warn-msg')?.textContent).toContain('FETCH FIRST');
  });
});

describe('`set seed` practice replay', () => {
  // Random generation stays the default; `set seed <n>` is the explicit
  // replay path back to a chosen challenge identity from inside the editor.
  const firstTemplate = practiceTemplates[0].id;

  it('rebuilds the current practice challenge with a typed seed', async () => {
    render(<App />);
    await waitFor(() => {
      expect(document.querySelectorAll('.table-card').length).toBeGreaterThan(0);
    });

    // Start a challenge from the practice panel with a known seed.
    fireEvent.click(screen.getByRole('button', { name: 'Practice' }));
    const seedInput = await screen.findByLabelText('Challenge seed');
    fireEvent.change(seedInput, { target: { value: '777' } });
    fireEvent.click(screen.getByRole('button', { name: 'Start challenge' }));
    // The mission dialog carries the challenge identity with the seed.
    await waitFor(
      () => {
        expect(document.body.textContent).toContain(`seed = 777 · ${firstTemplate}`);
      },
      { timeout: 10000 },
    );

    // Type `set seed 888`: the same template rebuilds with the new seed,
    // and the replayed identity lands in the "My challenges" history.
    const ta = screen.getByLabelText('SQL editor') as HTMLTextAreaElement;
    fireEvent.change(ta, { target: { value: 'set seed 888' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run SQL' }));
    await waitFor(
      () => {
        expect(document.body.textContent).toContain(`seed = 888 · ${firstTemplate}`);
      },
      { timeout: 10000 },
    );
    const history = JSON.parse(localStorage.getItem('learnsql.practice.history') ?? '[]');
    expect(history).toContainEqual({ templateId: firstTemplate, seed: 888 });
  }, 20000);

  it('reports usage errors outside a practice challenge or on a bad seed', async () => {
    render(<App />);
    await waitFor(() => {
      expect(document.querySelectorAll('.table-card').length).toBeGreaterThan(0);
    });
    const ta = screen.getByLabelText('SQL editor') as HTMLTextAreaElement;

    // In the sandbox there is no practice challenge to replay.
    fireEvent.change(ta, { target: { value: 'set seed 42' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run SQL' }));
    await waitFor(() => {
      expect(document.querySelector('.err')?.textContent).toContain('Practice panel');
    });

    // A non-numeric seed is a usage error, not SQL.
    fireEvent.change(ta, { target: { value: 'set seed abc' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run SQL' }));
    await waitFor(() => {
      expect(document.querySelector('.err')?.textContent).toContain('whole number');
    });
  }, 15000);
});
