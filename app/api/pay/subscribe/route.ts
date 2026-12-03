import { auth } from "../../../../lib/auth/index.ts";
import { requireActor } from "../../../../lib/domain/actor.ts";
import { allow, payCheckout, tooMany } from "../../../../lib/domain/limits.ts";
import { getDictionary } from "../../../../lib/i18n/index.ts";
import { fill } from "../../../../lib/i18n/fill.ts";
import { DEFAULT_LOCALE, isLocale, type Locale } from "../../../../lib/i18n/locales.ts";
import { setReminders } from "../../../../lib/mail/store.ts";
import { countPlans } from "../../../../lib/pay/plans-count.ts";
import { plusOffer, startSubscription } from "../../../../lib/pay/plus.ts";

export const dynamic = "force-dynamic";

const FEATURE = { name: "Subscriptions", toDo: "to subscribe" };

/**
 * POST `{ interval: "month" | "year", locale?, accepted: { renew: true }, reminders?: boolean, tz?: string }`:
 * Stripe's page to subscribe to Heidi Plus, for the signed-in person, after
 * the review step.
 *
 * `accepted.renew` is the box on the review step ("it renews until I
 * cancel"): the server refuses without it, so the step cannot be skipped by
 * calling this directly. `reminders` is the optional box there; it switches
 * the existing practice reminders on, nothing else.
 *
 * Answers `{ redirect }` (Stripe's page), or 503 `off`, 400, 409 `overlap`
 * (they already hold a plan; the page offers to manage it), 502 `provider`.
 */
export async function POST(request: Request) {
  const who = await requireActor(FEATURE);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
  if (!plusOffer().on) return Response.json({ error: "off" }, { status: 503 });

  const allowed = await allow(payCheckout, request, "pay");
  if (!allowed.allowed) return tooMany(allowed);

  const body = (await request.json().catch(() => null)) as {
    interval?: unknown;
    locale?: unknown;
    accepted?: { renew?: unknown } | null;
    reminders?: unknown;
    tz?: unknown;
  } | null;
  if (body?.interval !== "month" && body?.interval !== "year") return Response.json({ error: "unknown-plan" }, { status: 400 });
  if (body.accepted?.renew !== true) return Response.json({ error: "terms" }, { status: 400 });
  const locale: Locale = typeof body.locale === "string" && isLocale(body.locale) ? body.locale : DEFAULT_LOCALE;
  const words = getDictionary(locale).plans.plus;
  const session = await auth();

  const started = await startSubscription(who.actorId, body.interval, {
    locale,
    email: session?.user?.email ?? null,
    // The line on Stripe's page and the intro's name on invoices, in the buyer's language.
    productName: (plan) => (plan.interval === "year" ? words.review.nameYear : words.review.nameMonth),
    introName: (months) => fill(words.couponName, { months: String(months) }),
  });
  if (!started.ok) return Response.json({ error: started.error }, { status: started.status });

  if (body.reminders === true) {
    await setReminders(who.actorId, true, typeof body.tz === "string" ? body.tz.slice(0, 64) : null).catch(() => undefined);
  }
  await countPlans("checkout");
  return Response.json({ redirect: started.redirect }, { status: 201 });
}
