import { test } from "node:test";
import assert from "node:assert/strict";
import { metered, meteredOn } from "./gate.ts";
import { memoryUsageStore, recordUsageCallForTest } from "./usage.ts";

/**
 * Every metered piece of work is written per person and feature
 * (`usage.ts`), whoever pays: a guest, a free account, a paying person, an
 * own key. The free route bills nothing, so no meter and no database are
 * needed; the calls are mocked.
 */
const ENV = { HEIDI_METER_USD_PER_M: "vendor/free-model=1/2" };
const NOW = new Date("2026-12-17T10:00:00.000Z");
const FREE = [{ model: "vendor/free-model", provider: { id: "groq" } }];
const call = () => recordUsageCallForTest({ provider: "groq", model: "vendor/free-model", paid: false, byok: false, inputTokens: 10_000, outputTokens: 1_000 });

test("a guest's metered turn is written under the guest's id, free, with its list price", async () => {
  const usage = memoryUsageStore();
  const { result } = await metered({ actorId: null, tier: "free", guestId: "g-9" }, "chat", async () => (call(), "answer"), { usage, env: ENV, now: NOW });
  assert.equal(result, "answer");
  const [row] = [...usage.rows.values()];
  // 10,000 in and 1,000 out at 1/2 dollars a million: 12,000 millionths.
  assert.deepEqual({ actor: row?.actor, feature: row?.feature, uses: row?.uses, calls: row?.calls, billed: row?.billed, list: row?.list }, { actor: { kind: "guest", id: "g-9", tier: "guest" }, feature: "chat", uses: 1, calls: 1, billed: 0, list: 12_000 });
});

test("an own key is written as own-key, a free account as free, and nobody known as nothing", async () => {
  const usage = memoryUsageStore();
  await metered({ actorId: "a-1", tier: "free", ownKey: true }, "speaking", async () => call(), { usage, env: ENV, now: NOW });
  await metered({ actorId: "a-2", tier: "free" }, "reading", async () => call(), { usage, env: ENV, now: NOW });
  await metered({ actorId: null, tier: "free" }, "chat", async () => call(), { usage, env: ENV, now: NOW });
  assert.deepEqual([...usage.rows.values()].map((r) => `${r.actor.id}:${r.actor.tier}:${r.feature}`), ["a-1:own-key:speaking", "a-2:free:reading"]);
});

test("work on a fixed free chain (writing, tone) is written under the person's tier", async () => {
  const usage = memoryUsageStore();
  await meteredOn("a-3", "writing", FREE, async () => call(), { usage, env: ENV, now: NOW, tierOf: async () => "plus" });
  assert.deepEqual([...usage.rows.values()].map((r) => `${r.actor.id}:${r.actor.tier}:${r.feature}:${r.calls}`), ["a-3:plus:writing:1"]);
});
