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
