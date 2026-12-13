/**
 * Dataset registry for the practice section (roadmap: practice expansion).
 *
 * A practice challenge = a **template** (mission + reference solution) played
 * against a **dataset** generated from a seed. The shop was the only dataset
 * originally; the registry lets each template declare which dataset it lives
 * on, so challenges can exercise skills the shop schema cannot express
 * (self-joins/hierarchies → employees, time-series → events).
 *
 * `buildChallenge` resolves the template's dataset here and generates the
 * data; the reference solution then runs against it to compute the goal.
 */
import { generateShop } from './generator';
import { generateEmployees } from './employees';
import { generateEvents } from './events';

/** The output every generator must produce (same shape the engine consumes). */
export interface GeneratedDataset {
  /** Schema DDL. */
  schema: string;
  /** Deterministic INSERT statements for the seed. */
  seedSql: string;
}

export type DatasetId = 'shop' | 'employees' | 'events';

/** Dataset id → generator. Adding a dataset = a generator + an entry here. */
export const DATASET_GENERATORS: Record<
  DatasetId,
  (seed: number) => GeneratedDataset
> = {
  shop: generateShop,
  employees: generateEmployees,
  events: generateEvents,
};

/** Generate the dataset for `id` from `seed` (deterministic). */
export function generateDataset(id: DatasetId, seed: number): GeneratedDataset {
  return DATASET_GENERATORS[id](seed);
}