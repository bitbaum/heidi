import assert from "node:assert/strict";
import { test } from "node:test";
import { fallbackRise, funnelDrop } from "./product-alarms.ts";
import type { FallbackLine, FunnelRow } from "./product-metrics.ts";

const row = (step: FunnelRow["step"], count: number, before: number): FunnelRow => ({ step, count, before, per100: null, byAudience: {} });
const line = (calls: number, fellBack: number): FallbackLine => ({ feature: "all", tier: "all", calls, servedFirst: calls - fellBack, fellBack, rate: calls ? fellBack / calls : null });

test("a step that fell to a third of its share is raised, with both weeks' figures", () => {
  const rows = [row("warmup_start", 100, 100), row("warmup_finish", 80, 80), row("signup_view", 10, 30), row("signup_done", 5, 15)];
  assert.deepEqual(funnelDrop(rows), { step: "signup_view", from: "warmup_finish", per100: 13, before: 38 });
});

test("steady steps, small moves and thin weeks raise nothing", () => {
  assert.equal(funnelDrop([row("warmup_start", 100, 100), row("warmup_finish", 80, 82)]), null);
  // 50 → 40 per 100: a fifth less, not enough
  assert.equal(funnelDrop([row("warmup_start", 100, 100), row("warmup_finish", 40, 50)]), null);
  // the step before had too few events in one week
  assert.equal(funnelDrop([row("warmup_start", 19, 100), row("warmup_finish", 1, 80)]), null);
  // a step at zero before cannot fall
  assert.equal(funnelDrop([row("warmup_start", 100, 100), row("warmup_finish", 0, 0)]), null);
});

test("of two drops, the deeper one is raised", () => {
  const rows = [row("warmup_start", 100, 100), row("warmup_finish", 50, 90), row("signup_view", 5, 45)];
  assert.equal(funnelDrop(rows)?.step, "signup_view");
});

test("the fallback rate is raised when high and rising, urgent from half", () => {
  assert.deepEqual(fallbackRise(line(100, 30), line(100, 10)), { rate: 0.3, before: 0.1, calls: 100, urgent: false });
  assert.equal(fallbackRise(line(100, 60), line(100, 10))?.urgent, true);
});

test("a fallback rate that is low, steady or on few calls is not raised", () => {
  assert.equal(fallbackRise(line(100, 15), line(100, 0)), null, "under the rate");
  assert.equal(fallbackRise(line(100, 30), line(100, 25)), null, "not rising enough");
  assert.equal(fallbackRise(line(49, 40), line(0, 0)), null, "too few calls");
});

test("with no comparable week before, a high rate is raised alone", () => {
  assert.deepEqual(fallbackRise(line(80, 40), line(10, 0)), { rate: 0.5, before: null, calls: 80, urgent: true });
});
