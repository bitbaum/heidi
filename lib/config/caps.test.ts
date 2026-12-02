import { test } from "node:test";
import assert from "node:assert/strict";
import { CAP_DEFAULTS, PASS_BLOCK_MS, caps, passBlock } from "./caps.ts";

test("every cap has the default the owner asked for when nothing is set", () => {
  assert.deepEqual(caps({}), {
    freeDaily: 100,
    passDaily: 60,
    passVoiceSeconds: 1200,
    passDictation: 200,
    freeDictationDaily: 10,
  });
  assert.equal(CAP_DEFAULTS.freeDaily, 100);
});

test("each cap is read from its own variable", () => {
  const c = caps({
    HEIDI_CAP_FREE_DAILY: "50",
    HEIDI_CAP_PASS_DAILY: "300",
    HEIDI_CAP_PASS_VOICE_SECONDS: "600",
    HEIDI_CAP_PASS_DICTATION: "20",
    HEIDI_CAP_FREE_DICTATION_DAILY: "3",
  });
  assert.deepEqual(c, { freeDaily: 50, passDaily: 300, passVoiceSeconds: 600, passDictation: 20, freeDictationDaily: 3 });
});

test("the old name is an alias for the free count, and the pass follows it by the old factor unless it is set", () => {
  assert.equal(caps({ HEIDI_FREE_TURNS_PER_DAY: "40" }).freeDaily, 40);
  assert.equal(caps({ HEIDI_FREE_TURNS_PER_DAY: "40" }).passDaily, 120);
  // The new name wins over the old one, and an explicit pass number over the factor.
  assert.equal(caps({ HEIDI_FREE_TURNS_PER_DAY: "40", HEIDI_CAP_FREE_DAILY: "70" }).freeDaily, 70);
  assert.equal(caps({ HEIDI_FREE_TURNS_PER_DAY: "40", HEIDI_CAP_PASS_DAILY: "90" }).passDaily, 90);
  assert.equal(caps({ HEIDI_FREE_TURNS_PER_DAY: "0" }).freeDaily, 0);
});

test("a typo never removes a ceiling", () => {
  for (const bad of ["-1", "lots", "1e3", "12.5", " "]) {
    assert.deepEqual(caps({ HEIDI_CAP_PASS_VOICE_SECONDS: bad, HEIDI_CAP_PASS_DICTATION: bad, HEIDI_CAP_FREE_DAILY: bad }), {
      ...caps({}),
    });
  }
});

test("a pass's blocks are 30 days counted back from its end, and an extension by whole blocks keeps the block", () => {
  const now = new Date("2026-12-01T00:00:00Z");
  const end30 = new Date(now.getTime() + PASS_BLOCK_MS);
  assert.equal(passBlock(end30, now), end30.toISOString());
  // Ten days into it: the same block.
  const later = new Date(now.getTime() + 10 * 86_400_000);
  assert.equal(passBlock(end30, later), end30.toISOString());
  // Paid again before it ran out: 60 days left, but this block ends where it did.
  const end60 = new Date(end30.getTime() + PASS_BLOCK_MS);
  assert.equal(passBlock(end60, later), end30.toISOString());
  // A year: the first block of twelve ends 30 days before... the block holding `now`.
  const year = new Date(now.getTime() + 365 * 86_400_000);
  const first = passBlock(year, now) as string;
  assert.ok(new Date(first).getTime() - now.getTime() <= PASS_BLOCK_MS);
  assert.ok(new Date(first).getTime() > now.getTime());
  assert.equal(passBlock(year, new Date(new Date(first).getTime() + 1000)), new Date(new Date(first).getTime() + PASS_BLOCK_MS).toISOString());
  // Run out: no block.
  assert.equal(passBlock(end30, new Date(end30.getTime() + 1)), null);
});
