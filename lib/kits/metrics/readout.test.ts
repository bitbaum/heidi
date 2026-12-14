import { test } from "node:test";
import assert from "node:assert/strict";
import { BY_ID, CATALOG, DOMAINS, STREAMS } from "./catalog.ts";
import { LENSES } from "./lenses.ts";
import { readout } from "./readout.ts";
import type { Facts, Payment } from "./types.ts";

const D = (s: string) => new Date(`${s}T00:00:00.000Z`);
const monthly = (customer: string, from: string, amount = 1500): Payment => {
  const start = D(from);
  const until = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, start.getUTCDate()));
  return { id: `${customer}-${from}`, customer, amount, at: start, kind: "recurring", covers: { from: start, until } };
};
const base = (over: Partial<Facts> = {}): Facts => ({ currency: "CHF", payments: [], costs: [], signups: [], activity: [], ...over });
const asOf = D("2026-12-14");

test("the catalog is whole: unique ids, every lens and domain resolves, every stream has its sentence", () => {
  assert.equal(new Set(CATALOG.map((d) => d.id)).size, CATALOG.length);
  for (const l of LENSES) {
    assert.ok(l.headline.length <= 6, `${l.id}: at most six headline figures`);
    for (const id of l.headline) assert.ok(BY_ID.has(id), `${l.id}: ${id}`);
    for (const dom of l.domains) assert.ok(DOMAINS[dom], `${l.id}: ${dom}`);
  }
  for (const d of CATALOG) for (const s of d.needs) assert.ok(STREAMS[s], `${d.id}: ${s}`);
  // Every domain has at least one first-tier figure, so a section never opens empty.
  for (const dom of Object.keys(DOMAINS)) assert.ok(CATALOG.some((d) => d.domain === dom && d.tier === 1), dom);
});

test("a stream an app does not supply is 'not connected', never a zero", () => {
  const r = readout(base(), asOf);
  assert.equal(r.readings.pipeline!.status, "not-connected", "no deals stream");
  assert.equal(r.readings.pipeline!.metric.value, null);
  assert.deepEqual(r.readings.availability!.missing, ["service"]);
  assert.equal(r.readings.cac!.status, "not-connected", "no marketing cost ever recorded");
  assert.equal(r.readings.runway!.status, "not-connected", "no bank balance");
  // Connected but empty: a real zero.
  const empty = readout(base({ deals: [], incidents: [] }), asOf);
  assert.equal(empty.readings.pipeline!.status, "measured");
  assert.equal(empty.readings.pipeline!.metric.value, 0);
  assert.equal(empty.readings.incidents!.metric.value, 0);
});

