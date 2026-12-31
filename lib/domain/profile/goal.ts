import { INDUSTRY_IDS } from "../../situations/industries/names.ts";

/**
 * A GOAL WITH A DATE, and the work a learner does.
 *
 * The profile knew why somebody learns (`reasons`) and what is coming up this
 * week (`immediate`), but not the one thing that sets a pace: «fide in
 * March», «I start in Lausanne on 1 February». Both are something the
 * learner says, never inferred, and each changes what a round leans toward
 * (`practice/lean.ts`) and what the next step says («6 weeks to go»).
 *
 *   exam   a test on a date: the paths a course marks for an exam lead
 *   start  a new job or a new place on a date: the paths marked for a start
 *   event  anything else with a date: only the countdown
 *
 * THE WORK (`role`): one tap from a short list, plus «other» with a few
 * words of their own. Each course answers a role with the situations it has
 * for that industry (`LeanTable.roles`) and with the reasons and interests it
 * stands for (`practice/lean.ts`), so nothing here names a scene or a language.
 *
 * Pure. Stored in the profile record, so it travels wherever the profile
 * does (sync included: `progress/merge.ts` takes the newer record whole).
 */
export const GOAL_KINDS = ["exam", "start", "event"] as const;
export type GoalKind = (typeof GOAL_KINDS)[number];

export type Goal = { kind: GoalKind; label?: string; date: string };

/** The industries the site knows (`situations/industries/names.ts`), and anything else in the learner's own words. */
export const ROLES = [...INDUSTRY_IDS, "other"] as const;
export type Role = (typeof ROLES)[number];

export type WorkRole = { kind: Role; label?: string };

/** A few words: «fide A2», «Spitex Lausanne». Longer is a note, not a label. */
export const LABEL_MAX = 40;

export function isGoalKind(value: unknown): value is GoalKind {
  return typeof value === "string" && (GOAL_KINDS as readonly string[]).includes(value);
}

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

/**
 * A label as it may be stored: trimmed, spaces folded, at most `LABEL_MAX`,
 * no markup, no address and no link. Anything else is no label (null).
 */
export function cleanLabel(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const label = value.replace(/\s+/g, " ").trim();
  if (!label || label.length > LABEL_MAX) return null;
  if (/[<>@/\\]/.test(label) || /https?:|www\./i.test(label)) return null;
  return label;
}

/** A calendar day, `YYYY-MM-DD`, that exists. */
const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isDay(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const m = DAY.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

export function decodeGoal(value: unknown): Goal | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const { kind, label, date } = value as Record<string, unknown>;
  if (!isGoalKind(kind) || !isDay(date)) return undefined;
  const clean = cleanLabel(label);
  return { kind, ...(clean ? { label: clean } : {}), date };
}

export function decodeRole(value: unknown): WorkRole | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const { kind, label } = value as Record<string, unknown>;
  if (!isRole(kind)) return undefined;
  // Only «other» carries words of its own: the listed roles are named by the interface.
  const clean = kind === "other" ? cleanLabel(label) : null;
  return { kind, ...(clean ? { label: clean } : {}) };
}

const MS_DAY = 86_400_000;

/** The local calendar day of `now`, as `YYYY-MM-DD`. */
export function dayOf(now: Date): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Whole days from today to the goal's day: 0 on the day, negative once it has passed. */
export function daysTo(goal: Pick<Goal, "date">, now: Date): number {
  const [y, m, d] = goal.date.split("-").map(Number) as [number, number, number];
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((Date.UTC(y, m - 1, d) - today) / MS_DAY);
}

/** Whether the goal still lies ahead (today counts). A goal that has passed changes nothing. */
export function goalAhead(goal: Pick<Goal, "date"> | null | undefined, now: Date): boolean {
  return Boolean(goal) && daysTo(goal!, now) >= 0;
}

/**
 * How far away, as the next step says it: weeks while it is two weeks or
 * more away, days in the last fortnight, null once it has passed. Weeks are
 * rounded down, so «3 weeks» never means two and a half.
 */
export function countdown(goal: Pick<Goal, "date"> | null | undefined, now: Date): { unit: "weeks" | "days"; n: number } | null {
  if (!goal) return null;
  const days = daysTo(goal, now);
  if (days < 0) return null;
  return days >= 14 ? { unit: "weeks", n: Math.floor(days / 7) } : { unit: "days", n: days };
}
