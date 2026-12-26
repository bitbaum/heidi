import { test } from "node:test";
import assert from "node:assert/strict";
import { afterPurchase, planLasts, type Held } from "./orangecat-plans.ts";
import { afterRefund, type Bought } from "./orangecat-refund.ts";

const DAY = 86_400_000;
const START = new Date("2026-12-01T12:00:00Z");
const day = (n: number) => new Date(START.getTime() + n * DAY);
const worth = (tier: string) => (tier === "max" ? 1500 : 900);
const PLANS = ["plus-month", "plus-year", "max-month", "max-year"] as const;
const buy = (held: Held, b: Bought) => afterPurchase(held, b.plan, planLasts(b.plan), b.at, worth);
const holding = (list: Bought[]): NonNullable<Held> => list.reduce<Held>(buy, null)!;
const near = (a: Date, b: Date, what: string) => assert.ok(Math.abs(a.getTime() - b.getTime()) < 1000, `${what}: ${a.toISOString()} is not ${b.toISOString()}`);

test("of any two or three purchases, giving one back leaves exactly what the others would have given", () => {
  for (const a of PLANS) for (const b of PLANS) for (const c of [null, ...PLANS]) {
    const list: Bought[] = [{ id: "a", plan: a, at: day(0) }, { id: "b", plan: b, at: day(5) }, ...(c ? [{ id: "c", plan: c, at: day(9) }] : [])];
    for (const { id } of list) {
      const rest = holding(list.filter((x) => x.id !== id));
      const after = afterRefund(holding(list), list, id, day(12), worth)!;
      const what = `${a}, ${b}, ${c}: ${id} back`;
      assert.equal(after.planId, rest.planId, what);
      near(after.expiresAt, rest.expiresAt, what);
    }
  }
});

test("the only purchase given back ends the plan at once", () => {
  const list: Bought[] = [{ id: "a", plan: "plus-year", at: day(0) }];
  assert.ok(afterRefund(holding(list), list, "a", day(3), worth)!.expiresAt <= day(3));
});

test("time from a code or a gift stays, and a Max that took it in gives it back as Plus", () => {
  const list: Bought[] = [{ id: "a", plan: "max-month", at: day(10) }];
  // A code ran to day 30; on day 10 its 20 days became 12 of Max.
  const current = { planId: "max-month", expiresAt: day(10 + 30 + 12) };
  const after = afterRefund(current, list, "a", day(15), worth)!;
  assert.equal(after.planId, "month");
  near(after.expiresAt, day(30), "the code's own end");
  // The same with Plus bought behind the code.
  const behind = afterRefund({ planId: "plus-month", expiresAt: day(60) }, [{ id: "a", plan: "plus-month", at: day(10) }], "a", day(15), worth)!;
  near(behind.expiresAt, day(30), "the code's own end");
});

test("a purchase that is not there changes nothing", () => {
  assert.equal(afterRefund({ planId: "plus-month", expiresAt: day(30) }, [], "a", day(1), worth), null);
});
