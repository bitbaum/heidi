/**
 * A streak of days, and a weekly goal — counted as gain, never as loss.
 *
 * HEIDI.md §3, revised 2026-09-25: "counts of capability, framed as gain,
 * never loss" stands, and a streak is allowed on exactly those terms. So this
 * module decides two things and keeps them apart:
 *
 *   WHAT IS STORED — the current run and four numbers about the weeks before
 *   it. The last day practised, the run's length, the best run, freezes left,
 *   this week's count, and for each of the last four weeks how many days were
 *   practised against which goal (`past`). Never a list of dates: `history.ts`
 *   refuses to keep anything a study history could be reconstructed from. From
 *   what is here you can learn that somebody practised yesterday, has done so
 *   for six days and managed two days in the week before last; you cannot
 *   learn which days, and nothing older than four weeks is kept at all.
 *
 *   The four weeks exist for one reason: «Nutze ich Heidi gut?» compares a
 *   learner's rhythm with THEIR OWN goal, and "your goal has been higher than
 *   your weeks for three weeks" cannot be said from one week's count.
 *
 *   WHAT IS SHOWN — `view()`. A run that has ended is shown as a fresh start
 *   beside the best run, never as something lost. There is no "streak lost",
 *   no countdown, no reminder: the product has no way to nag, and this module
 *   gives it nothing to nag with.
 *
 * A FREEZE IS FREE AND AUTOMATIC. One missed day is bridged if a freeze is
 * left — nobody has to remember to buy or equip one. You start with one and
 * earn another every seven days in a row, to a maximum of two. A week of
 * illness is not a failure.
 *
 * DAYS ARE THE LEARNER'S OWN CALENDAR DAYS, as `YYYY-MM-DD` in local time.
 * UTC would end somebody's evening session "tomorrow" in Zurich from 01:00
 * or 02:00 in summer.
 */

/** A week that is over: how many days were practised, and the goal it was measured against. */
export type PastWeek = { week: string; days: number; goal: number };

/** How many finished weeks are remembered. Enough for "three weeks running", no more. */
export const PAST_WEEKS = 4;

export type Streak = {
  current: number;
  best: number;
  /** Last local day with practice, `YYYY-MM-DD`, or null before the first. */
  lastDay: string | null;
  freezes: number;
  /** ISO week of `weekDays`, e.g. `2026-W39`. */
  week: string | null;
  weekDays: number;
  /** Days per week the learner aims for, 1–7. */
  weekGoal: number;
  /** The weeks before `week` in which there was practice, newest first, at most `PAST_WEEKS`. */
  past: PastWeek[];
};

export const DEFAULT_WEEK_GOAL = 3;
export const MAX_FREEZES = 2;
const FREEZE_EVERY = 7;

export const EMPTY_STREAK: Streak = {
  current: 0,
  best: 0,
  lastDay: null,
  freezes: 1,
  week: null,
  weekDays: 0,
  weekGoal: DEFAULT_WEEK_GOAL,
  past: [],
};

/** A local calendar day as `YYYY-MM-DD`. */
export function localDay(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function toUtcNoon(day: string): number {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y, m - 1, d, 12);
}

/** Whole days from `a` to `b`. Calendar days, immune to DST. */
export function daysBetween(a: string, b: string): number {
  return Math.round((toUtcNoon(b) - toUtcNoon(a)) / 86_400_000);
}

/**
 * ISO 8601 week, `YYYY-Www`. Weeks start on Monday, as they do here.
 *
 * The standard rule: a week belongs to the year its THURSDAY falls in. That is
 * what makes 1 January 2027 (a Friday) part of 2026-W53, and 3 January 2021
 * (a Sunday) part of 2020-W53 — the boundary cases a hand-rolled week number
 * gets wrong, and which the tests pin.
 */
export function isoWeek(day: string): string {
  const DAY = 86_400_000;
  const t = new Date(toUtcNoon(day));
  const monday0 = (t.getUTCDay() + 6) % 7;
  const thursday = t.getTime() + (3 - monday0) * DAY;
  const year = new Date(thursday).getUTCFullYear();
  const jan4 = Date.UTC(year, 0, 4, 12);
  const jan4Monday0 = (new Date(jan4).getUTCDay() + 6) % 7;
  const firstThursday = jan4 + (3 - jan4Monday0) * DAY;
  const week = 1 + Math.round((thursday - firstThursday) / (7 * DAY));
  return `${year}-W${String(week).padStart(2, "0")}`;
}

/** Record that the learner practised on `today`. Pure; returns the new state. */
export function touch(s: Streak, today: string): Streak {
  const next: Streak = { ...s };

  if (s.lastDay !== today) {
    const gap = s.lastDay === null ? Infinity : daysBetween(s.lastDay, today);
    if (gap === 1) {
      next.current = s.current + 1;
    } else if (gap === 2 && s.freezes > 0) {
      // One missed day, bridged — automatically, without being asked.
      next.freezes = s.freezes - 1;
      next.current = s.current + 1;
    } else if (gap > 0) {
      next.current = 1;
    }
    next.lastDay = today;
    if (next.current > 0 && next.current % FREEZE_EVERY === 0) {
      next.freezes = Math.min(MAX_FREEZES, next.freezes + 1);
    }
    next.best = Math.max(s.best, next.current);

    const week = isoWeek(today);
    // The week that just ended moves into `past`, with the goal it had.
    if (s.week !== null && week !== s.week && s.weekDays > 0) {
      next.past = keepRecent([{ week: s.week, days: s.weekDays, goal: s.weekGoal }, ...s.past], today);
    }
    next.weekDays = week === s.week ? s.weekDays + 1 : 1;
    next.week = week;
  }

  return next;
}

