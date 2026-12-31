import { cardConfig, subscriptionConfig } from "../../../../../lib/config/payments.ts";
import { dbConfigured } from "../../../../../lib/db/index.ts";
import { billingFor, handleSubscriptionEvent, withPlanFromPrice } from "../../../../../lib/pay/plus.ts";
import { payEnv } from "../../../../../lib/pay/settings.ts";
import { cardProviderFor, settle } from "../../../../../lib/pay/service.ts";
import { readStripeRefund, refundStripeInvoice } from "../../../../../lib/pay/stripe-refund.ts";

export const dynamic = "force-dynamic";

/**
 * POST: every Stripe event for the endpoint registered in the Stripe account
 * that is paid. One endpoint, one `whsec_…` secret, two kinds of sale:
 *
 * - HEIDI PLUS AND MAX, the subscriptions: `checkout.session.completed` in
 *   subscription mode, `invoice.paid`, `invoice.payment_failed` and
 *   `customer.subscription.created`/`.updated`/`.deleted`
 *   (https://docs.stripe.com/billing/subscriptions/webhooks). paykit's
 *   `stripeBilling` verifies and reads them; `handleSubscriptionEvent` keeps
 *   the record and moves the pass, idempotent by Stripe's event id.
 * - THE ONE-TIME PASS in francs: `checkout.session.completed` and
 *   `checkout.session.async_payment_succeeded` in payment mode, settled as
 *   before.
 *
 * Its own path, beside OrangeCat's at `/api/pay/webhook`: each provider signs
 * with its own secret and its own header.
 *
 * The body is read as text and handed over untouched: the signature is over
 * the bytes, and a parsed-and-reserialised body no longer matches it.
 *
 * What it answers:
 *   503  neither Plus nor the franc pass is switched on here, or there is no webhook secret
 *   400  not authentic (and no reason given)
 *   200  authentic: handled, already handled, an event about something else,
 *        or one that is not Heidi's. Answering those with an error would make
 *        Stripe retry them for days.
 */
export async function POST(request: Request) {
  // The owner's settings over the environment: the signing secret «Stripe einrichten» stored is read here.
  const env = await payEnv();
  const plus = subscriptionConfig(env);
  const card = cardConfig(env);
  const secret = plus?.webhookSecret ?? card?.webhookSecret ?? null;
  if (!secret || !dbConfigured() || (!plus && !card)) {
    return Response.json({ error: "Payments are not switched on." }, { status: 503 });
  }

  const raw = await request.text();

  if (plus) {
    const verdict = billingFor(plus).verifyWebhook(raw, request.headers);
    if (!verdict.ok) return Response.json({ error: "Bad signature." }, { status: 400 });
    // A subscription invoice given back in full (`stripe-refund.ts`): read only once the signature holds.
    const refund = readStripeRefund(raw);
    if (refund) return Response.json({ received: true, outcome: await refundStripeInvoice(refund.invoiceId) });
    if (verdict.event) {
      // A switch between Plus and Max in the portal is read from the new Price (`withPlanFromPrice`).
      const outcome = await handleSubscriptionEvent(withPlanFromPrice(verdict.event, raw), plus);
      return Response.json({ received: true, outcome });
    }
  }

  if (!card || !card.webhookSecret) return Response.json({ received: true, outcome: "ignored" });
  const verdict = cardProviderFor(card).verifyWebhook(raw, request.headers);
  if (!verdict.ok) return Response.json({ error: "Bad signature." }, { status: 400 });
  if (!verdict.event) return Response.json({ received: true, outcome: "ignored" });

  const result = await settle(verdict.event, card.plans);
  if (result.outcome === "underpaid" || result.outcome === "wrong-product" || result.outcome === "unknown-plan") {
    console.warn(`[pay] settlement not granted: ${result.outcome} (${verdict.event.externalId})`);
  }
  return Response.json({ received: true, outcome: result.outcome });
}
