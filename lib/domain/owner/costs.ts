import { randomUUID } from "node:crypto";
import type { Run } from "../../db/run.ts";
import { COST_PRESETS, expandCosts, type CostLine } from "../../kits/metrics/costs.ts";
import type { Cash, Cost, CostCategory, Headcount, Loan } from "../../kits/metrics/types.ts";

/**
 * THE OWNER'S COSTS AND CASH (`cost_entries`, `/manage/money/costs`).
 *
 * Entered once in plain words (a preset, an amount, how often, since when)
 * and read by the metrics board as the kit's facts. Francs only, like the
 * rest of Heidi's books. Nothing is guessed: a cost nobody entered is not
 * there, and the board says what is missing (`missingCosts`).
 */

/** What a loan entry keeps beside its balance (`detail`). Amounts in rappen. */
export type LoanDetail = {
  service?: number;
  rate?: number;
  minCash?: number;
  minRunwayMonths?: number;
  minMrr?: number;
  /** The reporting duty in the agreement: a pack every 1, 3, 6 or 12 months, due `reportDays` days after the period's last day (`lib/kits/deadlines`). */
  reportEveryMonths?: 1 | 3 | 6 | 12;
  reportDays?: number;
};

export type Entry = {
  id: string;
  /** `team`: full-time equivalents × 100 in `amount`; `loan`: the balance in `amount`, the lender in `note`. */
  kind: "recurring" | "once" | "cash" | "team" | "loan";
  category: CostCategory | null;
  note: string;
  amount: number;
  everyMonths: number | null;
  startsAt: Date;
  endsAt: Date | null;
  detail?: LoanDetail | null;
};

const CATEGORIES = new Set<string>(COST_PRESETS.map((p) => p.category));

export async function entries(run: Run): Promise<Entry[]> {
  const rows = await run(`select id, kind, category, note, amount, every_months, starts_at, ends_at, detail from cost_entries where currency = 'CHF' order by starts_at desc, created_at desc`, []);
  return rows.map((r) => ({
    id: String(r.id),
    kind: r.kind as Entry["kind"],
    category: (r.category as CostCategory | null) ?? null,
    note: String(r.note ?? ""),
    amount: Number(r.amount),
    everyMonths: r.every_months === null || r.every_months === undefined ? null : Number(r.every_months),
    startsAt: new Date(r.starts_at as string),
    endsAt: r.ends_at ? new Date(r.ends_at as string) : null,
    detail: (r.detail as LoanDetail | null) ?? null,
  }));
}

export type NewEntry =
  | { kind: "recurring"; preset: string; note: string; amount: number; everyMonths: 1 | 12; since: Date }
  | { kind: "once"; preset: string; note: string; amount: number; on: Date }
  | { kind: "cash"; amount: number; on: Date }
  | { kind: "team"; fte: number; on: Date }
  | { kind: "loan"; lender: string; balance: number; on: Date; detail: LoanDetail };

const whole = (v: number | undefined) => v === undefined || (Number.isFinite(v) && v >= 0);

