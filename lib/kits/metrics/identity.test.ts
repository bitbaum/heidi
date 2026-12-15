import { test } from "node:test";
import assert from "node:assert/strict";
import { computeReport } from "./compute.ts";
import { customerGroups, unified } from "./identity.ts";
import { identityReport } from "./identity-report.ts";
import type { Facts, Payment } from "./types.ts";

const AS_OF = new Date("2026-12-14T12:00:00.000Z");
const pay = (customer: string, m: string, method: string, amount = 1500): Payment => {
  const from = new Date(`${m}-01T00:00:00Z`);
  const until = new Date(from);
  until.setUTCMonth(until.getUTCMonth() + 1);
  return { id: `${customer}-${m}-${method}`, customer, amount, at: from, covers: { from, until }, kind: "recurring", method };
};

test("linked ids form groups named by their smallest id, whatever the order", () => {
  const g = customerGroups([["c", "b"], ["d", "c"], ["x", "y"]]);
  assert.deepEqual(Object.fromEntries(g), { b: "b", c: "b", d: "b", x: "x", y: "x" });
  assert.deepEqual(Object.fromEntries(customerGroups([["x", "y"], ["d", "c"], ["c", "b"]])), Object.fromEntries(g));
});

test("a customer who moves to another provider under another id is one customer: no churn, no new MRR", () => {
  // Card under one id until October, bank transfer under another from November.
  const payments = [pay("card:42", "2026-09", "card"), pay("card:42", "2026-10", "card"), pay("bank:7", "2026-11", "bank"), pay("bank:7", "2026-12", "bank")];
  const apart = computeReport({ currency: "CHF", payments, costs: [], signups: [], activity: [] }, AS_OF, 12);
  const nov = (r: typeof apart) => r.movements.find((m) => m.month === "2026-11")!;
  assert.deepEqual([nov(apart).churned, nov(apart).newMrr], [1500, 1500], "unlinked: fake churn and fake growth");
  const facts: Facts = { currency: "CHF", payments, costs: [], signups: [], activity: [], sameCustomer: [["card:42", "bank:7"]] };
  const once = computeReport(facts, AS_OF, 12);
  assert.deepEqual([nov(once).churned, nov(once).newMrr], [0, 0]);
  assert.equal(once.metrics.payingCustomers.value, 1);
  // Merging twice changes nothing.
  assert.deepEqual(unified(unified(facts)).payments, unified(facts).payments);
  assert.equal(unified({ ...facts, sameCustomer: undefined }).payments, payments, "nothing linked: the same facts back");
});

test("the identity report: customers once, payers per method, and the fake churn a per-method count would show", () => {
  // One account pays by card, then by bitcoin; another by card throughout.
  const payments = [pay("anna", "2026-09", "card"), pay("anna", "2026-10", "card"), pay("anna", "2026-11", "bitcoin"), pay("ben", "2026-10", "card"), pay("ben", "2026-11", "card")];
  const r = identityReport({ currency: "CHF", payments, costs: [], signups: [], activity: [] }, AS_OF, 12);
  assert.equal(r.customers, 2);
  assert.equal(r.payers, 3);
  assert.equal(r.multiMethod, 1);
  assert.deepEqual(r.byMethod, [{ method: "card", customers: 2 }, { method: "bitcoin", customers: 1 }]);
  // Per payer, anna-by-card churns in November and anna-by-bitcoin is new; counted once she just stays.
  assert.equal(r.perPayer.churned - r.perCustomer.churned, 1500);
  assert.equal(r.perPayer.newMrr - r.perCustomer.newMrr, 1500);
});
