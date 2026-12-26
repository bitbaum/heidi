import { isSubscriptionPlan } from "../../../../lib/config/payments.ts";
import { requireActor } from "../../../../lib/domain/actor.ts";
import { allow, payCheckout, tooMany } from "../../../../lib/domain/limits.ts";
import { callerIsOwner } from "../../../../lib/domain/owner/session.ts";
import { setReminders } from "../../../../lib/mail/store.ts";
import { billingCountryOf, billingRefusal } from "../../../../lib/pay/billing-country.ts";
import { orangeCatOpen, orderOnOrangeCat } from "../../../../lib/pay/orangecat-plans.ts";
import { countPlans } from "../../../../lib/pay/plans-count.ts";
import { payEnv } from "../../../../lib/pay/settings.ts";

export const dynamic = "force-dynamic";

const FEATURE = { name: "Plans", toDo: "to buy a plan" };

/**
 * POST `{ plan, billingCountry, reminders?, tz? }`: an order for Heidi Plus or
 * Max for the signed-in person, and OrangeCat's address to pay it at
 * (`{ redirect }`). Same shape as `/api/pay/subscribe`, without its box:
 * nothing bought here renews.
 */
export async function POST(request: Request) {
  const who = await requireActor(FEATURE);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
  const env = await payEnv();
  if (!orangeCatOpen(env, await callerIsOwner())) return Response.json({ error: "off" }, { status: 503 });

  const allowed = await allow(payCheckout, request, "pay");
  if (!allowed.allowed) return tooMany(allowed);

  const body = (await request.json().catch(() => null)) as { plan?: unknown; reminders?: unknown; tz?: unknown } | null;
  if (typeof body?.plan !== "string" || !isSubscriptionPlan(body.plan)) return Response.json({ error: "unknown-plan" }, { status: 400 });
  if (!billingCountryOf(body)) return billingRefusal();

  const order = await orderOnOrangeCat(who.actorId, body.plan, env);
  if (!order.ok) return Response.json({ error: order.error }, { status: order.status });
  if (body.reminders === true) {
    await setReminders(who.actorId, true, typeof body.tz === "string" ? body.tz.slice(0, 64) : null).catch(() => undefined);
  }
  await countPlans("checkout", body.plan);
  return Response.json({ redirect: order.redirect }, { status: 201 });
}
