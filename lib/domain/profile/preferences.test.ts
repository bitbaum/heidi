import { test } from "node:test";
import assert from "node:assert/strict";
import { sessionSize } from "../practice/mode.ts";
import { SESSION_SIZE } from "../practice/types.ts";
import { conversePrompt } from "../../variety/prompt.ts";
import { VARIETY } from "../../variety/active.ts";
import { decodeProfile } from "./profile.ts";
import { CORRECTION_STYLES, SESSION_LENGTHS } from "./preferences.ts";

test("both preferences survive the stored profile, and junk is dropped", () => {
  const record = { at: "2026-12-15T12:00:00Z", sessionLength: "short", correctionStyle: "after" };
  assert.deepEqual(decodeProfile(JSON.stringify(record)), record);
  assert.deepEqual(decodeProfile(JSON.stringify({ at: record.at, sessionLength: "endless", correctionStyle: "loud" })), { at: record.at });
});

test("the length preference visibly changes how many questions a sitting holds", () => {
  const sizes = SESSION_LENGTHS.map((length) => sessionSize("mixed", length));
  assert.equal(sessionSize("mixed"), SESSION_SIZE, "no preference: the sitting as it was");
  assert.equal(sessionSize("mixed", "standard"), SESSION_SIZE);
  assert.ok(sizes[0]! < sizes[1]! && sizes[1]! < sizes[2]!, `short < standard < long: ${sizes.join(", ")}`);
  assert.ok(sessionSize("card", "short") < sessionSize("card", "long"), "cards scale too");
});

test("the correction preference visibly changes what the conversation partner is told", () => {
  const prompts = CORRECTION_STYLES.map((style) => conversePrompt(VARIETY, "beginner", style));
  assert.equal(new Set(prompts).size, 3, "three styles, three different instructions");
  assert.equal(conversePrompt(VARIETY, "beginner"), prompts[0], "no preference: corrections at the start of the reply, as before");
  assert.match(prompts[0]!, /start your reply by saying the right way/);
  assert.doesNotMatch(prompts[1]!, /start your reply by saying the right way/);
  assert.match(prompts[1]!, /do not mention it in your reply/);
  assert.match(prompts[2]!, /Do not correct their mistakes/);
  assert.match(prompts[2]!, /"corrections": \[\]/);
});
