import { test } from "node:test";
import assert from "node:assert/strict";
import { computeReport } from "./compute.ts";
import { briefing, explainMonth, numbersIn, unmatchedNumbers } from "./explain.ts";
import type { Facts, Payment } from "./types.ts";

const D = (s: string) => new Date(`${s}T00:00:00.000Z`);
const monthly = (customer: string, from: string, amount = 1500): Payment => {
  const start = D(from);
  return { id: `${customer}-${from}`, customer, amount, at: start, kind: "recurring", covers: { from: start, until: new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, start.getUTCDate())) } };
};
const facts: Facts = {
  currency: "CHF",
  payments: [monthly("a", "2026-10-01"), monthly("a", "2026-11-01"), monthly("a", "2026-12-01"), monthly("b", "2026-11-01", 2900), monthly("b", "2026-12-01", 2900)],
  costs: [{ id: "ai", category: "cogs.ai", amount: 1200, at: D("2026-11-10") }],
  signups: [{ actor: "a", at: D("2026-09-20") }, { actor: "b", at: D("2026-10-20") }],
  activity: [{ actor: "a", at: D("2026-12-13") }],
};
const report = computeReport(facts, new Date("2026-12-14T12:00:00.000Z"), 4);

test("numbers as people and formatters write them", () => {
  const v = (t: string) => numbersIn(t).map((n) => n.value);
  assert.deepEqual(v("1'200 and 1’200.50"), [1200, 1200.5]);
  assert.deepEqual(v("1,200 or 12,5 or 1.200.000"), [1200, 12.5, 1200000]);
  assert.deepEqual(v("1,200.50 and 1.200,50"), [1200.5, 1200.5]);
  assert.deepEqual(v("12.9K users, 1.2M, 80%"), [12900, 1200000, 80]);
  assert.deepEqual(v("fell by −58.8 pt"), [58.8]);
});

test("the briefing states the last complete month from the report, with the board's numbers", () => {
  const b = briefing(report).join("\n");
  assert.match(b, /The month explained is 2026-11/);
  assert.match(b, /MRR now: CHF\s44\.00, from 2 paying customers/);
  assert.match(b, /MRR gained in 2026-11: CHF\s29\.00 in all \(new CHF\s29\.00/);
  assert.match(b, /More was gained than lost\./);
  assert.match(b, /Costs in 2026-11: CHF\s12\.00 in all/);
  assert.match(b, /Gross margin in 2026-11: 73%/);
  assert.match(b, /Not computable yet: .*Runway \(No cash balance entered\.\)/);
});

test("an answer is held to the briefing's numbers, at the precision it writes them", () => {
  const facts = ["MRR now: CHF 4,400.00.", "Gross margin: 72.6%.", "Churned: CHF 15.00."];
  assert.deepEqual(unmatchedNumbers("MRR is CHF 4,400; margin about 73%. Three actions: 1. ... 2. ...", facts), []);
  assert.deepEqual(unmatchedNumbers("MRR grew 25% to CHF 4,400", facts), ["25%"]);
  assert.deepEqual(unmatchedNumbers("Churn cost CHF 16", facts), ["16"]);
  assert.deepEqual(unmatchedNumbers("Margin 72.5%", facts), ["72.5%"], "written to one decimal, it must match to one decimal");
});

test("a model that invents a number is passed over for the next; if none keeps to the facts, the briefing stands alone", async () => {
  const asked: number[] = [];
  const good = await explainMonth(report, async (_m, attempt) => {
    asked.push(attempt);
    return attempt === 0 ? { text: "MRR grew 37% thanks to a big client.", model: "m/one" } : { text: "What happened\nMRR is CHF 44.00 from 2 paying customers.", model: "m/two" };
  });
  assert.equal(good.status, "checked");
  assert.equal(good.status === "checked" && good.model, "m/two");
  assert.deepEqual(good.rejected, [{ model: "m/one", numbers: ["37%"] }]);
  assert.deepEqual(asked, [0, 1]);

  const none = await explainMonth(report, async (_m, attempt) => {
    if (attempt === 1) throw new Error("rate limited");
    return { text: "Revenue doubled to CHF 999.", model: "m/x" };
  });
  assert.equal(none.status, "facts-only");
  assert.equal(none.rejected.length, 3);
  assert.ok(none.briefing.length > 5);
});

test("the prompt carries the briefing and the rule, and nothing else from the app", async () => {
  let seen = "";
  await explainMonth(report, async (messages) => {
    seen = messages.map((m) => m.content).join("\n");
    return { text: "fine", model: "m" };
  }, { writeIn: "German, Swiss spelling" });
  assert.match(seen, /Every number you write must appear in the facts/);
  assert.match(seen, /German, Swiss spelling/);
  assert.ok(briefing(report).every((line) => seen.includes(line)));
});
