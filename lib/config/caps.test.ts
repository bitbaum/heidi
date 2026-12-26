import { test } from "node:test";
import assert from "node:assert/strict";
import { CAP_DEFAULTS, PASS_BLOCK_MS, caps, capsFor, passBlock } from "./caps.ts";

test("every cap has the default the owner asked for when nothing is set", () => {
  assert.deepEqual(caps({}), {
    freeDaily: 100,
    passDaily: 300,
    passVoiceSeconds: 1200,
    // Three times Free's 10 a day over a 30-day block.
    passDictation: 900,
    freeDictationDaily: 10,
    maxDaily: 900,
    maxVoiceSeconds: 3600,
    maxDictation: 2700,
  });
  assert.equal(CAP_DEFAULTS.freeDaily, 100);
});

test("each cap is read from its own variable", () => {
  const c = caps({
    HEIDI_CAP_FREE_DAILY: "50",
    HEIDI_CAP_PASS_DAILY: "300",
    HEIDI_CAP_PASS_VOICE_SECONDS: "600",
    HEIDI_CAP_PASS_DICTATION: "20",
    HEIDI_CAP_FREE_DICTATION_DAILY: "0",
  });
  // Max follows the pass by MAX_MULTIPLIER unless it is set itself.
  assert.deepEqual(c, { freeDaily: 50, passDaily: 300, passVoiceSeconds: 600, passDictation: 20, freeDictationDaily: 0, maxDaily: 900, maxVoiceSeconds: 1800, maxDictation: 60 });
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

test("one table per tier: free, Plus and Max each read their own caps, and Max can be set on its own", () => {
  assert.deepEqual(capsFor("free", {}), { daily: 100, voiceSeconds: 0, dictationBlock: null });
  assert.deepEqual(capsFor("plus", {}), { daily: 300, voiceSeconds: 1200, dictationBlock: 900 });
  assert.deepEqual(capsFor("max", {}), { daily: 900, voiceSeconds: 3600, dictationBlock: 2700 });
  const env = { HEIDI_CAP_MAX_DAILY: "500", HEIDI_CAP_MAX_VOICE_SECONDS: "7200", HEIDI_CAP_MAX_DICTATION: "3000" };
  assert.deepEqual(capsFor("max", env), { daily: 500, voiceSeconds: 7200, dictationBlock: 3000 });
  // Setting Max leaves Plus alone.
  assert.deepEqual(capsFor("plus", env), capsFor("plus", {}));
  // A typo in a Max number falls back to three times Plus, never to no ceiling.
  assert.equal(capsFor("max", { HEIDI_CAP_MAX_DAILY: "lots", HEIDI_CAP_PASS_DAILY: "170" }).daily, 510);
});

test("paying more never gives less: each paid allowance is at least the tier below, whatever is set", () => {
  const rank = (env: Record<string, string>) => {
    const [free, plus, max] = (["free", "plus", "max"] as const).map((t) => capsFor(t, env));
    // 0 is "no daily count": more than any number.
    const day = (n: number) => (n === 0 ? Infinity : n);
    assert.ok(day(plus!.daily) >= day(free!.daily), `Plus ${plus!.daily} a day under free ${free!.daily}`);
    assert.ok(day(max!.daily) >= day(plus!.daily), `Max ${max!.daily} a day under Plus ${plus!.daily}`);
    assert.ok(plus!.voiceSeconds >= free!.voiceSeconds && max!.voiceSeconds >= plus!.voiceSeconds);
    assert.ok((max!.dictationBlock ?? 0) >= (plus!.dictationBlock ?? 0));
  };
  rank({});
  // The case that shipped: Plus set below free.
  assert.equal(capsFor("plus", { HEIDI_CAP_PASS_DAILY: "60" }).daily, 100);
  rank({ HEIDI_CAP_PASS_DAILY: "60" });
  // Plus is sold with more dictation than Free gives in the same 30 days, not the same number (2026-12-26).
  assert.ok((capsFor("plus", {}).dictationBlock ?? 0) > caps({}).freeDictationDaily * 30);
  // Max set below Plus, in every number.
  const low = { HEIDI_CAP_MAX_DAILY: "10", HEIDI_CAP_MAX_VOICE_SECONDS: "5", HEIDI_CAP_MAX_DICTATION: "1" };
  assert.deepEqual(capsFor("max", low), capsFor("plus", low));
  rank(low);
  // No count for free means no count for Plus or Max either.
  assert.equal(capsFor("plus", { HEIDI_CAP_FREE_DAILY: "0", HEIDI_CAP_PASS_DAILY: "500" }).daily, 0);
  assert.equal(capsFor("max", { HEIDI_CAP_FREE_DAILY: "0" }).daily, 0);
  rank({ HEIDI_CAP_FREE_DAILY: "0" });
  rank({ HEIDI_CAP_PASS_DAILY: "0" });
  // Free has no server voice at all.
  assert.equal(capsFor("free", {}).voiceSeconds, 0);
});
