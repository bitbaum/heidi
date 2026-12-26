import { chfPrice, isSubscriptionPlan, passDays } from "../../config/payments.ts";
import { MICRO_PER_FRANC } from "../../config/spend.ts";
import type { Run } from "../../db/run.ts";
import type { Activity, Cost, Facts, Payment, Signup } from "@bitbaum/adminkit/metrics";
import { HEIDI_ID } from "../chat/types.ts";
import { costFacts, entries } from "./costs.ts";

/**
 * HEIDI'S ROWS AS THE METRICS KIT'S FACTS (`lib/kits/metrics`).
 *
 * The kit knows nothing about Heidi; this is the one file that does. Each
 * fact is read from a table Heidi already keeps for its own work. Nothing new
 * is tracked for it, and no fact is estimated: where Heidi has no row for
 * something, the fact is absent and the kit says why its figure is missing.
 *
 * PAYMENTS, in rappen, CHF only (the kit works in one currency):
 *  - subscription invoices (`revenue_ledger`): recurring, over the period the
 *    invoice pays for, so they make MRR;
 *  - plans paid once on OrangeCat (`revenue_ledger`, source 'pass'): one-time.
 *    Nothing renews, so they are revenue and never MRR;
 *  - one-time passes (`pay_checkouts`, kind 'self', settled): one-time, over
 *    their days from settling. A pass paid in sats counts at its listed franc
 *    price when one is set, else not at all;
 *  - gifts (`pass_codes` with a paid checkout): one-time, for whoever redeemed
 *    them, from the day they did.
 *
 * COSTS: every model call Heidi paid for (`spend_ledger`, payer 'heidi', not
 * released) as `cogs.ai`, summed per day; a reader's own key is their money
 * and is left out. Everything else (hosting, tools, marketing, people) and
 * the cash balance are what the owner entered (`costs.ts`); until they do,
 * gross margin overstates and CAC and runway are refused, and the board
 * says what to enter (`missingCosts`).
 *
 * ACTIVITY: one per person per day they used Heidi: a message in a saved
 * conversation (`conversation_messages`), or a day the server saw them
 * practise, read, speak, chat, play or sit at the Stammtisch
 * (`activity_days`, from 2026-12-17). Listening stays on the device and is
 * not counted, so these are lower bounds of use.
 *
 * SIGN-UPS: the day the account was made (`users.created_at`, the shared
 * account tables of `@bitbaum/accountkit`), under the id Heidi's rows use:
 * the OrangeCat subject when that was the person's first way in (the same
 * rule as `actorIdOf` there), else the account id. People who wrote before
 * accounts existed count from their first saved message when that is
 * earlier. A person who signs up and only practises counts.
 *
 * CUSTOMERS are accounts, whatever they paid with: a subscription, a pass
 * paid by card or in sats, and a gift redeemed all name the same account,
 * so nobody churns by changing how they pay (`identity.ts`). Each payment
 * carries its method (the provider), for the identity report.
 *
 * Read only when the owner opens the page. Bounded to `months` months.
 */

export const HEIDI_NOTES = [
  "Sign-ups are the day the account was made (or the first saved message, when that is earlier).",
  "Activity is a day with a saved message, or with practice, reading, speaking, chat, play or the Stammtisch recorded on the server (from 17 December 2026); listening stays on the device and is not counted.",
  "Card fees and VAT are not taken off revenue.",
] as const;

const num = (value: unknown) => Number(value ?? 0) || 0;
/** The payment method as the payment rows name it: the provider (`stripe`, a checkout's provider); `stripe-invoice` is Stripe's. */
const methodOf = (value: unknown) => (value ? String(value).replace(/-invoice$/, "") : undefined);
const RAPPEN_PER_MICRO = 100 / MICRO_PER_FRANC;
const DAY = 86_400_000;

