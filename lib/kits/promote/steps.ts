import type { Done } from "./model.ts";

type Timed = { id: string; again?: number };

const DAY = 86_400_000;

/** When a step was last done, or null. */
export function lastDone(id: string, done: readonly Done[]): Date | null {
  const times = done.filter((d) => d.step === id).map((d) => Date.parse(d.at)).filter(Number.isFinite);
  return times.length ? new Date(Math.max(...times)) : null;
}

export type StepState = { state: "new" } | { state: "due"; last: Date } | { state: "done"; last: Date; next: Date | null };

export function stateOf(step: Timed, done: readonly Done[], now: Date): StepState {
  const last = lastDone(step.id, done);
  if (!last) return { state: "new" };
  if (!step.again) return { state: "done", last, next: null };
  const next = new Date(last.getTime() + step.again * DAY);
  return next <= now ? { state: "due", last } : { state: "done", last, next };
}

/**
 * THE ONE THING TO DO NOW: the first step never done, in the order they are
 * written; after that the one waiting longest. Null when nothing is due.
 */
export function nextStep<S extends Timed>(steps: readonly S[], done: readonly Done[], now: Date): S | null {
  const fresh = steps.find((s) => !lastDone(s.id, done));
  if (fresh) return fresh;
  const waiting = steps
    .map((s) => ({ s, is: stateOf(s, done, now) }))
    .flatMap(({ s, is }) => (is.state === "due" ? [{ s, since: is.last.getTime() + s.again! * DAY }] : []))
    .sort((a, b) => a.since - b.since);
  return waiting[0]?.s ?? null;
}

/** When something is due again, for «nothing to do until …»; null if nothing ever is. */
export function nextDate(steps: readonly Timed[], done: readonly Done[], now: Date): Date | null {
  const dates = steps.map((s) => stateOf(s, done, now)).flatMap((is) => (is.state === "done" && is.next ? [is.next] : []));
  return dates.length ? new Date(Math.min(...dates.map(Number))) : null;
}
