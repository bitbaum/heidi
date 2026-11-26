import { cardConfig } from "../../../../../lib/config/payments.ts";
import { dbConfigured } from "../../../../../lib/db/index.ts";
import { cardProviderFor, settle } from "../../../../../lib/pay/service.ts";

export const dynamic = "force-dynamic";

/**
 * POST: Stripe's `checkout.session.completed` (and
 * `checkout.session.async_payment_succeeded`), for the endpoint registered in
 * the Stripe account that is paid.
 *
 * Its own path, beside OrangeCat's at `/api/pay/webhook`: each provider signs
 * with its own secret and its own header, and a request has to be checked
 * against exactly one of them.
 *
 * The body is read as text and handed over untouched: the signature is over
 * the bytes, and a parsed-and-reserialised body no longer matches it.
 *
 * What it answers:
 *   503  paying in francs is not switched on here, or there is no webhook secret
 *   400  not authentic (and no reason given)
 *   200  authentic: settled, already settled, an event about something else,
 *        or a session that is not one of Heidi's checkouts. Answering those
 *        with an error would make Stripe retry them for days.
 */
export async function POST(request: Request) {
  const config = cardConfig();
  if (!config || !config.webhookSecret || !dbConfigured()) {
    return Response.json({ error: "Payments are not switched on." }, { status: 503 });
  }

  const raw = await request.text();
  const verdict = cardProviderFor(config).verifyWebhook(raw, request.headers);
  if (!verdict.ok) return Response.json({ error: "Bad signature." }, { status: 400 });
  if (!verdict.event) return Response.json({ received: true, outcome: "ignored" });

  const result = await settle(verdict.event, config.plans);
  if (result.outcome === "underpaid" || result.outcome === "wrong-product" || result.outcome === "unknown-plan") {
    console.warn(`[pay] settlement not granted: ${result.outcome} (${verdict.event.externalId})`);
  }
  return Response.json({ received: true, outcome: result.outcome });
}
