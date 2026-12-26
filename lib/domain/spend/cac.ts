import type { Run } from "../../db/run.ts";
import { TEASER_TIERS } from "./usage.ts";

/**
 * THE AI SIDE OF CUSTOMER ACQUISITION COST, for the admin portal
 * (`docs/engineering/ai-costs.md` says what to show).
 *
 * A range is whole UTC days, `from` included and `to` not (`2026-12-01` to
 * `2027-01-01` is December). Amounts are millionths of a franc, each in two
 * prices (`usage.ts`): `billed`, what Heidi was really billed, and `list`,
 * what the same use costs at list prices (the exposure if the free tiers
 * billed).
 *
 *   teaserCostPerSignup   what the teasers (guests and free accounts) cost,
 *                         over the accounts made in the range
 *   costPerPayingUser     the same teaser cost over the people who paid for
 *                         the first time in the range, beside what the paying
 *                         people's own calls cost (`spend_ledger`, Heidi's
 *                         francs), over everybody who paid in it
 *   costByFeature         the range's use and cost per feature and tier
 *
 * Every function takes a `Run`, so a test hands it an in-process Postgres
 * built from the migrations and the statement tested is the one that ships.
 */
export type DayRange = { from: string; to: string };
export type Money = { billedMicro: number; listMicro: number };
export type PerHead = { count: number; total: Money; each: Money | null };

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** A range the statements can trust: two `yyyy-mm-dd` days, `from` before `to`. */
export function checkedRange(range: DayRange): DayRange {
  if (!DAY.test(range.from) || !DAY.test(range.to) || !(range.from < range.to)) throw new RangeError(`not a range of days: ${range.from} to ${range.to}`);
  return range;
}

/** A total shared over `count` people, rounded up to a whole millionth; null for nobody, never a division by zero. */
export function perHead(total: Money, count: number): PerHead {
  const each = count > 0 ? { billedMicro: Math.ceil(total.billedMicro / count), listMicro: Math.ceil(total.listMicro / count) } : null;
  return { count, total, each };
}

const n = (value: unknown) => Number(value ?? 0);

/** What the teasers cost in the range. */
export async function teaserCost(run: Run, range: DayRange): Promise<Money> {
  const { from, to } = checkedRange(range);
  const [row] = await run(
    `select coalesce(sum(billed_micro), 0) as billed, coalesce(sum(list_micro), 0) as list from ai_usage where day >= $1::date and day < $2::date and tier = any($3)`,
    [from, to, [...TEASER_TIERS]],
  );
  return { billedMicro: n(row?.billed), listMicro: n(row?.list) };
}

/** The teasers' cost over the accounts made in the range. */
export async function teaserCostPerSignup(run: Run, range: DayRange): Promise<PerHead> {
  const { from, to } = checkedRange(range);
  const [row] = await run(`select count(*) as n from users where created_at >= $1::date and created_at < $2::date`, [from, to]);
  return perHead(await teaserCost(run, range), n(row?.n));
}

export type PayingCost = {
  /** The teasers' cost over the people whose FIRST payment fell in the range. */
  teaserPerNewPayer: PerHead;
  /** What paying people's own billed calls cost Heidi in the range, over everybody who paid in it. */
  servedPerPayer: PerHead;
};

/** What a paying person cost to win, and what their own use costs. */
export async function costPerPayingUser(run: Run, range: DayRange): Promise<PayingCost> {
  const { from, to } = checkedRange(range);
  const [fresh] = await run(
    `select count(*) as n from (select actor_id from revenue_ledger where actor_id is not null and refunded_at is null group by actor_id having min(created_at) >= $1::date and min(created_at) < $2::date) first_payments`,
    [from, to],
  );
  const [payers] = await run(`select count(distinct actor_id) as n from revenue_ledger where actor_id is not null and refunded_at is null and created_at >= $1::date and created_at < $2::date`, [from, to]);
  // Heidi's francs only: an own key's rows are the reader's dollars. A hold not yet settled counts in full, as in the meter.
  const [served] = await run(
    `select coalesce(sum(micro), 0) as micro from spend_ledger where payer = 'heidi' and state <> 'released' and created_at >= $1::date and created_at < $2::date`,
    [from, to],
  );
  // The ledger knows only what was billed; at list prices a billed call costs the same.
  const servedMoney = { billedMicro: n(served?.micro), listMicro: n(served?.micro) };
  return { teaserPerNewPayer: perHead(await teaserCost(run, range), n(fresh?.n)), servedPerPayer: perHead(servedMoney, n(payers?.n)) };
}

export type FeatureCost = { feature: string; tier: string; actors: number; uses: number; calls: number; units: number } & Money;

/** The range's use per feature and tier, dearest first. */
export async function costByFeature(run: Run, range: DayRange): Promise<FeatureCost[]> {
  const { from, to } = checkedRange(range);
  const rows = await run(
    `select feature, tier, count(distinct (actor_kind, actor_id)) as actors, sum(uses) as uses, sum(calls) as calls, sum(units) as units,
            sum(billed_micro) as billed, sum(list_micro) as list
       from ai_usage where day >= $1::date and day < $2::date
      group by feature, tier order by sum(list_micro) desc, feature, tier`,
    [from, to],
  );
  return rows.map((r) => ({
    feature: String(r.feature),
    tier: String(r.tier),
    actors: n(r.actors),
    uses: n(r.uses),
    calls: n(r.calls),
    units: n(r.units),
    billedMicro: n(r.billed),
    listMicro: n(r.list),
  }));
}
