import { test } from "node:test";
import assert from "node:assert/strict";
import { PACK_ITEMS } from "./published.ts";
import { selfVerdict, typedVerdict } from "./compare.ts";
import { withMissed } from "./sitting-run.ts";
import { courseJudges, difficultyOf, featuresOf, tierOf } from "../mastery/difficulty.ts";
import { DISPLAY } from "../../variety/display.ts";
import type { PracticeItem, TranslateItem } from "./types.ts";

/**
 * QA on 9f8de40: on a Hard «Write it in Zurich German» item, a wrong line
 * was set beside the course's with «Compare the marked words and decide for
 * yourself whether it counts» and I had it / Not yet. G: "the difficult ones
 * should actually be difficult." On Hard the course judges now.
 */
const S = DISPLAY.spelling;
const translate = PACK_ITEMS.filter((i): i is TranslateItem => i.kind === "translate");
const QA = translate.find((i) => i.id === "translate:word:gmeind")!;

test("QA's item is Hard when typed, and on Hard the course judges, not the learner", () => {
  assert.equal(QA.answer, "Ich mues mich bi de Gmeind aamälde.");
  assert.equal(difficultyOf(QA, "type"), "hard");
  assert.equal(courseJudges(QA, "type"), true);
  // Built from tiles it is not Hard, and there is nothing to judge by hand anyway.
  assert.equal(courseJudges(QA, "tap"), false);
});

test("exact passes; the variety's listed spelling variants pass; case and punctuation do not matter", () => {
  assert.equal(typedVerdict("Ich mues mich bi de Gmeind aamälde.", QA.answer, S), "right");
  assert.equal(typedVerdict("ich mues mich bi de gmeind aamälde", QA.answer, S), "right");
  // «ä»/«e» is one of the pack's respellings; «aa»/«a» a doubled letter.
  assert.equal(typedVerdict("Ich mues mich bi de Gmeind amelde", QA.answer, S), "right");
});

test("a near miss on a Hard item is a miss: another form, a missing word, an extra word, another order", () => {
  for (const typed of [
    "Ich muesch mich bi de Gmeind aamälde.", // du-form for ich: one word, one form off
    "Ich mues mich bi Gmeind aamälde.", // the article dropped
    "Ich mues mich hüt bi de Gmeind aamälde.", // a word too many
    "Ich mues mich aamälde bi de Gmeind.", // German order
    "Säckle", // what QA typed
    "",
  ]) {
    assert.equal(typedVerdict(typed, QA.answer, S), "wrong", `«${typed}» passed`);
  }
  // The learner's own verdict would have offered the first one to them to wave through.
  assert.equal(selfVerdict("Ich muesch mich bi de Gmeind aamälde.", QA.answer, S), "differs");
  // And an extra word passed even the «only spelled differently» line, which is why Hard does not reuse it.
  assert.equal(selfVerdict("Ich mues mich hüt bi de Gmeind aamälde.", QA.answer, S), "spelling");
});

test("the miss requeues: it comes back later in the sitting, once", () => {
  const others = PACK_ITEMS.filter((i) => i.id !== QA.id).slice(0, 6);
  const queue: PracticeItem[] = [others[0]!, QA, ...others.slice(1)];
  const verdict = typedVerdict("Ich muesch mich bi de Gmeind aamälde.", QA.answer, S);
  assert.equal(verdict, "wrong");
  // What `use-sitting.ts` does with a «wrong»: `withMissed` at the current position.
  const after = withMissed(queue, 1, [others[0]!.id]);
  const positions = after.map((item, i) => (item.id === QA.id ? i : -1)).filter((i) => i >= 0);
  assert.equal(positions.length, 2, "asked now and once more");
  assert.ok(positions[1]! > 1, "the second time is later in the sitting");
  // Missed again on its second attempt: it does not come back a third time.
  const again = withMissed(after, positions[1]!, [others[0]!.id, QA.id]);
  assert.equal(again.filter((item) => item.id === QA.id).length, 2);
});

test("every typed translate item the course publishes is judged by the course: they are all Hard", () => {
  assert.ok(translate.length > 1000);
  for (const item of translate) assert.ok(courseJudges(item, "type"), `${item.id} would still be self-graded on Hard`);
});

test("below Hard the learner still decides: a one-word typed line is Medium", () => {
  const one: TranslateItem = { ...QA, id: "translate:test:one", answer: "Gmeind" };
  assert.equal(tierOf(featuresOf(one, "type")), "medium");
  assert.equal(courseJudges(one, "type"), false);
});
