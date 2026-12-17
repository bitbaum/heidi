import { test } from "node:test";
import assert from "node:assert/strict";
import { AI_FEATURES, allowanceTable } from "../../config/ai-allowances.ts";
import { aiCostReport, allowanceSetting, francs, monthRange, shiftMonth, todayRange } from "./ai-costs.ts";

const now = new Date("2026-12-17T08:00:00Z");

test("a month is whole UTC days, from its first to the next month's first", () => {
  assert.deepEqual(monthRange("2026-12", now), { month: "2026-12", from: "2026-12-01", to: "2027-01-01" });
  assert.deepEqual(monthRange("2027-02", now), { month: "2027-02", from: "2027-02-01", to: "2027-03-01" });
  for (const bad of [undefined, "", "2026-13", "2026-1", "x'; drop table users"]) assert.equal(monthRange(bad, now).month, "2026-12");
  assert.equal(shiftMonth("2026-12", 1), "2027-01");
  assert.equal(shiftMonth("2027-01", -1), "2026-12");
  assert.deepEqual(todayRange(now), { from: "2026-12-17", to: "2026-12-18" });
  assert.deepEqual(todayRange(new Date("2026-12-31T23:59:00Z")), { from: "2026-12-31", to: "2027-01-01" });
});

test("every counted allowance names the setting that changes it, and an uncounted one names none", () => {
  const table = allowanceTable({});
  for (const f of AI_FEATURES) {
    for (const a of ["free", "plus", "max"] as const) {
      // Free voice is a fixed 0 (plans only), not a setting.
      const counted = table[f][a].count !== null && table[f][a].count !== 0;
      assert.equal(allowanceSetting(f, a) !== null, counted, `${f} ${a}`);
    }
    assert.ok(allowanceSetting(f, "guest"));
  }
  assert.equal(allowanceSetting("chat", "guest"), "HEIDI_GUEST_TURNS");
  assert.equal(allowanceSetting("coach", "guest"), "HEIDI_GUEST_COACH");
  assert.equal(allowanceSetting("speaking", "free"), "HEIDI_CAP_FREE_DAILY");
  assert.equal(allowanceSetting("dictation", "plus"), "HEIDI_CAP_PASS_DICTATION");
  assert.equal(allowanceSetting("voice", "max"), "HEIDI_CAP_MAX_VOICE_SECONDS");
});

test("a setting changes the number shown beside it", () => {
  // A plan's number never falls below the tier under it (`caps.ts`), so the plans get a large one.
  for (const [f, a, v] of [["chat", "guest", 7], ["dictation", "free", 7], ["reading", "plus", 2000], ["voice", "max", 9000]] as const) {
    const name = allowanceSetting(f, a)!;
    assert.equal(allowanceTable({ [name]: String(v) })[f][a].count, v, name);
  }
});

test("francs keep a tiny cost visible", () => {
  assert.match(francs(1_800_000, "en-CH"), /1\.80/);
  assert.match(francs(300, "en-CH"), /0\.0003/);
  assert.match(francs(0, "en-CH"), /0\.00/);
});

test("the report reads the month's rows and today's, and the ceiling from the environment", async () => {
  const seen: unknown[][] = [];
  const run = (async (sql: string, params: unknown[]) => {
    seen.push(params);
    if (/sum\(billed_micro\), 0\)/.test(sql)) return [{ billed: params[0] === "2026-12-17" ? 120_000 : 900_000, list: 2_000_000 }];
    if (/from users/.test(sql)) return [{ n: 3 }];
    if (/having min/.test(sql)) return [{ n: 1 }];
    if (/count\(distinct actor_id\)/.test(sql)) return [{ n: 2 }];
    if (/spend_ledger/.test(sql)) return [{ micro: 500_000 }];
    if (/group by feature/.test(sql)) return [{ feature: "chat", tier: "free", actors: 4, uses: 9, calls: 9, units: 0, billed: 0, list: 2_000_000 }];
    return [];
  }) as never;
  const r = await aiCostReport(run, "2026-12", now, { ceilingReached: async () => true, env: { HEIDI_TEASER_DAILY_CEILING_CHF: "0.5", HEIDI_TEASER_CEILING_BASIS: "list" } });
  assert.equal(r.month, "2026-12");
  assert.deepEqual(r.today, { spent: { billedMicro: 120_000, listMicro: 2_000_000 }, ceiling: { micro: 500_000, basis: "list" }, paused: true });
  assert.deepEqual(r.perSignup.each, { billedMicro: 300_000, listMicro: 666_667 });
  assert.equal(r.paying.servedPerPayer.each?.billedMicro, 250_000);
  assert.equal(r.byFeature[0]?.feature, "chat");
  assert.ok(seen.some((p) => p[0] === "2026-12-01" && p[1] === "2027-01-01"));
});
