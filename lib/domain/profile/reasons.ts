import { REASONS, type Reason } from "../../situations/pack.ts";

/**
 * Why somebody is learning, and the situations that reason starts with.
 *
 * THE FIVE REASONS AND WHICH SCENES SERVE THEM ARE THE PACKS' (`REASONS` and
 * `Situation.reasons` in `lib/situations/pack.ts`): which moments belong to
 * "work" is a fact about the content, and a scene added to a pack says who it
 * is for on the day it is written. Nothing here names a scene.
 *
 * SEVERAL AT ONCE (2026-12-03). It was one choice, and a nurse with a child
 * at school had to say which of the two she was. The reasons are a set now.
 *
 * A REASON BRINGS ITS SITUATIONS AND TAKES THEM WITH IT, NOTHING MORE
 * (`situationsAfter`). The learner sees the set on the next screen and can
 * change every tile; a situation they picked for another reason, or for none,
 * is never touched by a reason they did not give.
 */
export { REASONS, type Reason };

export function isReason(value: unknown): value is Reason {
  return typeof value === "string" && (REASONS as readonly string[]).includes(value);
}

type Available = readonly { id: string; reasons: readonly Reason[] }[];

/**
 * The scenes that serve any of these reasons, limited to those the caller
 * says a sitting can be opened on, in the order the packs list them.
 */
export function scenesFor(reasons: Reason | readonly Reason[], available: Available): string[] {
  const wanted: readonly Reason[] = typeof reasons === "string" ? [reasons] : reasons;
  return available.filter((scene) => scene.reasons.some((reason) => wanted.includes(reason))).map((scene) => scene.id);
}

/**
 * The reasons a course can serve: those at least one of its scenes is for,
 * in the order of `REASONS`. A reason no scene serves would bring no
 * situation with it, so it is not offered: a course without a hospital or a
 * care home has no «care» tile (seen on the Swiss French profile,
 * 2026-12-17).
 */
export function reasonsServed(available: Available): Reason[] {
  return REASONS.filter((reason) => available.some((scene) => scene.reasons.includes(reason)));
}

/**
 * «Meine Situationen» after the reasons changed from `before` to `after`.
 *
 *   a reason given    its situations join the chosen ones;
 *   a reason dropped  its situations leave, except those another reason still
 *                     given also serves;
 *   everything else   stays exactly as it was, in its order.
 *
 * So taking a reason back undoes what giving it did, and a tile the learner
 * chose by hand under a reason they keep is not lost.
 */
export function situationsAfter(chosen: readonly string[], before: readonly Reason[], after: readonly Reason[], available: Available): string[] {
  const dropped = before.filter((reason) => !after.includes(reason));
  const given = after.filter((reason) => !before.includes(reason));
  const leaving = new Set(scenesFor(dropped, available).filter((id) => !scenesFor(after, available).includes(id)));
  const kept = chosen.filter((id) => !leaving.has(id));
  return [...kept, ...scenesFor(given, available).filter((id) => !kept.includes(id))];
}
