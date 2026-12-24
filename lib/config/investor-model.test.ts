import { test } from "node:test";
import assert from "node:assert/strict";
import { FIELDS, leftOf, MONTHS, PLUS_PRICE, project, START, subscribersNeeded } from "./investor-model.ts";

test("what is left of a payment, and how many subscribers carry the fixed costs", () => {
  assert.equal(leftOf(9).toFixed(2), "7.36", "9 less 12% for models and 0.56 card fee");
  assert.equal(subscribersNeeded({ ...START, price: 9, fixed: 60 }), 9);
  assert.equal(subscribersNeeded({ ...START, price: 0 }), null, "a free product is never carried by its subscribers");
});

test("the projection adds up month by month", () => {
  const { months, lowest } = project(START);
  assert.equal(months.length, MONTHS);
  let cash = 0;
  for (const m of months) {
    assert.ok(Math.abs(m.revenue - m.costs - m.result) < 1e-9);
    cash += m.result;
    assert.ok(Math.abs(m.cash - cash) < 1e-9);
  }
  assert.ok(lowest <= 0);
});

test("with no customers only the costs remain, and it never breaks even", () => {
  const { months, breakEven, lowest } = project({ ...START, newLearners: 0, orgsPerQuarter: 0 });
  assert.equal(breakEven, null);
  assert.equal(Math.round(months.at(-1)!.cash), -MONTHS * START.fixed);
  assert.equal(Math.round(lowest), -MONTHS * START.fixed);
});

test("only the price is called decided, and it is the plan's own", () => {
  assert.deepEqual(FIELDS.filter((f) => f.decided).map((f) => f.id), ["price"]);
  assert.equal(START.price, PLUS_PRICE);
});
