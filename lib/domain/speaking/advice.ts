import type { Delivery } from "@bitbaum/speechkit";
import type { Note } from "./feedback.ts";
import type { LadderView } from "./ladder.ts";
import type { Meaning, NoMeaning } from "./meaning.ts";

/**
 * ONE next step. Never a list.
 *
 * After a take there is a great deal that could be said: the recording, the
 * pauses, the meaning, the trend. A learner can act on one thing. This file
 * picks it, in the order that makes the next attempt worth more than this
 * one:
 *
 *   1. a recording nothing can be said about — fix the recording first;
 *   2. nothing to read where the meaning is judged from text — type it;
 *   3. the meaning did not get across — say the point that was missing;
 *   4. a ladder with a step left that is SHORTER than this take — again,
 *      shorter. After a four-second take «the same again, in 90 seconds»
 *      asked for more, not less (reported 2026-12-17): the 4/3/2 ladder
 *      only means something once a take has filled the step below it;
 *   5. got stuck somewhere — the same thing once more;
 *   6. otherwise — the next task.
 *
 * It never rates the speaker and never mentions how they sounded.
 */
export type Advice =
  | { id: "record-longer" }
  | { id: "come-closer" }
  | { id: "move-back" }
  | { id: "type-what-you-said" }
  | { id: "say-missing"; point: string }
  | { id: "say-it-again" }
  | { id: "again-shorter"; seconds: number }
  | { id: "same-again" }
  | { id: "next-task" };

export const ADVICE_IDS = ["record-longer", "come-closer", "move-back", "type-what-you-said", "say-missing", "say-it-again", "again-shorter", "same-again", "next-task"] as const;

export function nextAction(args: {
  delivery: Delivery;
  notes: readonly Note[];
  /** The verdict, or why there is none. */
  meaning: Meaning | NoMeaning | null;
  ladder: LadderView | null;
}): Advice {
  const { delivery, notes, meaning, ladder } = args;
  const has = (id: Note["id"]) => notes.some((n) => n.id === id);

  if (delivery.problems.includes("too-short")) return { id: "record-longer" };
  if (delivery.problems.includes("too-quiet")) return { id: "come-closer" };
  if (delivery.problems.includes("clipped")) return { id: "move-back" };

  if (meaning === "nothing-typed") return { id: "type-what-you-said" };
  if (meaning && typeof meaning === "object" && meaning.verdict !== "yes") {
    return meaning.missing.length > 0 ? { id: "say-missing", point: meaning.missing[0] } : { id: "say-it-again" };
  }

  if (ladder && ladder.nextSeconds !== null && ladder.done > 0 && delivery.totalMs > ladder.nextSeconds * 1000) return { id: "again-shorter", seconds: ladder.nextSeconds };
  if (has("longest-pause") || has("hunting-for-words") || has("more-pauses-than-before")) return { id: "same-again" };
  return { id: "next-task" };
}