/** The ISO week `n` weeks before the one `day` is in. */
export function weekBefore(day: string, n: number): string {
  const t = new Date(toUtcNoon(day) - n * 7 * 86_400_000);
  return isoWeek(`${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}-${String(t.getUTCDate()).padStart(2, "0")}`);
}

/** One entry per week, only the `PAST_WEEKS` weeks before `today`'s, newest first. */
export function keepRecent(past: readonly PastWeek[], today: string): PastWeek[] {
  const wanted = Array.from({ length: PAST_WEEKS }, (_, i) => weekBefore(today, i + 1));
  return wanted.flatMap((week) => {
    const found = past.filter((p) => p.week === week);
    if (found.length === 0) return [];
    // Two devices may each know part of a week: the fuller count is the honest lower bound.
    return [found.reduce((a, b) => (b.days > a.days ? b : a))];
  });
}

export type WeekMark = {
  week: string;
  days: number;
  goal: number;
  reached: boolean;
  /** The week `today` is in: still open, so it is never read as missed. */
  current: boolean;
};

/**
 * The learner's rhythm against their own goal: the last `PAST_WEEKS` weeks and
 * this one, oldest first. A week without practice is a week with 0 days,
 * measured against the goal in force now (nothing else is known about it).
 */
export function rhythm(s: Streak, today: string): WeekMark[] {
  const now = isoWeek(today);
  const thisWeek = s.week === now ? s.weekDays : 0;
  // A record last touched weeks ago still holds its last week as `week`.
  const known = s.week !== null && s.week !== now ? [{ week: s.week, days: s.weekDays, goal: s.weekGoal }, ...s.past] : s.past;
  const marks: WeekMark[] = [];
  for (let i = PAST_WEEKS; i >= 1; i--) {
    const week = weekBefore(today, i);
    const found = known.find((p) => p.week === week);
    const days = found?.days ?? 0;
    const goal = found?.goal ?? s.weekGoal;
    marks.push({ week, days, goal, reached: days >= goal, current: false });
  }
  marks.push({ week: now, days: thisWeek, goal: s.weekGoal, reached: thisWeek >= s.weekGoal, current: true });
  return marks;
}

/** Set the weekly goal, kept within 1–7. */
export function withWeekGoal(s: Streak, goal: number): Streak {
  const g = Number.isFinite(goal) ? Math.round(goal) : DEFAULT_WEEK_GOAL;
  return { ...s, weekGoal: Math.min(7, Math.max(1, g)) };
}

export type StreakView = {
  /** The run as it stands today — 0 means "start today", never "lost". */
  current: number;
  best: number;
  practisedToday: boolean;
  freezes: number;
  weekDays: number;
  weekGoal: number;
  weekReached: boolean;
};

/**
 * What to show on `today`, without changing anything.
 *
 * A run is still alive if the last practice was today or yesterday, or the day
 * before with a freeze left to bridge it. Otherwise it shows as 0 — which the
 * interface renders as an invitation to start, beside the best run.
 */
export function view(s: Streak, today: string): StreakView {
  const gap = s.lastDay === null ? Infinity : daysBetween(s.lastDay, today);
  const alive = gap <= 1 || (gap === 2 && s.freezes > 0);
  const thisWeek = s.week === isoWeek(today);
  const weekDays = thisWeek ? s.weekDays : 0;
  return {
    current: alive ? s.current : 0,
    best: s.best,
    practisedToday: gap === 0,
    freezes: s.freezes,
    weekDays,
    weekGoal: s.weekGoal,
    weekReached: weekDays >= s.weekGoal,
  };
}

/** Parse what is in storage — the string `createBrowserStore` hands over. */
export function decodeStreak(raw: string): Streak | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const o = parsed as Record<string, unknown>;
  const n = (v: unknown, lo: number, hi: number, fallback: number) =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.trunc(v))) : fallback;
  const day = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
  return {
    current: n(o.current, 0, 100_000, 0),
    best: n(o.best, 0, 100_000, 0),
    lastDay: day(o.lastDay),
    freezes: n(o.freezes, 0, MAX_FREEZES, 1),
    week: typeof o.week === "string" && /^\d{4}-W\d{2}$/.test(o.week) ? o.week : null,
    weekDays: n(o.weekDays, 0, 7, 0),
    weekGoal: n(o.weekGoal, 1, 7, DEFAULT_WEEK_GOAL),
    past: pastWeeks(o.past, n),
  };
}

function pastWeeks(value: unknown, n: (v: unknown, lo: number, hi: number, fallback: number) => number): PastWeek[] {
  if (!Array.isArray(value)) return [];
  const out: PastWeek[] = [];
  for (const row of value) {
    if (!row || typeof row !== "object") continue;
    const { week, days, goal } = row as Record<string, unknown>;
    if (typeof week !== "string" || !/^\d{4}-W\d{2}$/.test(week) || out.some((p) => p.week === week)) continue;
    out.push({ week, days: n(days, 0, 7, 0), goal: n(goal, 1, 7, DEFAULT_WEEK_GOAL) });
  }
  return out.sort((a, b) => b.week.localeCompare(a.week)).slice(0, PAST_WEEKS);
}
