/**
 * THE WRITING-HELP METER, as the screen reads it: the shapes and the two
 * small decisions that need no server (`assist.ts` counts; this file only
 * says what a count means). Nothing is imported here, so the pill under a
 * message box can use it without pulling a model client into the browser.
 */
export type WritingTier = "free" | "plus" | "max";

/** At this many taps left, or fewer, the meter says where there is more. */
export const WRITING_NUDGE_AT = 5;

/**
 * What the meter under the box says besides the number: nothing, where there
 * is more (`low`), or that today's are used up (`spent`). Never a dialog and
 * never a block on sending: it is a line and a link.
 */
export function writingNudge(left: number): "none" | "low" | "spent" {
  return left <= 0 ? "spent" : left <= WRITING_NUDGE_AT ? "low" : "none";
}

/** The plan with more taps than this one, or null for Max. */
export const writingUpgrade = (tier: WritingTier): "plus" | "max" | null => (tier === "free" ? "plus" : tier === "plus" ? "max" : null);

export type WritingMeter = { left: number; cap: number; /** When the count starts again: the next midnight UTC, as a time. */ resetsAt: number; upgrade: "plus" | "max" | null };