test("extended figures, checked by hand", () => {
  // Ten customers at 1500 from September, two more from November; one leaves in December.
  const payments: Payment[] = [];
  const months = ["2026-08-01", "2026-09-01", "2026-10-01", "2026-11-01", "2026-12-01"];
  for (let c = 0; c < 10; c++) for (const m of months.slice(1)) if (!(c === 0 && m === "2026-12-01")) payments.push(monthly(`c${c}`, m));
  for (const m of ["2026-11-01", "2026-12-01"]) payments.push(monthly("big", m, 9000), monthly("x", m));
  // A refund of 1500 in November.
  payments.push({ id: "r", customer: "c1", amount: -1500, at: D("2026-11-20"), kind: "one-time" });
  const costs = [
    { id: "ai-nov", category: "cogs.ai" as const, amount: 2000, at: D("2026-11-15") },
    { id: "mk-nov", category: "opex.marketing" as const, amount: 10_000, at: D("2026-11-10") },
    { id: "ppl", category: "opex.people" as const, amount: 30_000, at: D("2026-11-01"), covers: { from: D("2026-11-01"), until: D("2026-12-01") } },
  ];
  const signups = [
    { actor: "s1", at: D("2026-11-20") },
    { actor: "s2", at: D("2026-11-21") },
    { actor: "s3", at: D("2026-11-22") },
  ];
  const activity = [
    { actor: "s1", at: D("2026-11-20") },
    { actor: "s1", at: D("2026-11-23") },
    { actor: "s2", at: D("2026-11-21") },
    { actor: "s3", at: D("2026-11-30") },
  ];
  const r = readout(
    base({
      payments,
      costs,
      signups,
      activity,
      cash: { balance: 500_000, at: D("2026-12-01") },
      visits: Array.from({ length: 60 }, (_, i) => ({ at: D(`2026-11-${String((i % 28) + 1).padStart(2, "0")}`) })),
      loans: [{ id: "L", lender: "Bank", balance: 200_000, at: D("2026-12-01"), service: 5_000, covenants: { minCash: 400_000, minMrr: 20_000 } }],
      headcount: [{ at: D("2026-01-01"), fte: 2 }],
      deploys: [{ at: D("2026-12-01") }, { at: D("2026-12-05"), failed: true }, { at: D("2026-12-10") }, { at: D("2026-11-25") }],
      surveys: [9, 10, 10, 7, 3].map((score, i) => ({ at: D(`2026-12-0${i + 1}`), score })),
    }),
    asOf,
  );
  const v = (id: string) => r.readings[id]!.metric.value;
  // November: 10 × 1500 + 9000 + 1500 = 25 500 recurring, refund −1500 one-time.
  assert.equal(Math.round(v("newMrr")!), 10_500, "big + x are new in November");
  assert.equal(Math.round(v("lostMrr")!), 0);
  assert.equal(Math.round(v("recurringShare")!), Math.round((25_500 / 24_000) * 100), "the refund lowers all revenue, not recurring");
  // Today: 9 × 1500 + 9000 + 1500 = 24 000, the largest 9000.
  assert.equal(Math.round(v("topCustomerShare")!), Math.round((9000 / 24_000) * 100));
  // Marketing 10 000 over 3 sign-ups in November.
  assert.equal(Math.round(v("costPerSignup")!), Math.round(10_000 / 3));
  assert.equal(Math.round(v("visitToSignup")! * 10), Math.round((3 / 60) * 1000));
  // Activation: s1 is active on two days of their first seven, s2 and s3 on one.
  assert.equal(Math.round(v("activation")!), 33);
  assert.equal(r.readings.activation!.status, "few", "three people is a rate on few cases");
  // AI 2000 over the 3 people active in November.
  assert.equal(Math.round(v("aiCostPerActive")!), Math.round(2000 / 3));
  // November: revenue 24 000, costs 42 000.
  assert.equal(Math.round(v("selfFunding")!), Math.round((24_000 / 42_000) * 100));
  assert.equal(Math.round(v("refundRate")! * 10), Math.round((1500 / sum(payments.filter((p) => p.amount > 0 && p.at > D("2026-09-15")).map((p) => p.amount))) * 1000));
  // Covenants: cash 500 000 vs 400 000 → 25 %, MRR 24 000 vs 20 000 → 20 %; the tightest is MRR.
  assert.equal(Math.round(v("covenantHeadroom")!), 20);
  assert.match(r.readings.covenantHeadroom!.metric.formula, /Bank: MRR/);
  assert.equal(v("cashToDebt"), 2.5);
  // NPS: 3 promoters, 1 detractor of 5 → 40.
  assert.equal(v("nps"), 40);
  // Releases: 4 in the last 28 days (from 16 November) → 1 a week; 1 of 4 failed in 90 days.
  assert.equal(v("deployFrequency"), 1);
  assert.equal(v("changeFailure"), 25);
  assert.equal(Math.round(v("arrPerFte")!), Math.round((24_000 * 12) / 2));
  // No NaN or Infinity anywhere.
  for (const [id, x] of Object.entries(r.readings)) assert.ok(x.metric.value === null || Number.isFinite(x.metric.value), id);
});

test("refused figures say why, and burn that bought no growth is refused, not divided by zero", () => {
  const r = readout(base({ costs: [{ id: "c", category: "opex.tools", amount: 5000, at: D("2026-11-01"), covers: { from: D("2026-09-01"), until: D("2026-12-01") } }] }), asOf);
  assert.equal(r.readings.burnMultiple!.status, "refused");
  assert.match(r.readings.burnMultiple!.metric.why!, /did not grow/);
  assert.equal(r.readings.yoyGrowth!.status, "refused");
});

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
