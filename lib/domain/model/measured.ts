import type { ModelMeasurement } from "../../variety/pack.ts";

/**
 * Whether a model measured on a course is good enough to be offered.
 *
 * WHY DATA AND NOT A LIST OF NAMES. "Don't offer the small model" written as
 * a model id is a judgement nobody can check and nobody will revisit. Each
 * course's pack carries its runs of `pnpm run model:eval`
 * (`measuredModels`, with date and line count), and one floor reads them for
 * every model: below it, a model is not offered in the picker and stands at
 * the end of the chain, where it answers only when nothing better can. A
 * model never measured is offered as before: no evidence is not bad evidence.
 *
 * Report: docs/product/model-evaluation-2026-12-14.md.
 */

/**
 * A model must answer nearly always (a blank answer is a learner left
 * waiting) and be no more than ten points less clean than the best measured
 * model of the course. Relative on purpose: bare-model numbers rise and fall
 * with the course (Valais will be lower for every model), and the question
 * is "is this one much worse than what we have", not an absolute grade.
 */
export const FLOOR = { answered: 0.95, behindBest: 0.1 } as const;

export type Measurements = Readonly<Record<string, ModelMeasurement>>;

export function belowFloor(model: string, measured: Measurements | undefined): boolean {
  const row = measured?.[model];
  if (!measured || !row) return false;
  const best = Math.max(...Object.values(measured).map((r) => r.writeNoLeak));
  return row.answered < FLOOR.answered || row.writeNoLeak < best - FLOOR.behindBest;
}

/** Unmeasured models stand after every measured one that cleared the floor, and before those below it. */
export const UNMEASURED = 1000;
const BELOW = 2000;

/**
 * Where a model stands in the course's own Swiss German rating: 0 is the
 * best measured model, then the next; a model never measured stands at
 * `UNMEASURED`; one below the floor after that, still best first. The chat
 * asks models in this order (`chain.ts`, `link-health.plan`): best to worst,
 * and speed decides only between models the rating cannot tell apart.
 *
 * Ranked by clean writing (no untranslated word left), then by how close the
 * writing came to the reference (chrF), then by understanding.
 */
export function standing(model: string, measured: Measurements | undefined): number {
  const row = measured?.[model];
  if (!measured || !row) return UNMEASURED;
  const ranked = Object.entries(measured).sort(([, a], [, b]) => b.writeNoLeak - a.writeNoLeak || b.writeChrf - a.writeChrf || b.understandChrf - a.understandChrf);
  const rank = ranked.findIndex(([name]) => name === model);
  return belowFloor(model, measured) ? BELOW + rank : rank;
}
