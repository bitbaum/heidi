import { test } from "node:test";
import assert from "node:assert/strict";
import { BY_ID, DEFINITION_CHANGES, DEFINITIONS_VERSION, DEPARTURES } from "@bitbaum/adminkit/metrics";
import { covenantTests, tightest } from "@bitbaum/adminkit/metrics";
import { toFeed } from "@bitbaum/adminkit/metrics";
import { covenantTestsFor, readout } from "@bitbaum/adminkit/metrics";
import { ties, tiesOk } from "@bitbaum/adminkit/metrics";
import type { Facts, Payment } from "@bitbaum/adminkit/metrics";

const D = (s: string) => new Date(`${s}T00:00:00.000Z`);
const monthly = (customer: string, from: string, amount = 1500): Payment => {
  const start = D(from);
  const until = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, start.getUTCDate()));
  return { id: `${customer}-${from}`, customer, amount, at: start, kind: "recurring", covers: { from: start, until } };
};
const asOf = D("2026-12-14");

/** Six months, three customers growing, one leaving, one upgrading; costs each month; cash and a loan. */
function business(over: Partial<Facts> = {}): Facts {
  const payments: Payment[] = [];
  for (const m of ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]) {
    payments.push(monthly("a", `${m}-01`, 2000));
    if (m >= "2026-08") payments.push(monthly("b", `${m}-05`, m >= "2026-10" ? 3000 : 1500));
    if (m <= "2026-09") payments.push(monthly("c", `${m}-10`, 1000));
  }
  const costs = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"].flatMap((m) => [
    { id: `ai-${m}`, category: "cogs.ai" as const, amount: 400, at: D(`${m}-15`) },
    { id: `pp-${m}`, category: "opex.people" as const, amount: 9000, at: D(`${m}-02`) },
  ]);
  return {
    currency: "CHF",
    payments,
    costs,
    signups: [],
    activity: [],
    cash: { balance: 60_000, at: D("2026-12-01") },
    loans: [{ id: "bank", lender: "Bank", balance: 20_000, at: D("2026-09-01"), service: 900, covenants: { minCash: 50_000, minRunwayMonths: 12, minMrr: 10_000 } }],
    ...over,
  };
}

test("the pack ties: ARR, every MRR bridge and carry, P&L lines, runway", () => {
  const r = readout(business(), asOf);
  const list = ties(r);
  assert.ok(list.length >= 12, `${list.length} checks`);
  for (const t of list) assert.ok(t.ok, `${t.claim}: ${t.left} vs ${t.right}`);
  assert.ok(tiesOk(list));
  for (const id of ["arr", "revenue", "burn", "margin", "costs", "runway"]) assert.ok(list.some((t) => t.id === id), id);
});

test("a figure that does not tie is caught, with both sides and where", () => {
  const r = readout(business(), asOf);
  // Break the headline ARR the way a hand-edited deck would.
  r.report.metrics.arr = { ...r.report.metrics.arr, value: 999_999 };
  const bad = ties(r).filter((t) => !t.ok);
  assert.equal(bad.length, 1);
  assert.equal(bad[0]!.id, "arr");
  assert.equal(bad[0]!.left, 999_999);
  assert.match(bad[0]!.where, /ARR/);
});

test("covenants: every test with its inputs, threshold, headroom and the definition used", () => {
  const f = business();
  const r = readout(f, asOf);
  const tests = covenantTestsFor(f, r.report, asOf);
  assert.deepEqual(
    tests.map((t) => t.kind),
    ["minCash", "minRunwayMonths", "minMrr"],
  );
  const cash = tests[0]!;
  assert.equal(cash.actual, 60_000);
  assert.equal(cash.headroom, (60_000 - 50_000) / 50_000);
  assert.equal(cash.passes, true);
  assert.match(cash.definition, /bank balance/);
  const runway = tests[1]!;
  // Runway in the test is the same figure the board shows.
  assert.equal(runway.actual, r.readings.runway!.metric.value);
  assert.equal(runway.inputs.length, 2);
  // The headline headroom is the tightest test, by construction.
  assert.equal(r.readings.covenantHeadroom!.metric.value, tightest(tests)!.headroom! * 100);
});

test("a covenant that cannot be tested is listed with why, never dropped", () => {
  const tests = covenantTests([{ id: "x", lender: "X", balance: 1, at: asOf, covenants: { minCash: 100, minRunwayMonths: 6 } }], { cash: undefined, runway: null, runwayWhy: "Not burning cash: revenue covers costs.", burn3: -50, mrr: 0, payingCustomers: 0 });
  assert.equal(tests.length, 2);
  for (const t of tests) {
    assert.equal(t.passes, null);
    assert.ok(t.why);
  }
  assert.equal(tightest(tests), null);
});

test("definitions: every departure names a real figure; the feed carries departures, version, ties and covenants", () => {
  for (const id of Object.keys(DEPARTURES)) assert.ok(BY_ID.has(id), id);
  assert.equal(DEFINITION_CHANGES[0]!.date, DEFINITIONS_VERSION, "the newest change is the version in force");
  const f = business();
  const r = readout(f, asOf);
  const feed = toFeed(r, { company: "T", lens: "lender", covenants: covenantTestsFor(f, r.report, asOf) });
  assert.equal(feed.definitions.version, DEFINITIONS_VERSION);
  assert.ok(feed.ties.every((t) => t.ok));
  assert.equal(feed.covenants!.length, 3);
  assert.match(feed.metrics.find((m) => m.id === "runway")!.departs!, /no growth/);
  // A seed investor's feed carries no covenants.
  assert.equal(toFeed(r, { company: "T", lens: "seed", covenants: covenantTestsFor(f, r.report, asOf) }).covenants, null);
});
