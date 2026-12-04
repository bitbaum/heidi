import type { PracticeItem } from "./types.ts";

/**
 * WHICH NEED A QUESTION SERVES, for a learner who gave several reasons.
 *
 * The profile holds what somebody needs the language for (`reasons`), each
 * reason brings its situations, and a sitting on «Meine Situationen» draws
 * from all of them at once. `planSession` deals its new seats to the needs
 * in turn when it is told which need a question belongs to; this says so.
 *
 *   a line of a scene that serves a reason they gave   that reason, the
 *                                                      first of theirs it serves
 *   a line of a scene they chose that serves none      `OWN`: what they
 *                                                      picked by hand is a
 *                                                      need like the others
 *   anything that is not a scene line                  no need: it is dealt
 *                                                      with the rest
 *
 * Returns undefined for a learner with fewer than two reasons: there is
 * nothing to balance, and the sitting is planned as it always was.
 *
 * Pure, and it names no reason and no scene: both come from the caller.
 */
export const OWN = "own";

export function needOf(
  reasons: readonly string[],
  scenes: readonly { id: string; reasons: readonly string[] }[],
): ((item: PracticeItem) => string | undefined) | undefined {
  if (reasons.length < 2) return undefined;
  const need = new Map(scenes.map((scene) => [scene.id, reasons.find((reason) => scene.reasons.includes(reason)) ?? OWN]));
  return (item) => (item.source.kind === "situation" ? need.get(item.source.scene) : undefined);
}