export async function heidiFacts(run: Run, now: Date = new Date(), months = 12, env: Record<string, string | undefined> = process.env): Promise<Facts> {
  // One month of slack before the first month shown: MRR at its start needs the period running into it,
  // and a person's first payment or message decides whether they are new or returning.
  const since = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - months, 1));
  const at = [since.toISOString(), now.toISOString()];
  const payments: Payment[] = [];

  const invoices = await run(
    `select r.id, coalesce(r.actor_id, s.actor_id) as actor, coalesce(r.plan_id, s.plan_id) as plan, r.amount, r.currency, r.covers_from, r.covers_until, r.created_at, r.source, coalesce(s.provider, case when r.source = 'pass' then split_part(r.id, ':', 1) else r.source end) as method
       from revenue_ledger r left join pay_subscriptions s on s.subscription_id = r.subscription_id
      where r.refunded_at is null and r.covers_until > $1::timestamptz and (r.covers_from <= $2::timestamptz or r.created_at <= $2::timestamptz)`,
    at,
  );
  for (const row of invoices) {
    if (String(row.currency).toUpperCase() !== "CHF" || !row.actor) continue;
    const covers = { from: new Date(row.covers_from as string), until: new Date(row.covers_until as string) };
    payments.push({ id: String(row.id), customer: String(row.actor), amount: num(row.amount), at: new Date(row.created_at as string), covers, kind: row.source === "pass" ? "one-time" : "recurring", plan: (row.plan as string | null) ?? undefined, method: methodOf(row.method) });
  }

  const rappenOf = (row: Record<string, unknown>) => (String(row.currency).toUpperCase() === "CHF" ? num(row.amount) : (chfPrice(String(row.plan), env) ?? 0));
  const passes = await run(
    `select id, actor_id as actor, plan_id as plan, amount, currency, settled_at, provider as method from pay_checkouts
      where kind = 'self' and settled_at is not null and settled_at <= $2::timestamptz and settled_at > $1::timestamptz - interval '366 days'`,
    at,
  );
  for (const row of passes) {
    const plan = String(row.plan);
    // A subscription's money arrives as its invoices; its checkout is not a second payment.
    const days = isSubscriptionPlan(plan) ? null : passDays(plan);
    const amount = rappenOf(row);
    if (!days || amount <= 0) continue;
    const from = new Date(row.settled_at as string);
    payments.push({ id: `pass:${row.id}`, customer: String(row.actor), amount, at: from, covers: { from, until: new Date(from.getTime() + days * DAY) }, kind: "one-time", plan, method: methodOf(row.method) });
  }

  const gifts = await run(
    `select c.id, c.redeemed_by as actor, k.plan_id as plan, k.amount, k.currency, c.redeemed_at, c.days, k.provider as method
       from pass_codes c join pay_checkouts k on k.id = c.checkout_id
      where c.source = 'gift' and c.redeemed_by is not null and c.refunded_at is null and k.settled_at is not null
        and c.redeemed_at <= $2::timestamptz and c.redeemed_at > $1::timestamptz - interval '366 days'`,
    at,
  );
  for (const row of gifts) {
    const amount = rappenOf(row);
    if (amount <= 0) continue;
    const from = new Date(row.redeemed_at as string);
    payments.push({ id: `gift:${row.id}`, customer: String(row.actor), amount, at: from, covers: { from, until: new Date(from.getTime() + num(row.days) * DAY) }, kind: "one-time", plan: String(row.plan), method: methodOf(row.method) });
  }

  // Model cost per day, in rappen. Kept fractional: a day of a few calls is less than a rappen.
  const costs: Cost[] = (
    await run(
      `select to_char(date_trunc('day', created_at at time zone 'UTC'), 'YYYY-MM-DD') as day, sum(micro)::bigint as micro
         from spend_ledger
        where payer = 'heidi' and state <> 'released' and created_at > $1::timestamptz and created_at <= $2::timestamptz
        group by 1`,
      at,
    )
  ).map((row) => ({ id: `ai:${row.day}`, category: "cogs.ai" as const, amount: num(row.micro) * RAPPEN_PER_MICRO, at: new Date(`${row.day}T12:00:00.000Z`), note: "Model calls" }));

  // One row per person per day they used Heidi: a saved message, or a day
  // the server saw them practise, read, speak, chat, play or sit at the
  // Stammtisch (`activity_days`, written by the product since 2026-12-17).
  const activity: Activity[] = (
    await run(
      `select actor, day, max(at) as at from (
         select author_id as actor, to_char(date_trunc('day', created_at at time zone 'UTC'), 'YYYY-MM-DD') as day, created_at as at
           from conversation_messages
          where author_id <> $3 and created_at > $1::timestamptz and created_at <= $2::timestamptz
         union all
         select actor_id, to_char(day, 'YYYY-MM-DD'), (day::timestamp + interval '12 hours') at time zone 'UTC'
           from activity_days
          where day >= ($1::timestamptz at time zone 'UTC')::date and day <= ($2::timestamptz at time zone 'UTC')::date
       ) used
       group by 1, 2`,
      [...at, HEIDI_ID],
    )
  ).map((row) => ({ actor: String(row.actor), at: new Date(row.at as string) }));
  const signups: Signup[] = (
    await run(
      `with firsts as (
         select case when first_way.provider_id = 'orangecat' then first_way.account_id else u.id end as actor, u.created_at as at
           from users u
           left join lateral (
             select a.provider_id, a.account_id from accounts a where a.user_id = u.id order by a.created_at asc limit 1
           ) first_way on true
         union all
         select author_id, min(created_at) from conversation_messages where author_id <> $3 group by 1
       )
       select actor, min(at) as at from firsts
        group by 1 having min(at) > $1::timestamptz and min(at) <= $2::timestamptz`,
      [...at, HEIDI_ID],
    )
  ).map((row) => ({ actor: String(row.actor), at: new Date(row.at as string) }));

  // What the owner entered (`/manage/money/costs`): hosting, tools, marketing, people, and the cash balance.
  const entered = costFacts(await entries(run), now);
  return {
    currency: "CHF",
    payments,
    costs: [...costs, ...entered.costs],
    signups,
    activity,
    ...(entered.cash ? { cash: entered.cash } : {}),
    ...(entered.headcount ? { headcount: entered.headcount } : {}),
    ...(entered.loans ? { loans: entered.loans } : {}),
  };
}
