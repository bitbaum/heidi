/**
 * DEADLINES: what is due, when, to whom, and what happens if it is missed.
 *
 * Built for two findings in docs/product/executive-portal-research-2026-12-14.md:
 *
 *  - lenders read a late or incomplete pack as an early warning (Forvis
 *    Mazars), and a late report can be a technical default (Orrick). So each
 *    loan carries its reporting duty (how often, how many days after the
 *    period), and every pack sent is logged with the day it went out;
 *  - solo founders: "there's no clear system that tells you: What forms you
 *    owe, When you owe them, What happens if you miss them" (HN 45042589).
 *    So every duty is entered once and comes back by itself.
 *
 * The kit knows no country and no law. It holds no tax or filing dates of
 * its own: every duty is entered by the owner (or by an app from a source it
 * opened), with what happens if it is missed and where that was read.
 *
 * Pure: the same duties, the same log and the same `now` give the same
 * calendar. Days are UTC calendar days, written `YYYY-MM-DD`.
 */

export type Kind = "lender" | "investor" | "tax" | "accounts" | "grant" | "renewal" | "other";

export type Rule =
  /** Once, on a day. */
  | { kind: "once"; on: string }
  /** From `first` on, every `everyMonths` months on the same day of the month (the 31st falls back to a shorter month's last day). */
  | { kind: "every"; first: string; everyMonths: number; until?: string | null }
  /**
   * A report on a period: periods are calendar months, quarters (every 3),
   * half-years (6) or years (12), ending at the month's last day; the report
   * is due `days` days after it. Starts with the first period that ends on
   * or after `since`.
   */
  | { kind: "after-period"; everyMonths: 1 | 3 | 6 | 12; days: number; since: string; until?: string | null };

export type Duty = {
  /** Stable key of the duty; the log refers to it ("loan:acme", "entry:42"). */
  subject: string;
  title: string;
  kind: Kind;
  rule: Rule;
  /** To whom it goes, in the owner's words. */
  to?: string;
  /** What happens if it is missed, in the words of the agreement, the law or the source. */
  missed?: string;
  /** Where `missed` (or the duty itself) was read. */
  source?: string;
};

/** One thing done: the duty, the due day it settles, the day it was sent or filed. */
export type Done = { subject: string; due: string; on: string; to?: string; note?: string };

export type Status = "done" | "done-late" | "overdue" | "soon" | "later";

export type Occurrence = {
  subject: string;
  title: string;
  kind: Kind;
  due: string;
  status: Status;
  /** Days from today to the due day; negative when past. */
  daysLeft: number;
  /** For a report on a period: the period's last day. */
  periodEnd?: string;
  done?: Done;
  to?: string;
  missed?: string;
  source?: string;
};

const DAY = 86_400_000;
export const SOON_DAYS = 14;

export const dayOf = (d: Date) => d.toISOString().slice(0, 10);
const at = (day: string) => new Date(`${day}T00:00:00.000Z`);
export const isDay = (text: string) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(at(text).getTime()) && dayOf(at(text)) === text;
const addDays = (day: string, n: number) => dayOf(new Date(at(day).getTime() + n * DAY));
export const daysBetween = (from: string, to: string) => Math.round((at(to).getTime() - at(from).getTime()) / DAY);

/** `day` moved by `n` calendar months, keeping its day of the month where the month has it. */
export function addMonths(day: string, n: number): string {
  const d = at(day);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + n;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return dayOf(new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), last))));
}

/** The last day of the calendar month of `day`. */
const monthLast = (y: number, m: number) => dayOf(new Date(Date.UTC(y, m + 1, 0)));

