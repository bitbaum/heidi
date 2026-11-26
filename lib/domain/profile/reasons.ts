import { REASONS, type Reason } from "../../situations/pack.ts";

/**
 * Why somebody is learning, and the situations that reason starts with.
 *
 * THE FIVE REASONS AND WHICH SCENES SERVE THEM ARE THE PACKS' (`REASONS` and
 * `Situation.reasons` in `lib/situations/pack.ts`): which moments belong to
 * "work" is a fact about the content, and a scene added to a pack says who it
 * is for on the day it is written. Nothing here names a scene.
 *
 * A REASON CHOOSES A STARTING SET, NOTHING MORE. Picking one fills «Meine
 * Situationen» only while that is still empty; the learner sees the set, can
 * change every tile, and a choice already made is never overwritten.
 */
export { REASONS, type Reason };

export function isReason(value: unknown): value is Reason {
  return typeof value === "string" && (REASONS as readonly string[]).includes(value);
}

/**
 * The scenes a reason starts with, limited to those the caller says a
 * sitting can be opened on, in the order the packs list them.
 */
export function scenesFor(reason: Reason, available: readonly { id: string; reasons: readonly Reason[] }[]): string[] {
  return available.filter((scene) => scene.reasons.includes(reason)).map((scene) => scene.id);
}
