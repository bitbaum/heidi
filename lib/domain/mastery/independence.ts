import { dayOf, type Day, type Evidence } from "./evidence.ts";

/**
 * «INDEPENDENT n OF m», AND WHY A REVIEW IS RECOMMENDED (L08).
 *
 * The evidence keeps, per day, every first answer and, among them, the
 * independent ones (`assist.ts`: typed, no hint, no model). This reads a
 * window of days into the two counts the progress page shows side by side —
 * all answers, and the ones the learner gave alone — and the reasons a review
 * is recommended, each one a fact of the record:
 *
 *   overdue       something the learner had learned is overdue in the schedule
 *   missed        first answers were missed in the window
 *   alone-missed  answers given alone were missed in the window
 *   supported     there were right answers, but none given alone: nothing yet
 *                 shows the learner producing it without help
 *   level         a kind of question has not been answered right at its
 *                 hardest level (a topic's mastery only)
 *
 * Most pressing first. `mastery.ts` uses the same reasons for one topic.
 */
export type ReviewReason = "overdue" | "missed" | "alone-missed" | "supported" | "level";

export type Counts = { asked: number; missed: number; alone: number; aloneMissed: number };

/** The window both the progress page and a topic's mastery read. */
export const WINDOW_DAYS = 14;

export function countsOf(days: readonly Day[], now: Date, windowDays: number = WINDOW_DAYS): Counts {
  const today = dayOf(now);
  const out: Counts = { asked: 0, missed: 0, alone: 0, aloneMissed: 0 };
  for (const [day, asked, missed, alone = 0, aloneMissed = 0] of days) {
    if (today - day >= windowDays) continue;
    out.asked += asked;
    out.missed += missed;
    out.alone += alone;
    out.aloneMissed += aloneMissed;
  }
  return out;
}

export function reviewReasons(c: Counts, extra: { overdue: boolean; level?: boolean }): ReviewReason[] {
  const out: ReviewReason[] = [];
  if (extra.overdue) out.push("overdue");
  if (c.missed > 0) out.push("missed");
  if (c.aloneMissed > 0) out.push("alone-missed");
  if (c.asked > c.missed && c.alone === 0) out.push("supported");
  if (c.asked > 0 && extra.level) out.push("level");
  return out;
}

export type Independence = {
  /** Every first answer in the window, right of asked; null with none. */
  all: { right: number; asked: number } | null;
  /** The independent ones among them; null with none. Never more than `all`. */
  alone: { right: number; asked: number } | null;
  review: ReviewReason[];
};

/** The whole course (`all` area), for the progress page. `overdue`: anything due in the schedule beyond its grace. */
export function independenceOf(evidence: Evidence, now: Date, overdue: boolean): Independence {
  const c = countsOf(evidence.all?.days ?? [], now);
  return {
    all: c.asked === 0 ? null : { right: c.asked - c.missed, asked: c.asked },
    alone: c.alone === 0 ? null : { right: c.alone - c.aloneMissed, asked: c.alone },
    review: reviewReasons(c, { overdue }),
  };
}