/** Adds one entry; refuses an unknown preset, a non-positive amount or a date past tomorrow. */
export async function addEntry(run: Run, entry: NewEntry, actorId: string, now: Date = new Date()): Promise<string | null> {
  const when = entry.kind === "recurring" ? entry.since : entry.on;
  if (Number.isNaN(when.getTime()) || when.getTime() > now.getTime() + 86_400_000) return null;
  if (entry.kind === "team") {
    // Zero is a real answer (nobody paid yet works on it); up to a thousand people.
    if (!Number.isFinite(entry.fte) || entry.fte < 0 || entry.fte > 1000) return null;
    const id = randomUUID();
    await run(`insert into cost_entries (id, kind, amount, currency, starts_at, created_by) values ($1, 'team', $2, 'CHF', $3, $4)`, [id, Math.round(entry.fte * 100), when.toISOString(), actorId]);
    return id;
  }
  if (entry.kind === "loan") {
    const lender = entry.lender.trim().slice(0, 80);
    const d = entry.detail;
    // A balance of zero records a loan repaid.
    if (!lender || !Number.isInteger(entry.balance) || entry.balance < 0) return null;
    if (![d.service, d.rate, d.minCash, d.minRunwayMonths, d.minMrr].every(whole) || (d.rate ?? 0) > 100) return null;
    // A reporting duty is both how often and how many days after, or neither.
    if ((d.reportEveryMonths === undefined) !== (d.reportDays === undefined)) return null;
    if (d.reportEveryMonths !== undefined && (![1, 3, 6, 12].includes(d.reportEveryMonths) || !Number.isInteger(d.reportDays) || d.reportDays! < 0 || d.reportDays! > 366)) return null;
    const detail = Object.fromEntries(Object.entries(d).filter(([, v]) => v !== undefined));
    const id = randomUUID();
    await run(`insert into cost_entries (id, kind, note, amount, currency, starts_at, created_by, detail) values ($1, 'loan', $2, $3, 'CHF', $4, $5, $6)`, [id, lender, entry.balance, when.toISOString(), actorId, JSON.stringify(detail)]);
    return id;
  }
  if (!Number.isInteger(entry.amount) || entry.amount <= 0) return null;
  let category: string | null = null;
  if (entry.kind !== "cash") {
    category = COST_PRESETS.find((p) => p.key === entry.preset)?.category ?? null;
    if (!category || !CATEGORIES.has(category)) return null;
  }
  const id = randomUUID();
  await run(
    `insert into cost_entries (id, kind, category, note, amount, currency, every_months, starts_at, created_by) values ($1, $2, $3, $4, $5, 'CHF', $6, $7, $8)`,
    [id, entry.kind, category, entry.kind === "cash" ? "" : entry.note.trim().slice(0, 120), entry.amount, entry.kind === "recurring" ? entry.everyMonths : null, when.toISOString(), actorId],
  );
  return id;
}

/** A recurring cost stops: kept for the months it ran, none after. */
export async function stopEntry(run: Run, id: string, now: Date = new Date()): Promise<void> {
  await run(`update cost_entries set ends_at = $2 where id = $1 and kind = 'recurring' and ends_at is null`, [id, now.toISOString()]);
}

/** A mistake goes entirely. */
export async function removeEntry(run: Run, id: string): Promise<void> {
  await run(`delete from cost_entries where id = $1`, [id]);
}

/**
 * The entries as the kit's facts: every period of every cost up to `now`, the latest cash balance,
 * the team size and the loans. Team and loans are left out (not connected) until one is entered.
 */
export function costFacts(list: readonly Entry[], now: Date): { costs: Cost[]; cash?: Cash; headcount?: Headcount[]; loans?: Loan[] } {
  const lines: CostLine[] = list
    .filter((e) => e.kind !== "cash" && e.category)
    .map((e) => ({ id: e.id, category: e.category!, note: e.note, amount: e.amount, everyMonths: e.kind === "recurring" ? (e.everyMonths ?? 1) : null, from: e.startsAt, until: e.endsAt }));
  const cash = list.filter((e) => e.kind === "cash" && e.startsAt <= now).sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime())[0];
  const team = list.filter((e) => e.kind === "team").map((e) => ({ at: e.startsAt, fte: e.amount / 100 }));
  // Each lender is one loan; a later entry for the same lender is its new balance.
  const loans = list
    .filter((e) => e.kind === "loan")
    .map((e) => ({ id: e.note.toLowerCase(), lender: e.note, balance: e.amount, at: e.startsAt, service: e.detail?.service, rate: e.detail?.rate, covenants: { minCash: e.detail?.minCash, minRunwayMonths: e.detail?.minRunwayMonths, minMrr: e.detail?.minMrr } }));
  return {
    costs: expandCosts(lines, now),
    ...(cash ? { cash: { balance: cash.amount, at: cash.startsAt } } : {}),
    ...(team.length ? { headcount: team } : {}),
    ...(loans.length ? { loans } : {}),
  };
}
