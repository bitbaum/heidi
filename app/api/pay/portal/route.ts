import { requireActor } from "../../../../lib/domain/actor.ts";
import { allow, payCheckout, tooMany } from "../../../../lib/domain/limits.ts";
import { DEFAULT_LOCALE, isLocale, type Locale } from "../../../../lib/i18n/locales.ts";
import { href } from "../../../../lib/i18n/routes.ts";
import { portalUrl } from "../../../../lib/pay/plus.ts";

export const dynamic = "force-dynamic";

const FEATURE = { name: "Subscriptions", toDo: "to manage your subscription" };

/**
 * POST `{ locale? }`: Stripe's page where this person manages or cancels
 * Heidi Plus, and comes back to Settings. 404 when they have no subscription
 * at Stripe; 502 when Stripe could not be asked.
 */
export async function POST(request: Request) {
  const who = await requireActor(FEATURE);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
  const allowed = await allow(payCheckout, request, "portal");
  if (!allowed.allowed) return tooMany(allowed);
  const body = (await request.json().catch(() => null)) as { locale?: unknown } | null;
  const locale: Locale = typeof body?.locale === "string" && isLocale(body.locale) ? body.locale : DEFAULT_LOCALE;
  try {
    const url = await portalUrl(who.actorId, locale, `${href(locale, "settings")}#subscription`);
    if (!url) return Response.json({ error: "none" }, { status: 404 });
    return Response.json({ redirect: url });
  } catch {
    console.error("[pay] no portal session");
    return Response.json({ error: "provider" }, { status: 502 });
  }
}
