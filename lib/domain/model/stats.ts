/**
 * How each model has actually done here, since this process started.
 *
 * WHY. The chat lets a reader pick a model, and `/models` is where they find
 * out which one to pick. A list of names says nothing about that; what does
 * is what this product measures on every turn anyway:
 *
 *   answers      turns this model served
 *   clean        of those, how many passed the dialect gate on the FIRST try
 *                (no foreign forms, no retry needed) — the thing a learner
 *                cannot check for themselves
 *   retried      how many needed the gate's second chance
 *   ms           time to a finished answer, for a median
 *
 * In memory, per process: every chat surface feeds it (the dock's drafts are
 * stored nowhere else), and a deploy starts it again. `/models` says so, and
 * adds the stored, signed-in answers of the last 30 days beside it.
 *
 * No content, no reader: a model id and four numbers.
 */

export type ModelTurn = { model: string; cleanFirstTry: boolean; retried: boolean; ms: number };

type Row = { answers: number; clean: number; retried: number; times: number[] };

/** Enough samples for a stable median without the array growing forever. */
const MAX_TIMES = 200;

const rows = new Map<string, Row>();
let since = Date.now();

export function recordTurn(turn: ModelTurn): void {
  if (!turn.model || turn.model === "unknown") return;
  const row = rows.get(turn.model) ?? { answers: 0, clean: 0, retried: 0, times: [] };
  row.answers += 1;
  if (turn.cleanFirstTry) row.clean += 1;
  if (turn.retried) row.retried += 1;
  row.times.push(Math.max(0, Math.round(turn.ms)));
  if (row.times.length > MAX_TIMES) row.times.shift();
  rows.set(turn.model, row);
}

export type ModelStat = { model: string; answers: number; cleanRate: number; retried: number; medianMs: number | null };

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

export function modelStats(): { since: number; models: ModelStat[] } {
  return {
    since,
    models: [...rows.entries()].map(([model, r]) => ({
      model,
      answers: r.answers,
      cleanRate: r.answers ? r.clean / r.answers : 0,
      retried: r.retried,
      medianMs: median(r.times),
    })),
  };
}

/** Test seam. */
export function resetModelStats(): void {
  rows.clear();
  since = Date.now();
}
