import { test } from "node:test";
import assert from "node:assert/strict";
import { carriedOver, worthCarrying } from "./carry.ts";
import type { ProfileRecord } from "./profile.ts";

const NOW = new Date("2026-12-16T23:00:00Z");
const zurich: ProfileRecord = {
  reasons: ["work", "moving"],
  interests: ["sport"],
  role: { kind: "office" },
  goal: { kind: "exam", date: "2027-03-10", label: "fide" },
  name: "Raj",
  hears: "some",
  dialect: "zueriduetsch",
  lessonsPassed: { handover: "2026-12-16T10:00:00Z" },
  setup: { state: "done", at: "2026-12-16T22:00:00Z" },
  at: "2026-12-16T22:00:00Z",
};

test("the person comes along: reasons, interests, work, goal, name", () => {
  const next = carriedOver(zurich, null, NOW);
  assert.deepEqual(next.reasons, ["work", "moving"]);
  assert.deepEqual(next.goal, zurich.goal);
  assert.deepEqual(next.role, { kind: "office" });
  assert.equal(next.name, "Raj");
  assert.equal(next.setup?.state, "done");
  assert.equal(next.at, NOW.toISOString());
});

test("the course stays behind: how much they follow, the dialect, the lessons passed", () => {
  const into: ProfileRecord = { hears: "little", at: "2026-12-16T21:00:00Z" };
  const next = carriedOver(zurich, into, NOW);
  assert.equal(next.hears, "little");
  assert.equal(next.dialect, undefined);
  assert.equal(next.lessonsPassed, undefined);
});

test("worth carrying once set up or a reason is given, not before", () => {
  assert.equal(worthCarrying(zurich), true);
  assert.equal(worthCarrying({ reasons: ["care"], at: NOW.toISOString() }), true);
  assert.equal(worthCarrying({ interests: ["sport"], at: NOW.toISOString() }), false);
  assert.equal(worthCarrying(null), false);
});
