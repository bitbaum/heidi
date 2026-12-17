import { test } from "node:test";
import assert from "node:assert/strict";
import { grammarSkipped, hasSpokenChoice, mayRewrite, spokenVarieties } from "./varieties.ts";
import { VARIETY } from "../../variety/active.ts";
import type { VarietyPack } from "../../variety/pack.ts";

/**
 * A pack is a large object and these tests are about four fields of it, so
 * they start from the real one and override. Building a fake pack here would
 * test a fake pack.
 */
function packWith(over: Partial<VarietyPack>): VarietyPack {
  return { ...VARIETY, ...over } as VarietyPack;
}

test("the target variety is always offered, and always first", () => {
  const [first] = spokenVarieties(VARIETY);
  assert.equal(first!.id, "target");
  assert.equal(first!.name, VARIETY.endonym, "called what its speakers call it");
});

/**
 * THE POINT OF THE WHOLE CHANGE.
 *
 * `packs/gsw-zh.ts` has declared a faithful bridge recogniser since the file
 * was written. Nothing asked it, so the practice screen offered one path to
 * everybody. This asserts the pack's own declaration reaches the surface.
 */
test("a faithful bridge recogniser becomes a second practice variety", () => {
  const got = spokenVarieties(VARIETY);
  assert.equal(got.length, 2, "Zurich German has a sibling whose recogniser returns what was said");

  const bridge = got[1]!;
  assert.equal(bridge.id, "bridge");
  assert.equal(bridge.transcribable, true, "so the learner need not type it out");
  assert.equal(bridge.evidence, "words", "and its transcript is their own words");
  assert.equal(bridge.recognitionLang, "de", "asked for as `de`, not `de-CH`");
  assert.ok(hasSpokenChoice(VARIETY), "which makes it a choice worth rendering");
});

test("the dialect is NOT transcribable, and that is the §7 rule rather than a gap", () => {
  const target = spokenVarieties(VARIETY)[0]!;
  assert.equal(target.transcribable, false);
  assert.equal(target.evidence, "meaning-only", "the recogniser answers in the bridge");
  assert.equal(target.grammarCode, null, "and no checker covers the variety");
});

test("a pack whose target recogniser becomes faithful needs no code change", () => {
  // The edit `lib/research/language-tech.ts` describes: a Swiss vendor's
  // dialect-preserving recognition is tested and the pack is updated. One
  // object, and the dialect gains everything the bridge has.
  const improved = packWith({
    capabilities: {
      ...VARIETY.capabilities,
      recognition: { available: true, returnsSpokenVariety: true, wer: 9 },
    },
  });
  const target = spokenVarieties(improved)[0]!;
  assert.equal(target.transcribable, true);
  assert.equal(target.evidence, "words");
});

test("an unmeasured recogniser is not an accurate one", () => {
  const unknown = packWith({
    capabilities: {
      ...VARIETY.capabilities,
      recognition: { available: true, returnsSpokenVariety: true },
    },
  });
  const target = spokenVarieties(unknown)[0]!;
  // Faithful, so it may be SHOWN — but `evidenceFrom` will not let its forms
  // be judged, because nobody published a rate. Absent is not zero.
  assert.equal(target.transcribable, true);
  assert.equal(target.evidence, "meaning-only");
});

test("a pack with no faithful recogniser anywhere offers no choice at all", () => {
  const alone = packWith({
    capabilities: {
      ...VARIETY.capabilities,
      recognition: { available: false, returnsSpokenVariety: false },
      bridgeRecognition: undefined,
    },
  });
  const got = spokenVarieties(alone);
  assert.equal(got.length, 1, "one entry is a label, not a choice");
  assert.equal(hasSpokenChoice(alone), false, "so the switch is not rendered");
  assert.equal(got[0]!.evidence, "none");
});

test("a bridge that merely exists is not offered — it must return what was said", () => {
  const translating = packWith({
    capabilities: {
      ...VARIETY.capabilities,
      bridgeRecognition: { available: true, returnsSpokenVariety: false, wer: 4 },
    },
  });
  assert.equal(spokenVarieties(translating).length, 1);
});

test("«Check it» may rewrite only the taught variety, and a machine's words only where their forms may be judged", () => {
  const recognition = (wer?: number) => ({ available: true, returnsSpokenVariety: true, ...(wer === undefined ? {} : { wer }) });
  assert.equal(mayRewrite({ id: "bridge", transcribable: true, recognition: recognition(6.4) }), false, "the bridge is judged by the grammar checker, not rewritten into the dialect");
  assert.equal(mayRewrite({ id: "target", transcribable: false, recognition: { available: true, returnsSpokenVariety: false, wer: 25.6 } }), true, "the learner typed it: their own sentence");
  assert.equal(mayRewrite({ id: "target", transcribable: true, recognition: recognition() }), false, "a machine's words, error rate unknown");
  assert.equal(mayRewrite({ id: "target", transcribable: true, recognition: recognition(40) }), false, "a machine's words, too many of them its own");
  assert.equal(mayRewrite({ id: "target", transcribable: true, recognition: recognition(8.3) }), true);
});

test("why grammar was skipped: the language, the machine's doubt, or the checker, each its own answer", () => {
  const judged = { grammarCode: "fr", recognition: { available: true, returnsSpokenVariety: true, wer: 8.3 } };
  assert.equal(grammarSkipped(judged, { unsure: false, checked: true }), null);
  assert.equal(grammarSkipped(judged, { unsure: true, checked: false }), "unsure");
  assert.equal(grammarSkipped(judged, { unsure: false, checked: false }), "down");
  assert.equal(grammarSkipped({ ...judged, grammarCode: null }, { unsure: false, checked: false }), "language", "no checker covers it");
  assert.equal(grammarSkipped({ ...judged, recognition: { available: true, returnsSpokenVariety: true } }, { unsure: false, checked: false }), "language", "nobody measured the recogniser");
});
