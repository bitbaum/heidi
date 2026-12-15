/**
 * HOW THE LEARNER WANTS PRACTICE PRESENTED (L07): two preferences that each
 * visibly change what Heidi does, kept in the profile record (`profile.ts`).
 *
 *   sessionLength    how many questions a sitting holds: `short` fits a tram
 *                    stop, `standard` is the sitting the product was built on
 *                    (`SESSION_SIZE`), `long` is for an evening
 *   correctionStyle  how the conversation partner corrects what the learner
 *                    wrote (`conversePrompt`): `inline` says the right way at
 *                    the start of its reply, `after` leaves the reply alone
 *                    and lists the fixes beside it, `off` lets the talk run
 *
 * Absent means the default, which is what the product did before either
 * existed, so a record written before 2026-12-15 behaves as it did.
 */
export type SessionLength = "short" | "standard" | "long";
export type CorrectionStyle = "inline" | "after" | "off";

export const SESSION_LENGTHS = ["short", "standard", "long"] as const satisfies readonly SessionLength[];
export const CORRECTION_STYLES = ["inline", "after", "off"] as const satisfies readonly CorrectionStyle[];

export const DEFAULT_LENGTH: SessionLength = "standard";
export const DEFAULT_CORRECTION: CorrectionStyle = "inline";

export function isSessionLength(value: unknown): value is SessionLength {
  return (SESSION_LENGTHS as readonly unknown[]).includes(value);
}

export function isCorrectionStyle(value: unknown): value is CorrectionStyle {
  return (CORRECTION_STYLES as readonly unknown[]).includes(value);
}

/** A sitting's size for this preference, from the mode's own (`sessionSize`). Never below three. */
export function sizedFor(base: number, length: SessionLength = DEFAULT_LENGTH): number {
  if (length === "short") return Math.max(3, Math.round(base * 0.625));
  if (length === "long") return Math.round(base * 1.5);
  return base;
}
