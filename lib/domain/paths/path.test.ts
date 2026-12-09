import { test } from "node:test";
import assert from "node:assert/strict";
import { recommendPath } from "./path.ts";
import { ZURICH_PATHS } from "./gsw-zh.ts";
import { decodeProfile } from "../profile/profile.ts";

test("the learner's goals suggest a path within the selected course", () => {
  assert.equal(recommendPath(ZURICH_PATHS, "gsw-zh", ["work"])?.id, "work");
  assert.equal(recommendPath(ZURICH_PATHS, "gsw-zh", ["everyday"])?.id, "conversation");
  assert.equal(recommendPath(ZURICH_PATHS, "uk", ["work"]), undefined);
});

test("path choice and feedback survive profile storage", () => {
  const record = { at: "2026-12-09T12:00:00Z", guidedPath: "work", guidedFeedback: "test" };
  assert.deepEqual(decodeProfile(JSON.stringify(record)), record);
});
