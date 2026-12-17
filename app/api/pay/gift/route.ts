import { requireActor } from "../../../../lib/domain/actor.ts";
import { allow, payCheckout, tooMany } from "../../../../lib/domain/limits.ts";
import { getDictionary } from "../../../../lib/i18n/index.ts";
import { fill } from "../../../../lib/i18n/fill.ts";
import { DEFAULT_LOCALE, isLocale, type Locale } from "../../../../lib/i18n/locales.ts";
import { billingCountryOf, billingRefusal } from "../../../../lib/pay/billing-country.ts";
import { gifts, readWishes } from "../../../../lib/pay/gifts.ts";
import { countPlans } from "../../../../lib/pay/plans-count.ts";
import { paymentsState, startCheckout } from "../../../../lib/pay/service.ts";
import { payEnv } from "../../../../lib/pay/settings.ts";

export const dynamic = "force-dynamic";

const FEATURE = { name: "Gifts", toDo: "to give Heidi to somebody" };

/**
 * POST `{ plan: "month" | "year", rail?, locale?, billingCountry, recipientEmail?, message? }`:
 * the signed-in person buys a Heidi Pass FOR SOMEBODY ELSE (`lib/pay/gifts.ts`).
 *
 *   201  `{ id, redirect? }`: a checkout of kind `gift`; paying it mints one
 *        code and adds nothing to the buyer's own pass
 *   400  `unknown-plan` | `unknown-rail` | `billing-country` (Switzerland and
 *        Liechtenstein only, `billing-country.ts`)
 *   503  `off`: sales are switched off (`HEIDI_SALES_ENABLED`) or nothing is
 *        priced. Decided before the body is read, as for a pass.
 *
 * GET: the gifts this person bought and whether each has been redeemed.
 * Works with sales off: a gift that was paid for is owed.
 */
export async function POST(request: Request) {
  const who = await requireActor(FEATURE);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
  const env = await payEnv();
  if (paymentsState(env).state === "off") return Response.json({ error: "off" }, { status: 503 });

  const allowed = await allow(payCheckout, request, "pay");
  if (!allowed.allowed) return tooMany(allowed);

  const body = (await request.json().catch(() => null)) as { plan?: unknown; rail?: unknown; locale?: unknown } | null;
  if (body?.plan !== "month" && body?.plan !== "year") return Response.json({ error: "unknown-plan" }, { status: 400 });
  if (body.rail !== undefined && body.rail !== "bitcoin" && body.rail !== "card") return Response.json({ error: "unknown-rail" }, { status: 400 });
  if (!billingCountryOf(body)) return billingRefusal();
  const locale: Locale = typeof body.locale === "string" && isLocale(body.locale) ? body.locale : DEFAULT_LOCALE;
  const words = getDictionary(locale);

  const started = await startCheckout(who.actorId, body.plan, {
    env,
    rail: body.rail ?? "card",
    locale,
    // The line on Stripe's page, in the buyer's language: "Heidi Pass as a gift · 30 days".
    productName: (plan) => `${words.gift.productName} · ${fill(words.pass.auto.days, { days: String(plan.days) })}`,
    gift: readWishes(body),
  });
  if (!started.ok) return Response.json({ error: started.error, message: started.message }, { status: started.status });
  await countPlans("checkout", body.plan);
  const { id, invoice, payUrl } = started.checkout;
  return Response.json({ id, ...(!invoice && payUrl ? { redirect: payUrl } : {}) }, { status: 201 });
}

export async function GET() {
  const who = await requireActor(FEATURE);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
  try {
    return Response.json({ gifts: await gifts.of(who.actorId) }, { headers: { "cache-control": "private, no-store" } });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
