/**
 * Events dataset generator — the practice section's time-series playground
 * (roadmap: practice expansion).
 *
 * Timestamped user events spread over a week. The shape feeds the
 * window-function / LAG / date-template family: running totals per day,
 * gaps between consecutive events, hour-of-day and weekday buckets.
 *
 * Guarantees the templates rely on (documented so they never regress):
 * 1. At least two users have events (users 1 and 2 are always seeded).
 * 2. At least two distinct event types ('click' and 'view' are always seeded).
 * 3. Events span at least two days (day 0 and day 1 are always seeded).
 * 4. Same seed ⇒ byte-identical SQL (deterministic).
 */
import type { GeneratedDataset } from './datasets';
import { mulberry32, pick, randInt } from './prng';

export const eventsSchema = `
CREATE TABLE events (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL,
  event_type TEXT NOT NULL,
  event_ts TEXT NOT NULL,
  value REAL NOT NULL
);
`;

const EVENT_TYPES = ['click', 'view', 'purchase', 'login', 'logout'] as const;

const EVENT_BASE_UTC = Date.UTC(2024, 0, 1);
const DAY_MS = 86_400_000;
/** Events are spread across a 7-day window (2024-01-01 .. 2024-01-07). */
const EVENT_MAX_DAY = 6;

interface EventRow {
  id: number;
  userId: number;
  eventType: string;
  eventTs: string;
  value: number;
}

export function generateEvents(seed: number): GeneratedDataset {
  const rng = mulberry32(seed);

  const userCount = randInt(rng, 4, 6);
  const eventCount = randInt(rng, 24, 44);
  const users: number[] = Array.from({ length: userCount }, (_, i) => i + 1);

  const tsOf = (day: number): string => {
    const hour = randInt(rng, 0, 23);
    const minute = randInt(rng, 0, 59);
    const second = randInt(rng, 0, 59);
    const base = EVENT_BASE_UTC + day * DAY_MS;
    const d = new Date(base + hour * 3_600_000 + minute * 60_000 + second * 1000);
    return d.toISOString().slice(0, 19).replace('T', ' ');
  };
  const valueOf = (): number => Math.round((1 + rng() * 99) * 10) / 10;

  const rows: EventRow[] = [];
  for (let id = 1; id <= eventCount; id += 1) {
    // Bake the guarantees into the first two events, keep the rest random.
    let userId: number;
    let eventType: string;
    let day: number;
    if (id === 1) {
      userId = 1;
      eventType = 'click';
      day = 0;
    } else if (id === 2) {
      userId = 2;
      eventType = 'view';
      day = 1;
    } else {
      userId = pick(rng, users);
      eventType = pick(rng, EVENT_TYPES);
      day = randInt(rng, 0, EVENT_MAX_DAY);
    }
    rows.push({ id, userId, eventType, eventTs: tsOf(day), value: valueOf() });
  }

  const sql = rows
    .map((e) => `  (${e.id}, ${e.userId}, '${e.eventType}', '${e.eventTs}', ${e.value})`)
    .join(',\n');

  const seedSql = `
INSERT INTO events (id, user_id, event_type, event_ts, value) VALUES
${sql};
`;

  return { schema: eventsSchema, seedSql };
}