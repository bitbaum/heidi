import { test } from "node:test";
import assert from "node:assert/strict";
import { computeReport } from "./compute.ts";
import { numbersIn } from "./explain.ts";
import { costBound, draftUpdate, updateFacts, updateMessages, updateText } from "./update.ts";
import type { Facts, Payment } from "./types.ts";

const AS_OF = new Date("2026-12-14T12:00:00.000Z");
const pay = (customer: string, m: string, amount: number): Payment => {
  const from = new Date(`${m}-01T00:00:00Z`);
  const until = new Date(from);
  until.setUTCMonth(until.getUTCMonth() + 1);
  return { id: `${customer}${m}`, customer, amount, at: from, covers: { from, until }, kind: "recurring" };
};
const facts: Facts = {
  currency: "CHF",
  payments: [pay("a", "2026-10", 1500), pay("a", "2026-11", 1500), pay("b", "2026-11", 1500), pay("a", "2026-12", 1500), pay("b", "2026-12", 1500)],
  costs: [{ id: "c", category: "opex.tools", amount: 50_000, at: new Date("2026-11-05T00:00:00Z") }],
  signups: [],
  activity: [],
  cash: { balance: 2_000_000, at: new Date("2026-12-01T00:00:00Z") },
};
const report = computeReport(facts, AS_OF, 12);

test("the insider update has every headline figure with its change, what went wrong, what cannot be computed, and the asks", () => {
  const f = updateFacts(report, { company: "Acme", audience: "insider", highlights: "- Shipped the app", lowlights: "Hiring slow", asks: "Intros to lenders\n\n" }, "en");
  assert.equal(f.month, "2026-11");
  const mrr = f.figures.find((x) => x.id === "mrr")!;
  assert.match(mrr.change!, /^\+CHF\s15\.00$/);
  assert.equal(mrr.good, true);
  assert.ok(f.figures.some((x) => x.id === "netBurn"));
  assert.ok(f.refused.some((r) => r.label && r.why));
  const text = updateText(f);
  assert.match(text, /Acme: update for 2026-11/);
  assert.match(text, /Did not go well:\n- Net burn moved the wrong way/);
  assert.match(text, /- Hiring slow/);
  assert.match(text, /Asks:\n- Intros to lenders$/);
});

test("the outsider update leaves out cash, burn, runway and what went wrong, and says so", () => {
  const f = updateFacts(report, { company: "Acme", audience: "outsider", lowlights: "Hiring slow" }, "en");
  assert.deepEqual(f.figures.map((x) => x.id), ["mrr", "mrrGrowth", "payingCustomers", "mau"].filter((id) => report.metrics[id as "mrr"].value !== null));
  assert.deepEqual(f.lowlights, []);
  const text = updateText(f);
  assert.doesNotMatch(text, /Net burn|Runway|Did not go well|Hiring/);
  assert.match(text, /Cash, burn and runway go to investors in the full update\.$/);
});

test("the cost is a ceiling stated before asking: prompt bytes plus the answer's limit, per call", () => {
  const messages = updateMessages(updateFacts(report, { company: "Acme", audience: "insider" }));
  const bytes = messages.reduce((s, m) => s + Buffer.byteLength(m.content), 0);
  const c = costBound(messages, { maxTokens: 2000, attempts: 3, pricePerMillion: 0 });
  assert.deepEqual([c.calls, c.tokensPerCall, c.tokens, c.cost], [3, bytes + 2000, 3 * (bytes + 2000), 0]);
  assert.equal(costBound(messages, { maxTokens: 0, attempts: 1, pricePerMillion: 1_000_000 }).cost, bytes);
});

test("a draft with an invented number, or one that drops a figure, is thrown away; the update without a model stands", async () => {
  const f = updateFacts(report, { company: "Acme", audience: "insider" }, "en");
  const facts = updateText(f);
  const honest = facts.replace("update for", "Our update for");
  const answers = ["MRR grew to CHF 99 thanks to 7 new hires.", "Short and sweet, nothing else.", honest];
  const asked: number[] = [];
  const draft = await draftUpdate(f, async (_m, attempt) => {
    asked.push(attempt);
    return { text: answers[attempt]!, model: `m${attempt}` };
  });
  assert.equal(draft.status, "checked");
  assert.equal(draft.text, honest);
  assert.deepEqual(draft.rejected.map((r) => r.model), ["m0", "m1"]);
  assert.ok(draft.rejected[0]!.numbers.includes("99"));
  assert.ok(draft.rejected[1]!.numbers.some((n) => n.endsWith("missing")));
  const none = await draftUpdate(f, async () => {
    throw new Error("down");
  });
  assert.equal(none.status, "facts-only");
  assert.equal(none.text, facts);
  assert.ok(numbersIn(none.text).length > 0);
});
