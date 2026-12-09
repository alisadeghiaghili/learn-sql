/**
 * Unique-visitor counter for the toolbar.
 *
 * Presentation mirrors learn-dvc (a small person-icon + count in the toolbar).
 * The counting backend is abacus.jasoncameron.dev — the same service
 * learn-python uses: one shared counter per namespace/key with explicit
 * `get` (read-only) and `hit` (increment) endpoints, verified reachable from
 * GitHub CI with `access-control-allow-origin: *`. (visitorbadge.io, the
 * previous backend, sits behind a Cloudflare gate that answers 403 to
 * datacenter clients and is unreachable from several networks, so it could
 * never serve or grow the counter.)
 *
 * Uniqueness: each browser is counted exactly once, ever. A localStorage
 * flag decides between `hit` (count this browser) and `get` (read only);
 * the flag is removed again if the increment fails so it can be retried.
 *
 * Fallbacks when the live service is unreachable (e.g. regional filtering):
 * the deploy workflow bakes the last known count into `counter.json` next
 * to the app (same origin, always reachable). Per product decision the
 * displayed value never drops below SEED_COUNT.
 */

const STORAGE_KEY = 'learn-sql:visitors:v1';
const COUNTED_FLAG_KEY = 'learn-sql:visitor-counted:v1';

/** Product decision (2026-12): the counter starts at 33. */
export const SEED_COUNT = 33;

const COUNTER_API = 'https://abacus.jasoncameron.dev';
const COUNTER_NAMESPACE = 'alisadeghiaghili.github.io';
const COUNTER_KEY = 'learn-sql-unique-visitors';

export const GET_URL = `${COUNTER_API}/get/${COUNTER_NAMESPACE}/${COUNTER_KEY}`;
export const HIT_URL = `${COUNTER_API}/hit/${COUNTER_NAMESPACE}/${COUNTER_KEY}`;

const REQUEST_TIMEOUT_MS = 3500;

export interface CachedCount {
  count: number;
  at: number;
}

function getStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function isCount(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0;
}

/**
 * Last known count, used as a first-paint value and a "never drop" floor.
 * Returns `null` when this browser has never recorded a count yet.
 */
export function readCachedCount(): number | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedCount | null;
    return isCount(parsed?.count) ? parsed.count : null;
  } catch {
    return null;
  }
}

function writeCachedCount(count: number): void {
  try {
    getStorage()?.setItem(STORAGE_KEY, JSON.stringify({ count, at: Date.now() }));
  } catch {
    // storage unavailable (private mode / quota)
  }
}

/**
 * Tolerant parser for a counter value: a bare number, or JSON of the form
 * `{ "value": n }` / `{ "count": n }` / `{ "visitors": n }`.
 */
export function parseCountText(text: string): number | null {
  const trimmed = (text ?? '').trim();
  let n: number;
  if (/^\d+$/.test(trimmed)) {
    n = Number(trimmed);
  } else {
    try {
      const j: unknown = JSON.parse(trimmed);
      const rec = (j ?? {}) as Record<string, unknown>;
      n = Number(rec.value ?? rec.count ?? rec.visitors ?? j);
    } catch {
      const m = trimmed.match(/\d+/);
      n = m ? Number(m[0]) : NaN;
    }
  }
  return isCount(n) ? n : null;
}

/**
 * GET a counter URL. A 404 resolves to `notFoundValue` (abacus answers 404
 * for a key that was never set; the baked-file caller passes `null` so a
 * missing file stays "unknown"). Any other failure resolves to `null`.
 */
async function fetchCount(url: string, notFoundValue: number | null = null): Promise<number | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      signal: controller.signal,
      headers: { Accept: 'application/json, text/plain, */*' },
    });
    if (res.status === 404) return notFoundValue;
    if (!res.ok) return null;
    const text = await res.text();
    return parseCountText(text);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * The build-time baked counter shipped next to the app (same origin).
 * `null` when there is no page URL to resolve it against (e.g. unit tests).
 */
export function bakedCountUrl(): string | null {
  try {
    const href = globalThis.location?.href;
    return href ? new URL('counter.json', href).href : null;
  } catch {
    return null;
  }
}

/**
 * Returns the visitor count to display. Never `null`: the value is clamped
 * to at least SEED_COUNT, so the toolbar stat always shows a number.
 *
 * Flow: read the shared counter → increment once if this browser was never
 * counted → fall back to the baked file when unreachable → clamp against
 * the local floor and the seed.
 */
export async function loadVisitorCount(): Promise<number> {
  const storage = getStorage();
  const floor = readCachedCount();

  // 1. Read the shared counter (abacus: 404 means "never counted" = 0).
  let value = await fetchCount(GET_URL, 0);

  // 2. First visit ever from this browser → increment exactly once. The
  //    flag is set before the request so a fast reload cannot double-bump;
  //    it is released when the increment cannot be performed or fails.
  let shouldHit = false;
  if (storage) {
    try {
      if (storage.getItem(COUNTED_FLAG_KEY) === null) {
        storage.setItem(COUNTED_FLAG_KEY, new Date().toISOString());
        shouldHit = true;
      }
    } catch {
      shouldHit = false;
    }
  }
  if (shouldHit) {
    if (value === null) {
      // Counter unreachable: do not consume the "counted" flag.
      try {
        storage?.removeItem(COUNTED_FLAG_KEY);
      } catch {
        // storage became unavailable; nothing to undo
      }
    } else {
      const hit = await fetchCount(HIT_URL, 0);
      if (hit !== null) {
        value = hit;
      } else {
        try {
          storage?.removeItem(COUNTED_FLAG_KEY);
        } catch {
          // ignore
        }
      }
    }
  }

  // 3. Live service unreachable (filtered network, outage, adblock) → fall
  //    back to the count baked into the deployed site at build time.
  if (value === null) {
    const bakedUrl = bakedCountUrl();
    if (bakedUrl) value = await fetchCount(bakedUrl);
  }

  // 4. Never show less than the last value we already displayed, nor less
  //    than the seed.
  if (value !== null) {
    const total = Math.max(value, floor ?? 0, SEED_COUNT);
    writeCachedCount(total);
    return total;
  }

  // 5. Nothing reachable: hold the floor (seeded) so the stat still shows.
  return Math.max(floor ?? 0, SEED_COUNT);
}
