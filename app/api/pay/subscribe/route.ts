import { auth } from "../../../../lib/auth/index.ts";
import { isSubscriptionPlan, type SubscriptionPlanId } from "../../../../lib/config/payments.ts";
import { requireActor } from "../../../../lib/domain/actor.ts";
import { allow, payCheckout, tooMany } from "../../../../lib/domain/limits.ts";
import { getDictionary } from "../../../../lib/i18n/index.ts";
import { fill } from "../../../../lib/i18n/fill.ts";
import { DEFAULT_LOCALE, isLocale, type Locale } from "../../../../lib/i18n/locales.ts";
import { setReminders } from "../../../../lib/mail/store.ts";
import { billingCountryOf, billingRefusal } from "../../../../lib/pay/billing-country.ts";
import { countPlans } from "../../../../lib/pay/plans-count.ts";
import { startSubscription, subscriptionOffer } from "../../../../lib/pay/plus.ts";
import { payEnv } from "../../../../lib/pay/settings.ts";

export const dynamic = "force-dynamic";

const FEATURE = { name: "Subscriptions", toDo: "to subscribe" };

/** `plan` names it (`max-year`); a bare `interval` is Plus's, as the page sent before Max. */
function planOf(body: { plan?: unknown; interval?: unknown } | null): SubscriptionPlanId | null {
  if (typeof body?.plan === "string" && isSubscriptionPlan(body.plan)) return body.plan;
  if (body?.interval === "month" || body?.interval === "year") return `plus-${body.interval}`;
  return null;
}

/**
 * POST `{ plan: "plus-month" | "plus-year" | "max-month" | "max-year", locale?, accepted: { renew: true }, reminders?: boolean, tz?: string }`:
 * Stripe's page to subscribe to Heidi Plus or Heidi Max, for the signed-in
 * person, after the review step.
 *
 * `accepted.renew` is the box on the review step ("it renews until I
 * cancel"): the server refuses without it, so the step cannot be skipped by
 * calling this directly. `reminders` is the optional box there; it switches
 * the existing practice reminders on, nothing else.
 *
 * Answers `{ redirect }` (Stripe's page), or 503 `off` (payment is not
 * switched on: no key, no webhook secret, or sales off), 400, 409 `overlap`
 * (they already hold a plan; the page offers to manage it), 502 `provider`.
 */
export async function POST(request: Request) {
  const who = await requireActor(FEATURE);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
  if (!subscriptionOffer(await payEnv()).payable) return Response.json({ error: "off" }, { status: 503 });

  const allowed = await allow(payCheckout, request, "pay");
  if (!allowed.allowed) return tooMany(allowed);

  const body = (await request.json().catch(() => null)) as {
    plan?: unknown;
    interval?: unknown;
    locale?: unknown;
    accepted?: { renew?: unknown } | null;
    reminders?: unknown;
    tz?: unknown;
  } | null;
  const plan = planOf(body);
  if (!body || !plan) return Response.json({ error: "unknown-plan" }, { status: 400 });
  if (body.accepted?.renew !== true) return Response.json({ error: "terms" }, { status: 400 });
  // Switzerland and Liechtenstein only, on every checkout (`lib/pay/billing-country.ts`).
  if (!billingCountryOf(body)) return billingRefusal();
  const locale: Locale = typeof body.locale === "string" && isLocale(body.locale) ? body.locale : DEFAULT_LOCALE;
  const words = getDictionary(locale).plans;
  const session = await auth();

  const started = await startSubscription(who.actorId, plan, {
    locale,
    email: session?.user?.email ?? null,
    // The line on Stripe's page and the intro's name on invoices, in the buyer's language.
    productName: (p) => {
      const names = p.id.startsWith("max-") ? words.max.review : words.plus.review;
      return p.interval === "year" ? names.nameYear : names.nameMonth;
    },
    introName: (months) => fill(words.plus.couponName, { months: String(months) }),
  });
  if (!started.ok) return Response.json({ error: started.error }, { status: started.status });

  if (body.reminders === true) {
    await setReminders(who.actorId, true, typeof body.tz === "string" ? body.tz.slice(0, 64) : null).catch(() => undefined);
  }
  await countPlans("checkout", plan);
  return Response.json({ redirect: started.redirect }, { status: 201 });
}
