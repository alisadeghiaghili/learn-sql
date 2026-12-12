/**
 * Boot splash lifecycle.
 *
 * The splash itself lives in index.html (pure HTML/CSS) so it paints before
 * the JS bundle, fonts, and wasm arrive. This module dismisses it:
 *
 * - App calls `hideBootSplash()` once the SQL engine is live, so the first
 *   query a learner runs always reaches a ready database.
 * - main.tsx arms a hard fallback timer so a failed engine load can never
 *   wedge the page behind the splash.
 *
 * A minimum visible time keeps fast loads from flashing a half-typed
 * terminal for a few frames.
 */

declare global {
  interface Window {
    /** Splash start timestamp, stamped by the inline script in index.html. */
    __bsT0?: number;
  }
}

// Long enough to avoid a flicker on fast loads, short enough not to gate a
// build whose engine is already live (was 800 ms while hardening held loads at
// ~17.5 s; the splash used to dominate every fast boot).
const MIN_VISIBLE_MS = 350;
const FADE_MS = 500;

let dismissing = false;

export function hideBootSplash(): void {
  const el = document.getElementById('boot-splash');
  if (!el || dismissing) return;
  dismissing = true;

  const startedAt = Number(window.__bsT0) || Date.now();
  const wait = Math.max(0, MIN_VISIBLE_MS - (Date.now() - startedAt));

  window.setTimeout(() => {
    el.classList.add('bs-done');
    window.setTimeout(() => el.remove(), FADE_MS);
  }, wait);
}