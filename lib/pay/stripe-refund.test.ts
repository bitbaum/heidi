import { test } from "node:test";
import assert from "node:assert/strict";
import { endAfterRefund, readStripeRefund } from "./stripe-refund.ts";
import { WEBHOOK_EVENTS } from "./stripe-setup.ts";

const event = (object: Record<string, unknown>, type = "charge.refunded") => JSON.stringify({ id: "evt_1", type, data: { object } });

test("a full refund of a subscription invoice is read; nothing else is", () => {
  assert.deepEqual(readStripeRefund(event({ id: "ch_1", refunded: true, invoice: "in_123" })), { invoiceId: "in_123" });
  assert.deepEqual(readStripeRefund(event({ id: "ch_1", refunded: true, invoice: { id: "in_9" } })), { invoiceId: "in_9" }, "an expanded invoice");
  // A partial refund is the owner settling something with a customer who keeps the plan.
  assert.equal(readStripeRefund(event({ id: "ch_1", refunded: false, amount_refunded: 300, invoice: "in_123" })), null);
  assert.equal(readStripeRefund(event({ id: "ch_1", refunded: true, invoice: null })), null, "no invoice: not a subscription payment");
  assert.equal(readStripeRefund(event({ id: "in_1", refunded: true, invoice: "in_1" }, "invoice.paid")), null);
  assert.equal(readStripeRefund("not json"), null);
});

test("the endpoint asks Stripe for the refund event", () => {
  // Without it Stripe never sends one, and the handler is dead code that reviews clean.
  assert.ok(WEBHOOK_EVENTS.includes("charge.refunded"));
});

const day = (n: number) => new Date(Date.UTC(2027, 0, n));

test("a refunded period ends now; time paid for elsewhere is left alone", () => {
  const paid = { from: day(1), until: day(31) };
  assert.deepEqual(endAfterRefund(day(31), paid, day(10)), day(10), "the plan ends the day the money goes back");
  assert.equal(endAfterRefund(day(31), paid, day(40)), null, "already over: nothing to take");
  // A pass that runs past the period was paid for by something else.
  assert.equal(endAfterRefund(new Date(Date.UTC(2027, 5, 1)), paid, day(10)), null);
  // Refunded before its period began (a renewal charged early): it ends where it would have started.
  assert.deepEqual(endAfterRefund(day(31), { from: day(20), until: day(31) }, day(10)), day(20));
});
