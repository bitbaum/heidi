import { test } from "node:test";
import assert from "node:assert/strict";
import { SITUATIONS } from "../../../situations/active.ts";
import { buildItems, givesItselfAway, sameWords, tilesOf, verifyItems, weakVerify } from "./build.ts";
import { bridgeGrammar } from "../../../variety/pack.ts";
import { VARIETY } from "../../../variety/active.ts";

const builds = buildItems(SITUATIONS, "de");
const verifies = verifyItems(SITUATIONS, bridgeGrammar(VARIETY)?.nearMiss);

test("build: a sentence of 3–9 words, its own words in order, one stranger that does not belong", () => {
  assert.ok(builds.length >= 100, `${builds.length} build items`);
  for (const item of builds) {
    assert.ok(item.words.length >= 3 && item.words.length <= 9, item.id);
    assert.ok(sameWords(tilesOf(item.answer), item.words, "de"), item.id);
    for (const extra of item.extra) {
      assert.ok(!item.words.some((w) => w.toLocaleLowerCase("de") === extra.toLocaleLowerCase("de")), `${item.id}: ${extra} is in the line`);
    }
  }
});

test("build: the order is judged; case and the punctuation around a word are not", () => {
  assert.ok(sameWords(["Ja,", "am", "halbi", "drüü."], ["ja", "am", "Halbi", "drüü"], "de"));
  assert.ok(!sameWords(["am", "Ja,", "halbi", "drüü."], ["Ja,", "am", "halbi", "drüü."], "de"));
  assert.ok(!sameWords(["Ja,", "am", "halbi"], ["Ja,", "am", "halbi", "drüü."], "de"));
});

test("verify: about half true, and every false meaning is another line of the same scene", () => {
  assert.ok(verifies.length >= 200);
  // Since 2026-12-14 a TRUE claim is only asked when it carries a near-miss
  // line to correct against (`near`, the fix-it step); one without is built
  // but never reaches a learner (`askedAlone`). The share that matters is
  // over what can be asked: falses, and trues that carry `near`.
  const askable = verifies.filter((v) => !v.correct || v.near);
  const share = askable.filter((v) => v.correct).length / askable.length;
  assert.ok(share > 0.35 && share < 0.65, `share true ${share}`);
  for (const v of verifies) {
    if (v.correct) assert.equal(v.meaning, v.truth, v.id);
    else assert.notEqual(v.meaning.trim(), v.truth.trim(), v.id);
  }
});

test("ids are unique, so the model and the schedule see one question each", () => {
  const ids = [...builds, ...verifies].map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("verify: a wrong meaning is the same shape as the right one wherever the scene has such a line", () => {
  // A question offered as the meaning of a statement is rejected on its
  // question mark: the tap says nothing about whether the line was followed.
  assert.equal(givesItselfAway("Wir warten schon zehn Minuten.", "Möchten Sie sich hinsetzen?"), true);
  assert.equal(givesItselfAway("Guten Appetit zusammen.", "Könnten Sie die Tür bitte nicht so laut zumachen, wenn es geht?"), true, "more than twice as long");
  assert.equal(givesItselfAway("Wir warten schon zehn Minuten.", "Der Arzt kommt um zehn."), false);
  assert.equal(givesItselfAway("Tut das weh?", "Haben Sie Hunger?"), false);
  assert.equal(weakVerify({ correct: true, truth: "Tut das weh?", meaning: "Tut das weh?" }), false, "a true one gives nothing away");

  const weak = verifies.filter(weakVerify);
  // What is left is where a scene has no second line of that shape to offer.
  for (const item of weak) {
    const scene = SITUATIONS.flatMap((p) => p.situations).find((s) => item.source.kind === "situation" && s.id === item.source.scene)!;
    const alike = scene.phrases.filter((p) => p.direction === "hear" && p.bridge !== item.truth && !givesItselfAway(item.truth, p.bridge));
    assert.deepEqual(alike, [], `${item.id} could have offered «${alike[0]?.bridge}»`);
  }
  assert.ok(weak.length <= 3, `${weak.length} questions still give themselves away: ${weak.map((v) => v.id).join(", ")}`);
});
