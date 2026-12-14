import { randomUUID } from "node:crypto";
import type { Run } from "../../db/run.ts";
import { COST_PRESETS, expandCosts, type CostLine } from "../../kits/metrics/costs.ts";
import type { Cash, Cost, CostCategory } from "../../kits/metrics/types.ts";

/**
 * THE OWNER'S COSTS AND CASH (`cost_entries`, `/manage/money/costs`).
 *
 * Entered once in plain words (a preset, an amount, how often, since when)
 * and read by the metrics board as the kit's facts. Francs only, like the
 * rest of Heidi's books. Nothing is guessed: a cost nobody entered is not
 * there, and the board says what is missing (`missingCosts`).
 */

export type Entry = {
  id: string;
  kind: "recurring" | "once" | "cash";
  category: CostCategory | null;
  note: string;
  amount: number;
  everyMonths: number | null;
  startsAt: Date;
  endsAt: Date | null;
};

const CATEGORIES = new Set<string>(COST_PRESETS.map((p) => p.category));

export async function entries(run: Run): Promise<Entry[]> {
  const rows = await run(`select id, kind, category, note, amount, every_months, starts_at, ends_at from cost_entries where currency = 'CHF' order by starts_at desc, created_at desc`, []);
  return rows.map((r) => ({
    id: String(r.id),
    kind: r.kind as Entry["kind"],
    category: (r.category as CostCategory | null) ?? null,
    note: String(r.note ?? ""),
    amount: Number(r.amount),
    everyMonths: r.every_months === null || r.every_months === undefined ? null : Number(r.every_months),
    startsAt: new Date(r.starts_at as string),
    endsAt: r.ends_at ? new Date(r.ends_at as string) : null,
  }));
}

export type NewEntry =
  | { kind: "recurring"; preset: string; note: string; amount: number; everyMonths: 1 | 12; since: Date }
  | { kind: "once"; preset: string; note: string; amount: number; on: Date }
  | { kind: "cash"; amount: number; on: Date };

/** Adds one entry; refuses an unknown preset, a non-positive amount or a date past tomorrow. */
export async function addEntry(run: Run, entry: NewEntry, actorId: string, now: Date = new Date()): Promise<string | null> {
  if (!Number.isInteger(entry.amount) || entry.amount <= 0) return null;
  const when = entry.kind === "recurring" ? entry.since : entry.on;
  if (Number.isNaN(when.getTime()) || when.getTime() > now.getTime() + 86_400_000) return null;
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

/** The entries as the kit's facts: every period of every cost up to `now`, and the latest cash balance. */
export function costFacts(list: readonly Entry[], now: Date): { costs: Cost[]; cash?: Cash } {
  const lines: CostLine[] = list
    .filter((e) => e.kind !== "cash" && e.category)
    .map((e) => ({ id: e.id, category: e.category!, note: e.note, amount: e.amount, everyMonths: e.kind === "recurring" ? (e.everyMonths ?? 1) : null, from: e.startsAt, until: e.endsAt }));
  const cash = list.filter((e) => e.kind === "cash" && e.startsAt <= now).sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime())[0];
  return { costs: expandCosts(lines, now), ...(cash ? { cash: { balance: cash.amount, at: cash.startsAt } } : {}) };
}
