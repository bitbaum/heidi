import { test } from "node:test";
import assert from "node:assert/strict";
import { computeReport } from "./compute.ts";
import { askMetric, matchByWords } from "./ask.ts";
import type { Ask } from "./explain.ts";
import type { Facts } from "./types.ts";

const D = (s: string) => new Date(`${s}T00:00:00.000Z`);
const facts: Facts = {
  currency: "CHF",
  payments: [{ id: "p1", customer: "a", amount: 1500, at: D("2026-11-01"), kind: "recurring", covers: { from: D("2026-11-01"), until: D("2026-12-01") } }],
  costs: [],
  signups: [{ actor: "a", at: D("2026-10-20") }],
  activity: [{ actor: "a", at: D("2026-12-13") }],
};
const report = computeReport(facts, new Date("2026-12-14T12:00:00.000Z"), 4);
const never: Ask = async () => {
  throw new Error("no model may be called");
};

test("clear words pick the figure without asking any model", async () => {
  const r = await askMetric("How many sign-ups did we have?", report, never);
  assert.equal(r.status, "found");
  assert.equal(r.status === "found" && r.metric.id, "signups");
  assert.equal(r.status === "found" && r.via, "words");
  const m = await askMetric("what is our MRR", report, never);
  assert.equal(m.status === "found" && m.metric.id, "mrr");
});

test("a model answer counts only when it is an id on the list; anything else is refused and the next model asked", async () => {
  const seen: number[] = [];
  const ask: Ask = async (_messages, attempt) => {
    seen.push(attempt);
    return attempt === 0 ? { text: "monthly_revenue_total", model: "m1" } : { text: " `nrr`. ", model: "m2" };
  };
  const r = await askMetric("Wie gut halten wir Umsatz?", report, ask);
  assert.deepEqual(seen, [0, 1]);
  assert.equal(r.status === "found" && r.metric.id, "nrr");
  assert.equal(r.status === "found" && r.via, "model");
  assert.equal(r.status === "found" && r.model, "m2");
});

test("NONE, failures or no model: not known, with suggestions, never a guess", async () => {
  const none: Ask = async () => ({ text: "NONE", model: "m" });
  const a = await askMetric("Wie ist das Wetter?", report, none);
  assert.equal(a.status, "unknown");
  assert.ok(a.status === "unknown" && a.suggestions.length > 0);
  const broken: Ask = async () => {
    throw new Error("down");
  };
  assert.equal((await askMetric("Wie ist das Wetter?", report, broken)).status, "unknown");
  assert.equal((await askMetric("Wie ist das Wetter?", report)).status, "unknown");
});

test("word matching ranks label and id words; ties do not decide", () => {
  const metrics = Object.values(report.metrics);
  const ranked = matchByWords("paying customers", metrics);
  assert.equal(ranked[0]?.metric.id, "payingCustomers");
  // "active people" fits daily, weekly and monthly equally: no clear winner.
  const tie = matchByWords("active people", metrics);
  assert.equal(tie[0]?.score, tie[1]?.score);
});
