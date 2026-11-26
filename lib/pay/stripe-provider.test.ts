import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { signStripePayload, stripeProvider, verifyStripeSignature } from "./stripe-provider.ts";

/**
 * `stripe-provider.ts` is a copy of what bitbaum/paykit#19 adds to the
 * package, and the package's own tests (`test/stripe.test.js` there) are the
 * full ones. Here: that the copy is the same thing (the signature against a
 * hand-computed HMAC, the event it reads), and the tripwire that says when
 * to delete it. The path through Heidi is `card.test.ts`.
 */

const secret = "whsec_test";
const now = new Date("2026-11-26T08:00:00Z");
const urls = { successUrl: "https://app.example/pass/checkout/{CHECKOUT_SESSION_ID}", cancelUrl: "https://app.example/pass" };
const paid = JSON.stringify({
  id: "evt_1",
  type: "checkout.session.completed",
  data: { object: { id: "cs_test_1", status: "complete", payment_status: "paid", amount_total: 1200, currency: "chf" } },
});

test("the signature is HMAC-SHA-256 over `${t}.${rawBody}`, as Stripe signs it", () => {
  const t = Math.floor(now.getTime() / 1000);
  const byHand = `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${paid}`).digest("hex")}`;
  assert.equal(signStripePayload(paid, secret, now), byHand);
  assert.deepEqual(verifyStripeSignature(paid, secret, byHand, { now }), { valid: true });
  assert.deepEqual(verifyStripeSignature(paid + " ", secret, byHand, { now }), { valid: false, reason: "signature_mismatch" });
  assert.deepEqual(verifyStripeSignature(paid, secret, byHand, { now: new Date(now.getTime() + 301_000) }), {
    valid: false,
    reason: "timestamp_outside_tolerance",
  });
  // While a secret is rolled two v1 arrive; either is enough.
  const old = createHmac("sha256", "whsec_old").update(`${t}.${paid}`).digest("hex");
  assert.equal(verifyStripeSignature(paid, secret, `t=${t},v1=${old},${byHand.split(",")[1]}`, { now }).valid, true);
});

test("an authentic paid session is a settlement; anything else authentic is acknowledged and settles nothing", () => {
  const provider = stripeProvider({ ...urls, webhookSecret: secret, now: () => now });
  const sign = (body: string) => ({ "stripe-signature": signStripePayload(body, secret, now) });

  assert.deepEqual(provider.verifyWebhook(paid, sign(paid)), {
    ok: true,
    event: { provider: "stripe", externalId: "cs_test_1", amount: { amount: 1200, currency: "CHF" }, providerRef: null, eventId: "evt_1" },
  });
  const refund = JSON.stringify({ id: "evt_2", type: "charge.refunded", data: { object: {} } });
  assert.deepEqual(provider.verifyWebhook(refund, sign(refund)), { ok: true, event: null });
  assert.deepEqual(provider.verifyWebhook(paid, {}), { ok: false, reason: "malformed_header" });
  assert.deepEqual(stripeProvider(urls).verifyWebhook(paid, sign(paid)), { ok: false, reason: "no_webhook_secret" });
});

/**
 * The tripwire. The day the installed paykit has `./stripe`, the copy is a
 * second answer that will drift: delete `stripe-provider.ts` and this file,
 * and import `stripeProvider` from `@bitbaum/paykit/stripe` in `service.ts`
 * and `card.test.ts`.
 */
test("the package does not have the Stripe provider yet (when this fails, delete the copy)", async () => {
  const found = await import(["@bitbaum/paykit", "stripe"].join("/")).then(
    () => true,
    () => false,
  );
  assert.equal(found, false, "@bitbaum/paykit/stripe now exists: delete lib/pay/stripe-provider.ts and its test, and import it from the package");
});
