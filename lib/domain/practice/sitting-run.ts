import { nudgeOf } from "./difficulty.ts";
import type { Outcome, SittingPlan } from "./resume.ts";
import { requeue, swapFresh, type Plan } from "./session.ts";
import type { PracticeItem } from "./types.ts";

/**
 * A sitting while it runs: what one answer does to the queue, to the level,
 * and to the count of answers in a row.
 *
 * These were closures inside the session component, reading and writing its
 * state. As functions of values they can be tested, and the component is left
 * with the part that is actually about React: holding the state and drawing it.
 */

export type Given = { id: string; outcome: Outcome };

/** How many questions have had their first answer: where the next run starts. */
export function firstCount(outcomes: readonly { id: string }[]): number {
  return new Set(outcomes.map((o) => o.id)).size;
}

/** Whether `id` has been answered in this sitting already: an answer to it now is a second attempt. */
export function answeredBefore(outcomes: readonly { id: string }[], id: string): boolean {
  return outcomes.some((o) => o.id === id);
}

/** Answers right in a row at the end of the sitting so far: what "3 in Folge" counts. */
export function rightRun(outcomes: readonly { outcome: string }[]): number {
  let n = 0;
  for (let i = outcomes.length - 1; i >= 0 && outcomes[i].outcome === "right"; i--) n++;
  return n;
}

/**
 * What the level should do after this first answer (`nudgeOf`): a run of
 * right ones suggests a step up, repeated misses a step down.
 *
 * `from` is where the run being read starts: the number of first answers when
 * the level last changed, so one streak is not two suggestions. Returns the
 * step, how many of the run were right (for the line that says why), and the
 * count of first answers including this one (the next `from`).
 */
export function nudgeAfter(before: readonly Given[], answer: Given, from: number): { step: -1 | 0 | 1; right: number; answered: number } {
  const all = [...before, answer].filter((o, i, list) => list.findIndex((other) => other.id === o.id) === i);
  const run = all.slice(from);
  return { step: nudgeOf(run.map((o) => o.outcome)), right: run.filter((o) => o.outcome === "right").length, answered: all.length };
}

/**
 * The queue after the question at `at` was missed: it comes back once before
 * the sitting ends (`requeue` decides where).
 *
 * `asked` is what was answered BEFORE this answer: an item already in it is
 * on its second attempt and does not come back again.
 */
export function withMissed(queue: readonly PracticeItem[], at: number, asked: readonly string[]): PracticeItem[] {
  const missed = queue[at];
  if (!missed) return [...queue];
  return [...queue.slice(0, at + 1), ...requeue({ remaining: queue.slice(at + 1), item: missed, asked })];
}

/** The NEW questions still ahead of `at` that have not been reached: what a change of level may swap. */
export function swappableAhead(queue: readonly PracticeItem[], at: number, plan: SittingPlan): PracticeItem[] {
  const isNew = new Set([...plan.fresh, ...plan.beyond]);
  const reached = new Set(queue.slice(0, at + 1).map((i) => i.id));
  return queue.slice(at + 1).filter((i) => isNew.has(i.id) && !reached.has(i.id));
}

/**
 * The sitting after its level moved: the new questions still ahead swapped
 * for `swap`'s, and the plan's lists of what is new brought into line.
 * Reviews and second attempts stay; they are not here because of a level.
 */
export function swapLevel(
  queue: readonly PracticeItem[],
  at: number,
  plan: SittingPlan,
  swap: Pick<Plan, "items" | "fresh" | "beyond">,
): { session: PracticeItem[]; plan: SittingPlan } {
  const ahead = swappableAhead(queue, at, plan);
  const gone = new Set(ahead.slice(0, swap.items.length).map((i) => i.id));
  return {
    session: swapFresh({ queue, at, fresh: [...plan.fresh, ...plan.beyond], replacements: swap.items }),
    plan: {
      fresh: [...plan.fresh.filter((id) => !gone.has(id)), ...swap.fresh],
      beyond: [...plan.beyond.filter((id) => !gone.has(id)), ...swap.beyond],
      left: plan.left,
    },
  };
}
