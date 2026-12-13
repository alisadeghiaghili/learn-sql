/**
 * Challenge builder (roadmap R10b): seed + template ⇒ a complete, playable
 * challenge. The goal is **computed, not hand-written**: the reference
 * solution runs against the seed-generated shop and its actual result set
 * becomes the win condition. `practice.test.ts` proves the whole chain for
 * many seeds × all templates.
 */
import { createDatabase } from '../engine/db';
import type { WinCondition } from '../engine/types';
import type { Localized } from '../levels/types';
import { generateDataset } from './datasets';
import { practiceTemplates, type PracticeTemplate } from './templates';

export interface PracticeChallenge {
  /** Template id — with `seed` this is the challenge's stable identity. */
  templateId: string;
  /** The seed the shop was generated from (shareable). */
  seed: number;
  /** The mission text (trilingual). */
  prompt: Localized;
  /** Schema DDL for the challenge database. */
  schema: string;
  /** Deterministic INSERT statements. */
  seedSql: string;
  /** Reference solution (shown via "show solution", used to build the goal). */
  solution: string;
  golfPar: number;
  /** Win condition computed from the reference solution's real result.
   *  Practice challenges are always result goals (the engine computed the
   *  rows), so the type is narrowed to the result variant. */
  goal: Extract<WinCondition, { type: 'result' }>;
}

export function getTemplate(templateId: string): PracticeTemplate | undefined {
  return practiceTemplates.find((t) => t.id === templateId);
}

/**
 * Build one challenge. Async because the goal comes from a real engine run.
 * Deterministic: identical (seed, templateId) ⇒ identical challenge.
 */
export async function buildChallenge(
  seed: number,
  templateId: string,
): Promise<PracticeChallenge> {
  const template = getTemplate(templateId);
  if (!template) throw new Error(`unknown practice template: ${templateId}`);

  const data = generateDataset(template.dataset, seed);
  const db = await createDatabase(data.schema, data.seedSql);
  try {
    const res = db.run(template.referenceSolution).result;
    const goal: WinCondition = {
      type: 'result',
      columns: res.columns,
      rows: res.rows,
      orderMatters: false,
      requires: ['select'],
    };
    return {
      templateId,
      seed,
      prompt: template.prompt,
      schema: data.schema,
      seedSql: data.seedSql,
      solution: template.referenceSolution,
      golfPar: template.golfPar,
      goal,
    };
  } finally {
    db.close();
  }
}
