import { chfPrice, isSubscriptionPlan, passDays } from "../../config/payments.ts";
import { MICRO_PER_FRANC } from "../../config/spend.ts";
import type { Run } from "../../db/run.ts";
import { tierOfPlan } from "../../pay/tier.ts";

/**
 * THE OWNER'S MARGIN, MEASURED: what came in against what the models cost,
 * over the last thirty days, by plan and by person (`/manage/money`).
 *
 * WHAT COUNTS AS REVENUE: what people paid, in francs, as the provider
 * reported it, ACCRUED: each payment counts for the share of its period that
 * falls in the window (a year paid at once counts 30/365 a month). The
 * payments are subscription invoices (`revenue_ledger`), one-time passes
 * (`pay_checkouts`) and gifts, counted for whoever redeemed them
 * (`pass_codes`). A pass paid in sats counts at its listed franc price when
 * one is set, else as nothing. Card fees and VAT are not taken off: this is
 * revenue, not net income.
 *
 * WHAT COUNTS AS COST: every model call Heidi paid for (`spend_ledger`,
 * `payer = 'heidi'`), held or settled, at the vendor's list price as the
 * meter priced it (`domain/spend/price.ts`). A hold not yet settled counts
 * in full, so the cost shown can only be too high, never too low.
 *
 * A READER'S OWN KEY is their money, not Heidi's: shown apart, in dollars,
 * as how many keys and how much Heidi's calls spent on them.
 *
 * People are shown by account id only: the money view needs no name.
 */

export const MARGIN_DAYS = 30;

export type PlanLine = { tier: "plus" | "max"; revenueMicro: number; costMicro: number; people: number };
export type PersonLine = { actorId: string; tier: string | null; revenueMicro: number; costMicro: number; calls: number; models: string[] };
export type MarginReport = {
  since: string;
  revenueMicro: number;
  costMicro: number;
  /** Revenue minus model cost. */
  marginMicro: number;
  /** Model cost as a share of revenue, 0..1; null without revenue. */
  costShare: number | null;
  plans: PlanLine[];
  /** The people who cost most, dearest first. */
  people: PersonLine[];
  /** Everybody with revenue or model cost in the window, for the per-plan usage economics (`plan-economics.ts`). */
  all: PersonLine[];
  /** What free accounts cost, out of the owner's loss budget (`spend/policy.ts`). */
  lossMicro: number;
  /** Anybody whose model cost in the window is above what their payments earned in it: should be nobody. */
  overspent: PersonLine[];
  ownKeys: { keys: number; spentUsd: number };
};

const num = (value: unknown) => Number(value ?? 0) || 0;
const MICRO_PER_RAPPEN = MICRO_PER_FRANC / 100;

