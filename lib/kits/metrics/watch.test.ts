import { test } from "node:test";
import assert from "node:assert/strict";
import type { CovenantTest } from "./covenants.ts";
import type { Tie } from "./ties.ts";
import { lenderNote, monthsToBreach, watch, urgent } from "./watch.ts";

const NOW = new Date("2026-12-16T12:00:00Z");
const cashTest = (actual: number | null, threshold = 1_500_000_00): CovenantTest => ({
  loanId: "b",
  lender: "Bank",
  kind: "minCash",
  unit: "money",
  threshold,
  actual,
  headroom: actual === null ? null : (actual - threshold) / threshold,
  passes: actual === null ? null : actual >= threshold,
  definition: "Cash: the latest bank balance entered.",
  inputs: [{ label: "Cash", value: actual, unit: "money", from: "bank balance of 2026-12-01" }],
  ...(actual === null ? { why: "no cash entered" } : {}),
});
const freshCash = { balance: 1, at: new Date("2026-12-10T00:00:00Z") };
const base = { tieList: [] as Tie[], cash: freshCash, burn: 100_000_00, runway: 30, now: NOW };

test("a broken covenant is urgent and comes first", () => {
  const f = watch({ ...base, tests: [cashTest(1_400_000_00)], runway: 10 });
  assert.equal(f[0].kind, "covenant-broken");
  assert.ok(urgent(f[0]));
  assert.equal(f[1].kind, "runway-short");
});

test("a passing cash covenant is flagged when the burn reaches it within three months", () => {
  // 200k of room at 100k a month: two months.
  assert.equal(monthsToBreach(cashTest(1_700_000_00), 100_000_00), 2);
  const soon = watch({ ...base, tests: [cashTest(1_700_000_00)] });
  assert.deepEqual(soon.map((x) => [x.kind, "months" in x ? x.months : null]), [["covenant-soon", 2]]);
  assert.equal(urgent(soon[0]), false);
  // 400k of room: four months, quiet.
  assert.deepEqual(watch({ ...base, tests: [cashTest(1_900_000_00)] }), []);
  // A business that earns more than it spends never reaches it.
  assert.deepEqual(watch({ ...base, burn: -5_000_00, tests: [cashTest(1_600_000_00)] }), []);
});

test("an untested covenant is said, never read as passing", () => {
  assert.deepEqual(watch({ ...base, tests: [cashTest(null)] }).map((x) => x.kind), ["covenant-untested"]);
});

test("a figure that does not tie is urgent", () => {
  const broken: Tie = { id: "arr", claim: "ARR = 12 × MRR", left: 1, right: 2, unit: "money", ok: false, where: "headline" };
  const f = watch({ ...base, tests: [], tieList: [broken, { ...broken, id: "x", ok: true }] });
  assert.equal(f.length, 1);
  assert.equal(f[0].kind, "ties-broken");
  assert.ok(urgent(f[0]));
});

test("cash never entered, or older than 45 days, is said", () => {
  assert.deepEqual(watch({ ...base, tests: [], cash: null }).map((x) => x.kind), ["cash-missing"]);
  const stale = watch({ ...base, tests: [], cash: { balance: 1, at: new Date("2026-10-01T00:00:00Z") } });
  assert.deepEqual(stale, [{ kind: "cash-stale", days: 76 }]);
  assert.deepEqual(watch({ ...base, tests: [], cash: { balance: 1, at: new Date("2026-11-05T00:00:00Z") } }), []);
});

test("runway: under 12 months is the raise line, under 2 the point of no return", () => {
  assert.deepEqual(watch({ ...base, tests: [], runway: 11.94 }), [{ kind: "runway-short", months: 11.9, line: "raise" }]);
  const last = watch({ ...base, tests: [], runway: 1.5 });
  assert.equal(last[0].kind === "runway-short" && last[0].line, "no-return");
  assert.ok(urgent(last[0]));
  assert.deepEqual(watch({ ...base, tests: [], runway: null }), []);
});

test("the note to the lender carries the test's own numbers and leaves the plan to the owner", () => {
  const [f] = watch({ ...base, tests: [cashTest(1_400_000_00)] });
  assert.equal(f.kind, "covenant-broken");
  if (f.kind !== "covenant-broken") return;
  const money = (m: number) => `CHF ${(m / 100).toFixed(2)}`;
  const note = lenderNote(f, { company: "Acme", money, asOf: "2026-12-16" });
  assert.match(note.subject, /minimum cash covenant not met as of 2026-12-16/);
  assert.match(note.body, /Threshold: CHF 1500000\.00/);
  assert.match(note.body, /Actual: CHF 1400000\.00/);
  assert.match(note.body, /bank balance of 2026-12-01/);
  assert.match(note.body, /\[write this before sending\]/);
  const [early] = watch({ ...base, tests: [cashTest(1_700_000_00)] });
  if (early.kind !== "covenant-soon") return assert.fail("expected an early notice");
  assert.match(lenderNote(early, { company: "Acme", money, asOf: "2026-12-16" }).body, /net burn, last three complete months: CHF 100000\.00/);
});
