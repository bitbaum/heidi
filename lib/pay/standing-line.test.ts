import { test } from "node:test";
import assert from "node:assert/strict";
import { en } from "../i18n/dictionaries/en.ts";
import { paidWelcome, standingLine } from "./standing-line.ts";

const date = (iso: string) => iso.slice(0, 10);

test("a subscription is said as one: renews, ends, failed, ended — never «your pass»", () => {
  const plus = en.plans.plus.manage;
  assert.equal(standingLine(plus, { state: "renews", date: "2027-01-16T00:00:00Z" }, date), "Heidi Plus renews on 2027-01-16.");
  assert.match(standingLine(plus, { state: "ends", date: "2027-01-16T00:00:00Z" }, date) ?? "", /^Heidi Plus ends on 2027-01-16\./);
  assert.match(standingLine(plus, { state: "payment_failed", date: "2027-01-16T00:00:00Z" }, date) ?? "", /did not go through.*until 2027-01-16/);
  assert.equal(standingLine(plus, { state: "payment_failed", date: null }, date), plus.failed);
  assert.equal(standingLine(en.plans.max.manage, { state: "ended", date: "2026-12-01T00:00:00Z" }, date), "Heidi Max ended on 2026-12-01.");
  assert.equal(standingLine(plus, { state: "none" }, date), null);
});

test("the welcome after paying names what was bought", () => {
  const words = { pass: en.plans.welcome, plus: en.plans.plus.paid, max: en.plans.max.paid };
  assert.equal(paidWelcome("plus-month", words), en.plans.plus.paid);
  assert.equal(paidWelcome("plus-year", words), en.plans.plus.paid);
  assert.equal(paidWelcome("max-year", words), en.plans.max.paid);
  // The one-time pass, and a pass from a code, keep the pass's words.
  assert.equal(paidWelcome("month", words), en.plans.welcome);
  assert.equal(paidWelcome("org-code", words), en.plans.welcome);
});
