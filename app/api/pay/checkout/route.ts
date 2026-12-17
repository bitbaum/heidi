import { requireActor } from "../../../../lib/domain/actor.ts";
import { allow, payCheckout, tooMany } from "../../../../lib/domain/limits.ts";
import { getDictionary } from "../../../../lib/i18n/index.ts";
import { fill } from "../../../../lib/i18n/fill.ts";
import { DEFAULT_LOCALE, isLocale, type Locale } from "../../../../lib/i18n/locales.ts";
import { billingCountryOf, billingRefusal } from "../../../../lib/pay/billing-country.ts";
import { countPlans } from "../../../../lib/pay/plans-count.ts";
import { paymentsState, startCheckout } from "../../../../lib/pay/service.ts";
import { payEnv } from "../../../../lib/pay/settings.ts";

export const dynamic = "force-dynamic";

const FEATURE = { name: "Passes", toDo: "to buy a pass" };

/**
 * POST `{ plan, rail?, locale? }`: something to pay for a pass, for the
 * signed-in person.
 *
 * `rail` is `bitcoin` (the default, an invoice from OrangeCat) or `card` (a
 * payment page at Stripe, in francs). Answers the checkout's id, and for a
 * hosted page also where it is (`redirect`): that address is the buyer's own
 * payment page and nothing else. The page at `/pass/checkout/<id>` shows the
 * checkout either way. 503 `off` while sales are off or no price is set
 * (checked first, right after sign-in, for either rail).
 */
export async function POST(request: Request) {
  const who = await requireActor(FEATURE);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });

  // Sales off, or nothing priced: every request is "off", whatever it sends.
  // Decided before the rate limit and before anything of the body is read, so
  // a malformed body cannot be told apart from a good one while nothing is sold.
  const env = await payEnv();
  if (paymentsState(env).state === "off") return Response.json({ error: "off" }, { status: 503 });

  const allowed = await allow(payCheckout, request, "pay");
  if (!allowed.allowed) return tooMany(allowed);

  const body = (await request.json().catch(() => null)) as { plan?: unknown; rail?: unknown; locale?: unknown } | null;
  if (typeof body?.plan !== "string") return Response.json({ error: "unknown-plan" }, { status: 400 });
  if (body.rail !== undefined && body.rail !== "bitcoin" && body.rail !== "card") {
    return Response.json({ error: "unknown-rail" }, { status: 400 });
  }
  // Switzerland and Liechtenstein only, on every checkout (`lib/pay/billing-country.ts`).
  if (!billingCountryOf(body)) return billingRefusal();
  const locale: Locale = typeof body.locale === "string" && isLocale(body.locale) ? body.locale : DEFAULT_LOCALE;
  const words = getDictionary(locale).pass.auto;

  const started = await startCheckout(who.actorId, body.plan, {
    env,
    rail: body.rail ?? "bitcoin",
    locale,
    // The line on Stripe's page, in the buyer's language: "Heidi · 30 days".
    productName: (plan) => `Heidi · ${fill(words.days, { days: String(plan.days) })}`,
  });
  if (!started.ok) return Response.json({ error: started.error, message: started.message }, { status: started.status });
  await countPlans("checkout", body.plan);
  const { id, invoice, payUrl } = started.checkout;
  return Response.json({ id, ...(!invoice && payUrl ? { redirect: payUrl } : {}) }, { status: 201 });
}
