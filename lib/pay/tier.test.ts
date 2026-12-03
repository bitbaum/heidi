import { test } from "node:test";
import assert from "node:assert/strict";
import { isTier, tierOfEntitlement, tierOfPlan, TIERS } from "./tier.ts";
import { caps } from "../config/caps.ts";
import { maxBenefits, NATIVE_RECORDINGS_EXIST } from "./plan-cards.ts";

/**
 * One answer to «what does this person have»: free, Plus or Max, read from
 * the plan id on their entitlement row. Every allowance, the model route and
 * the Rückblick's rhythm read it.
 */

const later = new Date(Date.now() + 30 * 86_400_000).toISOString();
const earlier = new Date(Date.now() - 86_400_000).toISOString();
const row = (planId: string, expiresAt = later) => ({ actorId: "a", planId, expiresAt });

test("a subscription's plan says its tier; the one-time pass and a code count as Plus", () => {
  assert.equal(tierOfPlan("max-month"), "max");
  assert.equal(tierOfPlan("max-year"), "max");
  assert.equal(tierOfPlan("plus-month"), "plus");
  assert.equal(tierOfPlan("plus-year"), "plus");
  // The one-time Heidi Pass, in Bitcoin or francs, and a pass code.
  for (const old of ["pass-30", "pass-365", "code", "anything-else"]) assert.equal(tierOfPlan(old), "plus", old);
});

test("nothing held, or something that ran out, is free", () => {
  assert.equal(tierOfEntitlement(null), "free");
  assert.equal(tierOfEntitlement(undefined), "free");
  assert.equal(tierOfEntitlement(row("max-year", earlier)), "free");
  assert.equal(tierOfEntitlement(row("max-year")), "max");
  assert.equal(tierOfEntitlement(row("pass-30")), "plus");
});

test("the three tiers and nothing else", () => {
  assert.deepEqual([...TIERS], ["free", "plus", "max"]);
  for (const t of TIERS) assert.equal(isTier(t), true);
  for (const bad of ["pro", "", null, 1, "Max"]) assert.equal(isTier(bad), false);
});

test("Max's card promises only what is there: the model and the recordings are «soon» until they exist", () => {
  const c = caps({});
  const benefits = maxBenefits(c, { model: false, recordings: NATIVE_RECORDINGS_EXIST });
  assert.deepEqual(
    benefits.map((b) => b.id),
    ["questions", "more", "model", "weekly", "recordings", "plusAll"],
  );
  assert.deepEqual(benefits.find((b) => b.id === "questions"), { id: "questions", n: c.maxDaily });
  assert.equal(benefits.find((b) => b.id === "model")?.soon, true);
  // No recording by a native speaker exists yet: the card must say «soon».
  assert.equal(NATIVE_RECORDINGS_EXIST, false);
  assert.equal(benefits.find((b) => b.id === "recordings")?.soon, true);
  assert.equal(maxBenefits(c, { model: true, recordings: true }).find((b) => b.id === "model")?.soon, false);
});