/** Every due day of a rule between `from` and `until` (both inclusive), with the period it reports on. */
export function dueDays(rule: Rule, from: string, until: string): { due: string; periodEnd?: string }[] {
  const out: { due: string; periodEnd?: string }[] = [];
  if (rule.kind === "once") {
    if (rule.on >= from && rule.on <= until) out.push({ due: rule.on });
    return out;
  }
  if (rule.kind === "every") {
    if (!(rule.everyMonths >= 1)) return out;
    for (let i = 0; i < 1200; i++) {
      const due = addMonths(rule.first, i * rule.everyMonths);
      if (due > until || (rule.until && due > rule.until)) break;
      if (due >= from) out.push({ due });
    }
    return out;
  }
  // A report on a period: walk the period ends from the first one on or after `since`.
  const since = at(rule.since);
  const y = since.getUTCFullYear();
  let m = since.getUTCMonth();
  while ((m + 1) % rule.everyMonths !== 0) m++;
  for (let i = 0; i < 1200; i++) {
    const periodEnd = monthLast(y, m);
    const due = addDays(periodEnd, rule.days);
    if (due > until || (rule.until && periodEnd > rule.until)) break;
    if (due >= from) out.push({ due, periodEnd });
    m += rule.everyMonths;
  }
  return out;
}

/**
 * The calendar from `back` days ago to `ahead` days on: every due day of
 * every duty, matched with what was done. Something done is "done" when it
 * went out on or before its day, "done-late" after; something not done is
 * "overdue" once its day has passed and "soon" within `soonDays`.
 */
export function calendar(duties: readonly Duty[], log: readonly Done[], today: string, opts: { back?: number; ahead?: number; soonDays?: number } = {}): Occurrence[] {
  const from = addDays(today, -(opts.back ?? 90));
  const until = addDays(today, opts.ahead ?? 183);
  const soon = opts.soonDays ?? SOON_DAYS;
  const doneOf = new Map(log.map((d) => [`${d.subject}|${d.due}`, d]));
  const out: Occurrence[] = [];
  for (const duty of duties) {
    for (const { due, periodEnd } of dueDays(duty.rule, from, until)) {
      const done = doneOf.get(`${duty.subject}|${due}`);
      const daysLeft = daysBetween(today, due);
      const status: Status = done ? (done.on <= due ? "done" : "done-late") : daysLeft < 0 ? "overdue" : daysLeft <= soon ? "soon" : "later";
      out.push({
        subject: duty.subject,
        title: duty.title,
        kind: duty.kind,
        due,
        status,
        daysLeft,
        ...(periodEnd ? { periodEnd } : {}),
        ...(done ? { done } : {}),
        ...(duty.to ? { to: duty.to } : {}),
        ...(duty.missed ? { missed: duty.missed } : {}),
        ...(duty.source ? { source: duty.source } : {}),
      });
    }
  }
  return out.sort((a, b) => (a.due === b.due ? a.title.localeCompare(b.title) : a.due < b.due ? -1 : 1));
}

/** What needs the owner now: overdue first, then what is due soon. */
export function needsAction(list: readonly Occurrence[]): Occurrence[] {
  return [...list.filter((o) => o.status === "overdue"), ...list.filter((o) => o.status === "soon")];
}

/**
 * A lender's reporting duty as a deadline. `days` and `everyMonths` come
 * from the loan agreement; the kit has no default for them (a venture
 * lender's form may say 30 days after month end, another 45 after a quarter).
 */
export function loanDuty(loan: { id: string; lender: string; everyMonths: 1 | 3 | 6 | 12; days: number; since: string; until?: string | null; missed?: string; source?: string }): Duty {
  return {
    subject: `loan:${loan.id}`,
    title: loan.lender,
    kind: "lender",
    to: loan.lender,
    rule: { kind: "after-period", everyMonths: loan.everyMonths, days: loan.days, since: loan.since, until: loan.until ?? null },
    ...(loan.missed ? { missed: loan.missed } : {}),
    ...(loan.source ? { source: loan.source } : {}),
  };
}

/** Whether a log entry for `subject` on `due` may be recorded: the due day must be one of the duty's own. */
export function isDueDayOf(duty: Duty, due: string): boolean {
  if (!isDay(due)) return false;
  return dueDays(duty.rule, due, due).some((d) => d.due === due);
}
