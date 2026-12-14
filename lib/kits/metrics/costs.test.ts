import { test } from "node:test";
import assert from "node:assert/strict";
import { COST_PRESETS, expandCosts, parseAmount } from "./costs.ts";
import { accrued } from "./compute.ts";

const D = (s: string) => new Date(`${s}T00:00:00.000Z`);

test("amounts as people type them", () => {
  for (const [text, minor] of [
    ["20", 2000], ["20.50", 2050], ["20,50", 2050], ["20.5", 2050], ["1'200", 120000], ["1 200", 120000], ["1,200", 120000],
    ["1,200.00", 120000], ["1.200,00", 120000], ["CHF 6.90", 690], ["CHF6.90", 690], ["€12", 1200], ["12 CHF", 1200], ["12.–", 1200],
  ] as const) assert.equal(parseAmount(text), minor, text);
  for (const text of ["", "0", "-5", "abc", "1.2.3,4,5x", "20 francs and more", "99999999999"]) assert.equal(parseAmount(text), null, text);
});

test("a monthly cost entered once becomes one cost per month, each over its month, and stops where it was stopped", () => {
  const costs = expandCosts([{ id: "srv", category: "cogs.hosting", note: "Server", amount: 2000, everyMonths: 1, from: D("2026-09-01"), until: D("2026-11-16") }], D("2026-12-14"));
  assert.deepEqual(costs.map((c) => c.at.toISOString().slice(0, 10)), ["2026-09-01", "2026-10-01", "2026-11-01"]);
  assert.equal(costs[0]!.amount, 2000);
  assert.equal(costs[2]!.amount, 1000, "half of November: stopped on the 16th");
  assert.equal(accrued(costs[1]!, D("2026-10-01"), D("2026-11-01")), 2000);
});

test("a yearly plan counts a twelfth of itself in each month it pays for; a one-off cost counts on its day; nothing in the future counts", () => {
  const [year] = expandCosts([{ id: "y", category: "opex.tools", note: "", amount: 12000, everyMonths: 12, from: D("2026-01-01"), until: null }], D("2026-12-14"));
  assert.equal(Math.round(accrued(year!, D("2026-03-01"), D("2026-04-01"))), Math.round((12000 * 31) / 365));
  const once = expandCosts(
    [
      { id: "ad", category: "opex.marketing", note: "Ad", amount: 50000, everyMonths: null, from: D("2026-11-05"), until: null },
      { id: "later", category: "opex.marketing", note: "", amount: 1, everyMonths: null, from: D("2027-01-05"), until: null },
      { id: "soon", category: "opex.tools", note: "", amount: 1, everyMonths: 1, from: D("2027-01-01"), until: null },
    ],
    D("2026-12-14"),
  );
  assert.deepEqual(once.map((c) => c.id), ["ad"]);
});

test("every preset has a category the kit knows, and a unique key", () => {
  assert.equal(new Set(COST_PRESETS.map((p) => p.key)).size, COST_PRESETS.length);
  for (const p of COST_PRESETS) assert.match(p.category, /^(cogs|opex)\.(ai|payments|hosting|other|marketing|tools|people)$/);
});

test("what is missing, most useful first, and an old cash balance is asked for again", async () => {
  const { missingCosts } = await import("./costs.ts");
  const now = D("2026-12-14");
  assert.deepEqual(missingCosts({ costs: [] }, now).map((m) => m.need), ["cash", "hosting", "marketing"]);
  const full = missingCosts(
    {
      costs: [
        { id: "h", category: "cogs.hosting", amount: 1, at: D("2026-01-01") },
        { id: "m", category: "opex.marketing", amount: 1, at: D("2026-11-01") },
      ],
      cash: { balance: 1, at: D("2026-12-01") },
    },
    now,
  );
  assert.deepEqual(full, []);
  assert.deepEqual(missingCosts({ costs: [], cash: { balance: 1, at: D("2026-09-01") } }, now)[0], { need: "cash-stale", unlocks: ["runway"], daysOld: 104 });
});
