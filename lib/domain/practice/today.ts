import type { Stats } from "./stats.ts";

/**
 * WHAT WAS ANSWERED RIGHT TODAY, on any screen: a practice sitting, a
 * situation run or the warm-up all write the same per-subject record
 * (`stats.ts`, through `commitAnswer`).
 *
 * THE OWNER, 2026-12-03: "Can we ensure that those questions don't repeat
 * themselves unless a person made a mistake?" — after practising and then
 * opening the Apéro situation, where «Chumm guet hei!» and «Nehmen Sie sich
 * ein Glas.» came straight back. The schedule (`memory.ts`) already rests a
 * QUESTION answered right; what came back was the same SUBJECT in another
 * form, and the same line in a run that did not ask the schedule at all.
 *
 * So the rule is stated on the subject (`subjectOf`): answered right today and
 * not answered wrong today means it is not asked again today in a NEW sitting
 * or run. A wrong answer today lifts that, because a mistake is the one reason
 * to see it again. A review the schedule says is due still comes: that date
 * was set on an earlier day, and keeping it is what spacing is.
 *
 * "Today" is the local day of the device, the same day the streak counts.
 */
export function startOfDay(now: Date): number {
  const day = new Date(now.getTime());
  day.setHours(0, 0, 0, 0);
  return day.getTime();
}

/** Whether one subject's record says: right today, and not wrong today. */
export function rightToday(stat: Stats[string] | undefined, now: Date): boolean {
  if (!stat) return false;
  const from = startOfDay(now);
  if (stat.at < from || stat.right === 0) return false;
  const wrongAt = stat.wrong ?? stat.miss?.at;
  return wrongAt === undefined || wrongAt < from;
}

/** The subjects answered right today and not wrong today. */
export function knownToday(stats: Stats, now: Date): Set<string> {
  const out = new Set<string>();
  for (const [subject, stat] of Object.entries(stats)) if (rightToday(stat, now)) out.add(subject);
  return out;
}
