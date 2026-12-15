import { randomUUID } from "node:crypto";
import type { Run } from "../../db/run.ts";
import { dayOf, isDay, isDueDayOf, loanDuty, type Done, type Duty, type Kind } from "../../kits/deadlines/deadlines.ts";
import type { Entry } from "./costs.ts";

/**
 * HEIDI'S DEADLINES AS THE DEADLINE KIT'S DUTIES (`lib/kits/deadlines`).
 *
 * Two sources, nothing guessed:
 *  - each loan's reporting duty, entered with the loan (`cost_entries`,
 *    `/manage/money/costs`): how often and how many days after the period;
 *  - every other deadline the owner entered (`portal_deadlines`): tax,
 *    accounts, renewals, grant reports, with what happens if it is missed
 *    and where that was read.
 *
 * The "sent on" log (`portal_sent`) records, per due day, the day it went
 * out. Only a duty's own due day can be logged.
 */

export const KINDS: readonly Kind[] = ["lender", "investor", "tax", "accounts", "grant", "renewal", "other"];

export type DeadlineEntry = { id: string; title: string; kind: Kind; everyMonths: number | null; firstDue: string; until: string | null; to: string; missed: string; source: string };

const text = (v: unknown) => String(v ?? "");
const dayText = (v: unknown) => (v instanceof Date ? dayOf(v) : text(v).slice(0, 10));

export async function deadlineEntries(run: Run): Promise<DeadlineEntry[]> {
  const rows = await run(`select id, title, kind, every_months, first_due::text as first_due, until::text as until, recipient, missed, source from portal_deadlines order by first_due, created_at`, []);
  return rows.map((r) => ({
    id: text(r.id),
    title: text(r.title),
    kind: (KINDS.includes(r.kind as Kind) ? r.kind : "other") as Kind,
    everyMonths: r.every_months === null || r.every_months === undefined ? null : Number(r.every_months),
    firstDue: dayText(r.first_due),
    until: r.until ? dayText(r.until) : null,
    to: text(r.recipient),
    missed: text(r.missed),
    source: text(r.source),
  }));
}

export type NewDeadline = { title: string; kind: string; everyMonths: number | null; firstDue: string; until?: string | null; to?: string; missed?: string; source?: string };

/** Adds one; refuses an empty title, an unknown kind, a bad day or repeat, and a source that is not a web address. */
export async function addDeadline(run: Run, d: NewDeadline, actorId: string): Promise<string | null> {
  const title = d.title.trim().slice(0, 120);
  const source = (d.source ?? "").trim().slice(0, 500);
  if (!title || !KINDS.includes(d.kind as Kind) || !isDay(d.firstDue)) return null;
  if (d.everyMonths !== null && ![1, 3, 6, 12].includes(d.everyMonths)) return null;
  if (d.until && (!isDay(d.until) || d.until < d.firstDue)) return null;
  if (source && !/^https?:\/\/\S+$/.test(source)) return null;
  const id = randomUUID();
  await run(
    `insert into portal_deadlines (id, title, kind, every_months, first_due, until, recipient, missed, source, created_by) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [id, title, d.kind, d.everyMonths, d.firstDue, d.until || null, (d.to ?? "").trim().slice(0, 120), (d.missed ?? "").trim().slice(0, 600), source, actorId],
  );
  return id;
}

export async function removeDeadline(run: Run, id: string): Promise<void> {
  await run(`delete from portal_sent where subject = $1`, [`entry:${id}`]);
  await run(`delete from portal_deadlines where id = $1`, [id]);
}

/** Each loan with a reporting duty, from its entries: the latest entry's duty, since the loan's first entry, until it was repaid. */
export function loanDuties(list: readonly Entry[]): Duty[] {
  const byLender = new Map<string, Entry[]>();
  for (const e of list) if (e.kind === "loan") byLender.set(e.note.toLowerCase(), [...(byLender.get(e.note.toLowerCase()) ?? []), e]);
  const out: Duty[] = [];
  for (const [id, entries] of byLender) {
    const sorted = [...entries].sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
    const latest = sorted.at(-1)!;
    const withDuty = [...sorted].reverse().find((e) => e.detail?.reportEveryMonths && e.detail.reportDays !== undefined);
    if (!withDuty) continue;
    out.push(
      loanDuty({
        id,
        lender: latest.note,
        everyMonths: withDuty.detail!.reportEveryMonths!,
        days: withDuty.detail!.reportDays!,
        since: dayOf(sorted[0]!.startsAt),
        until: latest.amount === 0 ? dayOf(latest.startsAt) : null,
      }),
    );
  }
  return out;
}

export function entryDuty(e: DeadlineEntry): Duty {
  return {
    subject: `entry:${e.id}`,
    title: e.title,
    kind: e.kind,
    rule: e.everyMonths ? { kind: "every", first: e.firstDue, everyMonths: e.everyMonths, until: e.until } : { kind: "once", on: e.firstDue },
    ...(e.to ? { to: e.to } : {}),
    ...(e.missed ? { missed: e.missed } : {}),
    ...(e.source ? { source: e.source } : {}),
  };
}

/** Every duty Heidi knows: the loans', the entered ones and each foundation report's. `extra`: any more a caller adds. */
export async function heidiDuties(run: Run, extra: readonly Duty[] = []): Promise<Duty[]> {
  const { entries } = await import("./costs.ts");
  const { foundationReports, grantDuties } = await import("./foundation.ts");
  const [loans, own, reports] = await Promise.all([entries(run), deadlineEntries(run), foundationReports(run)]);
  return [...loanDuties(loans), ...own.map(entryDuty), ...grantDuties(reports), ...extra];
}

export async function sentLog(run: Run): Promise<Done[]> {
  const rows = await run(`select subject, due::text as due, sent_on::text as sent_on, recipient, note from portal_sent order by sent_on desc, created_at desc limit 500`, []);
  return rows.map((r) => ({ subject: text(r.subject), due: dayText(r.due), on: dayText(r.sent_on), ...(r.recipient ? { to: text(r.recipient) } : {}), ...(r.note ? { note: text(r.note) } : {}) }));
}

/** Logs a due day as sent or done on `on`. Only a duty's own due day, and not in the future. Logging it again replaces the entry. */
export async function markSent(run: Run, duties: readonly Duty[], d: { subject: string; due: string; on: string; to?: string; note?: string }, actorId: string, today: string = dayOf(new Date())): Promise<boolean> {
  const duty = duties.find((x) => x.subject === d.subject);
  if (!duty || !isDueDayOf(duty, d.due) || !isDay(d.on) || d.on > today) return false;
  await run(
    `insert into portal_sent (subject, due, sent_on, recipient, note, created_by) values ($1, $2, $3, $4, $5, $6)
     on conflict (subject, due) do update set sent_on = excluded.sent_on, recipient = excluded.recipient, note = excluded.note, created_by = excluded.created_by, created_at = now()`,
    [d.subject, d.due, d.on, (d.to ?? "").trim().slice(0, 120), (d.note ?? "").trim().slice(0, 300), actorId],
  );
  return true;
}

export async function unmarkSent(run: Run, subject: string, due: string): Promise<void> {
  await run(`delete from portal_sent where subject = $1 and due = $2`, [subject, due]);
}
