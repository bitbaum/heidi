import { dbConfigured } from "../../../../lib/db/index.ts";
import { notFound, ownerActor } from "../../../../lib/domain/owner/session.ts";
import { clearSetupValue, payEnv, saveSetupValue, STRIPE_PORTAL_SETTING, STRIPE_PRICE_SETTING, STRIPE_WEBHOOK_ENDPOINT_SETTING } from "../../../../lib/pay/settings.ts";
import { setUpStripe } from "../../../../lib/pay/stripe-setup.ts";

export const dynamic = "force-dynamic";

const PRIVATE = { "cache-control": "no-store" };

/**
 * POST: «Stripe einrichten» (`lib/pay/stripe-setup.ts`). Makes, or finds,
 * the products and prices, the customer portal and the webhook at Stripe
 * with the key in «Zahlungen», and stores what they are. Answers each step:
 * `{ steps: [{ id, state: "done" | "exists" | "skipped" | "failed", detail }] }`.
 *
 * Owner only; anybody else gets 404. JSON only (no body needed), so another
 * site cannot make the owner's browser send it with a plain form.
 */
export async function POST(request: Request) {
  if (!(await ownerActor())) return notFound();
  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return Response.json({ error: "bad-request" }, { status: 415, headers: PRIVATE });
  }
  if (!dbConfigured()) return Response.json({ error: "no-database" }, { status: 503, headers: PRIVATE });
  const env = await payEnv();
  const secretKey = env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) return Response.json({ error: "no-key" }, { status: 409, headers: PRIVATE });

  const steps = await setUpStripe({
    secretKey,
    store: { env, save: (name, value) => saveSetupValue(name, value), clear: (name) => clearSetupValue(name) },
    names: { price: STRIPE_PRICE_SETTING, portal: STRIPE_PORTAL_SETTING, endpoint: STRIPE_WEBHOOK_ENDPOINT_SETTING, webhookSecret: "STRIPE_WEBHOOK_SECRET" },
  });
  return Response.json({ steps }, { headers: PRIVATE });
}
