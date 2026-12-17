import type { ProfileRecord } from "./profile.ts";

/**
 * WHAT A PROFILE SAYS ABOUT THE PERSON, NOT THE COURSE: what they learn for,
 * what they like, their work, a goal with a date, their name at the
 * Stammtisch and how they want to practise. Each course keeps its own
 * profile (`browser/course-store.ts`), so an engineer who set Zurich German
 * up with «work, moving, office, fide in March» and then opened Swiss
 * Standard German was asked all of it again, from «How much Zurich German do
 * you follow?» (walked 2026-12-16).
 *
 * What stays with the course is left: how much of it they follow, the dialect
 * around them, the language meanings are shown in, the lessons passed.
 */
export const PERSON_FIELDS = ["reasons", "interests", "role", "goal", "name", "meet", "sessionLength", "correctionStyle", "rude", "chat"] as const satisfies readonly (keyof ProfileRecord)[];

/** Whether a course's profile says enough about the person to bring along: set up, or a reason given. */
export function worthCarrying(record: ProfileRecord | null | undefined): record is ProfileRecord {
  return Boolean(record && (record.setup?.state === "done" || (record.reasons?.length ?? 0) > 0));
}

/**
 * `into` with the person's answers from `from`, and its setup marked done:
 * nothing is asked again that was answered once. A field `from` never
 * answered is left as `into` has it.
 */
export function carriedOver(from: ProfileRecord, into: ProfileRecord | null, now: Date): ProfileRecord {
  const at = now.toISOString();
  const person = Object.fromEntries(PERSON_FIELDS.flatMap((field) => (from[field] === undefined ? [] : [[field, from[field]]])));
  return { ...(into ?? {}), ...person, setup: { state: "done", at }, at };
}
