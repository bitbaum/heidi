import { test } from "node:test";
import assert from "node:assert/strict";
import { feesIn, usesOf } from "./plan-economics.ts";

const NOW = new Date("2026-12-15T00:00:00Z");
const SINCE = new Date("2026-11-15T00:00:00Z");

test("fees: never entered is not connected; entered is counted inside the window only, in micro-francs", () => {
  assert.equal(feesIn([], SINCE, NOW), undefined);
  assert.equal(feesIn([{ id: "h", category: "cogs.hosting", amount: 2000, at: new Date("2026-12-01") }], SINCE, NOW), undefined);
  const fees = [
    { id: "a", category: "cogs.payments" as const, amount: 150, at: new Date("2026-12-01") },
    { id: "b", category: "cogs.payments" as const, amount: 999, at: new Date("2026-10-01") },
  ];
  assert.equal(feesIn(fees, SINCE, NOW), 1_500_000);
});

test("a person on no recorded tier counts as Plus, Max as Max", () => {
  const uses = usesOf([
    { actorId: "a", tier: null, revenueMicro: 1, costMicro: 2, calls: 1, models: [] },
    { actorId: "b", tier: "max", revenueMicro: 3, costMicro: 4, calls: 1, models: [] },
  ]);
  assert.deepEqual(uses, [
    { plan: "plus", revenue: 1, modelCost: 2 },
    { plan: "max", revenue: 3, modelCost: 4 },
  ]);
});
