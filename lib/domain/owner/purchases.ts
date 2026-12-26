import type { Run } from "../../db/run.ts";
import { SUBSCRIPTION_TIERS } from "../../config/payments.ts";

/**
 * WHO BOUGHT WHAT, AND DID IT START (`/manage/money/purchases`): the page to
 * open when somebody writes «I paid and nothing happened».
 *
 * PAID: every payment that arrived, newest first, with what that person holds
 * now. Plans are in `revenue_ledger` (one row per payment, so an order paid
 * twice shows twice); one-time passes and gifts are settled checkouts. A
 * plan's own checkout is not a second payment and is left out.
 *
 * WAITING: checkouts of the last thirty days nobody has paid. Most were
 * simply not finished; one whose buyer says they paid is the one to look for
 * at the other end, by its order number.
 *
 * People are account ids, like everywhere under Money. Read when opened.
 */
export const PURCHASES_SHOWN = 50;

export type Purchase = {
  id: string;
  actorId: string | null;
  planId: string | null;
  /** Rappen, or sats when the currency is not francs. */
  amount: number;
  currency: string;
  gift: boolean;
  at: string;
  /** The day its money was given back; null while it was not. */
  refundedAt: string | null;
  /** A plan paid once: giving its money back ends it here (`lib/pay/orangecat-refund.ts`). */
  refundable: boolean;
  /** What this person holds now, whatever it came from; null when nothing runs. */
  holds: { planId: string; until: string } | null;
};
export type Purchases = { paid: Purchase[]; waiting: Purchase[] };

const PLANS = SUBSCRIPTION_TIERS.flatMap((tier) => [`${tier}-month`, `${tier}-year`]);

function read(row: Record<string, unknown>): Purchase {
  return {
    id: String(row.id),
    actorId: (row.actor as string | null) ?? null,
    planId: (row.plan as string | null) ?? null,
    amount: Number(row.amount),
    currency: String(row.currency).toUpperCase(),
    gift: row.gift === true,
    at: new Date(row.at as string).toISOString(),
    refundedAt: row.refunded_at ? new Date(row.refunded_at as string).toISOString() : null,
    refundable: row.source === "pass" && !row.refunded_at,
    holds: row.holds ? { planId: String(row.holds), until: new Date(row.until as string).toISOString() } : null,
  };
}

export async function purchases(run: Run, now: Date = new Date()): Promise<Purchases> {
  const paid = await run(
    `select p.*, e.plan_id as holds, e.expires_at as until from (
       select r.id, coalesce(r.actor_id, s.actor_id) as actor, coalesce(r.plan_id, s.plan_id) as plan, r.amount::bigint as amount, r.currency, false as gift, r.created_at as at, r.source, r.refunded_at
         from revenue_ledger r left join pay_subscriptions s on s.subscription_id = r.subscription_id
       union all
       select id, actor_id, plan_id, amount::bigint, currency, kind = 'gift', settled_at, 'checkout', null::timestamptz
         from pay_checkouts where settled_at is not null and not (plan_id = any($2::text[]))
     ) p left join entitlements e on e.actor_id = p.actor and e.expires_at > $1::timestamptz
     order by p.at desc limit ${PURCHASES_SHOWN}`,
    [now.toISOString(), PLANS],
  );
  const waiting = await run(
    `select k.id, k.actor_id as actor, k.plan_id as plan, k.amount, k.currency, k.kind = 'gift' as gift, k.created_at as at, e.plan_id as holds, e.expires_at as until
       from pay_checkouts k left join entitlements e on e.actor_id = k.actor_id and e.expires_at > $1::timestamptz
      where k.settled_at is null and k.created_at > $1::timestamptz - interval '30 days'
      order by k.created_at desc limit ${PURCHASES_SHOWN}`,
    [now.toISOString()],
  );
  return { paid: paid.map(read), waiting: waiting.map(read) };
}