export async function marginReport(run: Run, now: Date = new Date(), env: Record<string, string | undefined> = process.env, top = 25): Promise<MarginReport> {
  const since = new Date(now.getTime() - MARGIN_DAYS * 86_400_000);
  const at = [since.toISOString(), now.toISOString()];

  // Revenue by person and plan.
  const revenue = new Map<string, { micro: number; plan: string | null }>();
  const add = (actor: string | null, plan: string | null, micro: number) => {
    if (!actor || micro <= 0) return;
    const row = revenue.get(actor) ?? { micro: 0, plan };
    row.micro += micro;
    row.plan = plan ?? row.plan;
    revenue.set(actor, row);
  };
  // Accrued: each payment counts for the part of its period that falls in the window,
  // so a year paid at once is not a windfall in one month and a loss in the next eleven.
  const accrue = (actor: string | null, plan: string | null, rappen: number, from: Date, until: Date) => {
    const whole = until.getTime() - from.getTime();
    const inside = Math.min(until.getTime(), now.getTime()) - Math.max(from.getTime(), since.getTime());
    if (whole <= 0 || inside <= 0) return;
    add(actor, plan, Math.floor(rappen * MICRO_PER_RAPPEN * (inside / whole)));
  };
  const invoices = await run(
    `select coalesce(r.actor_id, s.actor_id) as actor, coalesce(r.plan_id, s.plan_id) as plan, r.amount, r.currency, r.covers_from, r.covers_until
       from revenue_ledger r left join pay_subscriptions s on s.subscription_id = r.subscription_id
      where r.refunded_at is null and r.covers_until > $1::timestamptz and r.covers_from <= $2::timestamptz`,
    at,
  );
  for (const row of invoices) {
    if (String(row.currency).toUpperCase() !== "CHF") continue;
    accrue(row.actor as string | null, row.plan as string | null, num(row.amount), new Date(row.covers_from as string), new Date(row.covers_until as string));
  }
  const rappenOf = (row: Record<string, unknown>) => (String(row.currency).toUpperCase() === "CHF" ? num(row.amount) : (chfPrice(String(row.plan), env) ?? 0));
  // One-time passes bought for oneself, over their days from the day they settled.
  const passes = await run(
    `select actor_id as actor, plan_id as plan, amount, currency, settled_at from pay_checkouts
      where kind = 'self' and settled_at is not null and settled_at <= $2::timestamptz and settled_at > $1::timestamptz - interval '366 days'`,
    at,
  );
  for (const row of passes) {
    const plan = String(row.plan);
    // A subscription's money arrives as its invoices; its checkout is not a second payment.
    const days = isSubscriptionPlan(plan) ? null : passDays(plan);
    if (!days) continue;
    const from = new Date(row.settled_at as string);
    accrue(row.actor as string, plan, rappenOf(row), from, new Date(from.getTime() + days * 86_400_000));
  }
  // Gifts: the buyer's payment, for the person who redeemed it, from the day they did.
  const gifts = await run(
    `select c.redeemed_by as actor, k.plan_id as plan, k.amount, k.currency, c.redeemed_at, c.days
       from pass_codes c join pay_checkouts k on k.id = c.checkout_id
      where c.source = 'gift' and c.redeemed_by is not null and c.refunded_at is null and k.settled_at is not null
        and c.redeemed_at <= $2::timestamptz and c.redeemed_at > $1::timestamptz - interval '366 days'`,
    at,
  );
  for (const row of gifts) {
    const from = new Date(row.redeemed_at as string);
    accrue(row.actor as string, String(row.plan), rappenOf(row), from, new Date(from.getTime() + num(row.days) * 86_400_000));
  }

  // Model cost by person.
  const cost = await run(
    `select actor_id as actor, max(tier) as tier, sum(micro)::bigint as micro, count(*)::int as calls,
            string_agg(distinct models, ',') as models
       from spend_ledger
      where payer = 'heidi' and state <> 'released' and created_at > $1::timestamptz and created_at <= $2::timestamptz
      group by actor_id`,
    at,
  );
  const people = new Map<string, PersonLine>();
  for (const row of cost) {
    const actorId = String(row.actor);
    const models = [...new Set(String(row.models ?? "").split(",").filter(Boolean))];
    people.set(actorId, { actorId, tier: (row.tier as string | null) ?? null, revenueMicro: 0, costMicro: num(row.micro), calls: num(row.calls), models });
  }
  for (const [actorId, r] of revenue) {
    const line = people.get(actorId) ?? { actorId, tier: r.plan ? tierOfPlan(r.plan) : null, revenueMicro: 0, costMicro: 0, calls: 0, models: [] };
    line.revenueMicro = r.micro;
    people.set(actorId, line);
  }

  const plans: PlanLine[] = (["plus", "max"] as const).map((tier) => {
    const lines = [...people.values()].filter((p) => (p.tier ?? "plus") === tier);
    return { tier, revenueMicro: lines.reduce((s, p) => s + p.revenueMicro, 0), costMicro: lines.reduce((s, p) => s + p.costMicro, 0), people: lines.length };
  });
  const revenueMicro = [...people.values()].reduce((s, p) => s + p.revenueMicro, 0);
  const costMicro = [...people.values()].reduce((s, p) => s + p.costMicro, 0);

  const [own] = await run(
    `select count(distinct actor_id)::int as keys, coalesce(sum(micro), 0)::bigint as micro
       from spend_ledger where payer = 'own-key' and state <> 'released' and created_at > $1::timestamptz and created_at <= $2::timestamptz`,
    at,
  );

  const all = [...people.values()];
  return {
    since: since.toISOString(),
    revenueMicro,
    costMicro,
    marginMicro: revenueMicro - costMicro,
    costShare: revenueMicro > 0 ? costMicro / revenueMicro : null,
    plans,
    people: all.filter((p) => p.costMicro > 0 || p.revenueMicro > 0).sort((a, b) => b.costMicro - a.costMicro || b.revenueMicro - a.revenueMicro).slice(0, top),
    overspent: all.filter((p) => p.tier !== "free" && p.costMicro > p.revenueMicro),
    all: all.filter((p) => p.costMicro > 0 || p.revenueMicro > 0),
    lossMicro: all.filter((p) => p.tier === "free").reduce((s, p) => s + p.costMicro, 0),
    ownKeys: { keys: num(own?.keys), spentUsd: num(own?.micro) / 1_000_000 },
  };
}
