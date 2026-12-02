import { test } from "node:test";
import assert from "node:assert/strict";
import { decodeDevices, planMerge, statusAfter, SYNC_IDLE, type DeviceRecord, type LocalChoices } from "./merge.ts";

const NOTHING: LocalChoices = { savedChangedAt: null, focus: null, bridge: null, difficulty: null, profile: null };

const word = (target: string) => ({ target, bridge: "x", savedAt: "2026-11-01T10:00:00.000Z" });
const list = (...targets: string[]) => ({ version: 1, words: targets.map(word) });

const device = (name: string, values: DeviceRecord["values"], at = "2026-11-10T10:00:00.000Z"): DeviceRecord => ({
  device: name,
  values,
  updatedAt: Object.fromEntries(Object.keys(values).map((k) => [k, at])),
});

test("no other devices changes nothing here", () => {
  const plan = planMerge([], NOTHING);
  assert.deepEqual(plan, { others: { model: [], history: [], memory: [], streak: [], stats: [] }, saved: null, focus: null, bridge: null, difficulty: null, profile: null });
});

test("counts from other devices are kept apart, never written into this device's record", () => {
  const plan = planMerge([device("phone", { history: ["a", "b"] }), device("tablet", { history: ["c"] })], NOTHING);
  assert.deepEqual(plan.others?.history, [["a", "b"], ["c"]]);
});

test("a saved list that changed elsewhere after this one is adopted whole", () => {
  const plan = planMerge([device("phone", { saved: list("Velo") }, "2026-11-12T00:00:00.000Z")], { ...NOTHING, savedChangedAt: "2026-11-11T00:00:00.000Z" });
  assert.deepEqual(plan.saved?.words.map((w) => w.target), ["Velo"]);
});

test("a saved list older than this device's is left alone, so a word removed here stays removed", () => {
  const plan = planMerge([device("phone", { saved: list("Velo", "Znüni") }, "2026-11-10T00:00:00.000Z")], { ...NOTHING, savedChangedAt: "2026-11-11T00:00:00.000Z" });
  assert.equal(plan.saved, null);
});

test("of two other devices the newest saved list wins", () => {
  const plan = planMerge(
    [device("phone", { saved: list("alt") }, "2026-11-10T00:00:00.000Z"), device("tablet", { saved: list("neu") }, "2026-11-12T00:00:00.000Z")],
    NOTHING,
  );
  assert.deepEqual(plan.saved?.words.map((w) => w.target), ["neu"]);
});

test("a saved list that does not decode is not adopted", () => {
  assert.equal(planMerge([device("phone", { saved: { words: "no" } })], NOTHING).saved, null);
});

test("a choice is adopted only where nothing is chosen here", () => {
  const phone = device("phone", { bridge: "some", difficulty: "harder", focus: { scenes: ["tram"], at: "2026-11-09T00:00:00.000Z" } });
  const fresh = planMerge([phone], NOTHING);
  assert.equal(fresh.bridge, "some");
  assert.equal(fresh.difficulty, "harder");
  assert.deepEqual(fresh.focus?.scenes, ["tram"]);

  const chosen = planMerge([phone], { ...NOTHING, bridge: "good", difficulty: "fit", focus: { scenes: ["shopping"], at: "2026-11-01T00:00:00.000Z" } });
  assert.equal(chosen.bridge, null);
  assert.equal(chosen.difficulty, null);
  assert.equal(chosen.focus, null);
});

test("the newest choice wins, and a device that chose nothing does not hide one that did", () => {
  const plan = planMerge(
    [
      device("old", { bridge: "none" }, "2026-11-01T00:00:00.000Z"),
      device("new", { bridge: "good" }, "2026-11-05T00:00:00.000Z"),
      device("empty", { bridge: null, difficulty: null }, "2026-11-09T00:00:00.000Z"),
    ],
    NOTHING,
  );
  assert.equal(plan.bridge, "good");
  assert.equal(plan.difficulty, null);
});

test("a value that is not a choice is ignored", () => {
  assert.equal(planMerge([device("phone", { bridge: "fluent", difficulty: 7 })], NOTHING).bridge, null);
});

test("the newer profile is kept, in either direction", () => {
  const theirs = { reason: "work", at: "2026-11-10T00:00:00.000Z" };
  const older = { at: "2026-11-01T00:00:00.000Z" };
  const newer = { at: "2026-11-20T00:00:00.000Z" };
  assert.equal(planMerge([device("phone", { profile: theirs })], { ...NOTHING, profile: older }).profile?.at, theirs.at);
  assert.equal(planMerge([device("phone", { profile: theirs })], { ...NOTHING, profile: newer }).profile, null);
  assert.equal(planMerge([device("phone", { profile: theirs })], NOTHING).profile?.at, theirs.at);
});

test("the server's answer is decoded, not trusted", () => {
  assert.equal(decodeDevices(null), null);
  assert.equal(decodeDevices({ devices: "x" }), null);
  assert.deepEqual(decodeDevices({ devices: [null, { device: 3 }, { device: "a", values: {}, updatedAt: { saved: 1, focus: "t" } }] }), [
    { device: "a", values: {}, updatedAt: { focus: "t" } },
  ]);
});

test("status: an answer is ok, a refusal is signed-out, anything else failed and remembers the last good time", () => {
  const now = "2026-11-25T12:00:00.000Z";
  assert.deepEqual(statusAfter(SYNC_IDLE, 200, now), { state: "ok", at: now });
  assert.deepEqual(statusAfter(SYNC_IDLE, 401, now), { state: "signed-out" });
  assert.deepEqual(statusAfter(SYNC_IDLE, 403, now), { state: "signed-out" });
  assert.deepEqual(statusAfter(SYNC_IDLE, null, now), { state: "failed", at: null });
  assert.deepEqual(statusAfter({ state: "ok", at: "earlier" }, 500, now), { state: "failed", at: "earlier" });
  assert.deepEqual(statusAfter({ state: "failed", at: "earlier" }, null, now), { state: "failed", at: "earlier" });
});
