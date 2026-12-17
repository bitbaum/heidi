import { test } from "node:test";
import assert from "node:assert/strict";
import { courseById } from "../course/registry.ts";
import { packOf } from "../variety/active.ts";
import { spokenVarieties } from "../domain/speaking/varieties.ts";
import { recogniserName, speechChain } from "../domain/model/speech.ts";
import { EVAL_VARIETIES, MIN_REVIEWED_CLIPS } from "./asr-eval.ts";
import { MEASURED } from "./measured.ts";

/**
 * A PACK'S ERROR RATE IS THE ONE MEASURED, BY THE RECOGNISER IT LEADS WITH.
 *
 * `wer` decides whether a course's transcripts may have their forms judged
 * (`mayJudgeForm`): grammar, timings and «Check it» all hang on it. Typed by
 * hand it drifts from the measurement it cites, and "6.4" sat in a pack for
 * months with no source at all. So for every set measured on enough
 * utterances of a served course, the pack's figure must be that run's.
 */
test("every measured course's pack quotes the rate its leading recogniser was measured at", () => {
  let checked = 0;
  for (const set of EVAL_VARIETIES) {
    const subject = courseById(set.subject);
    const course = courseById(set.course);
    if (!subject || !course) continue;
    const pack = packOf(course);
    const lead = recogniserName(speechChain(pack.speech.recogniser)[0]!);
    const run = MEASURED.runs.find((r) => r.variety === set.id && r.recogniser === lead && r.clips >= MIN_REVIEWED_CLIPS);
    if (!run) continue;
    const spoken = spokenVarieties(pack).find((v) => v.id === set.spoken);
    assert.equal(spoken?.recognition?.wer, run.wer, `${set.id}: the pack says ${spoken?.recognition?.wer}, ${lead} measured ${run.wer} on ${run.measuredAt}`);
    // And the course the set is about, where it is another pack (Swiss Standard German is the Zurich bridge).
    const own = spokenVarieties(packOf(subject)).find((v) => v.id === "target");
    if (subject !== course) assert.equal(own?.recognition?.wer, run.wer, `${set.subject}: its own pack disagrees with set ${set.id}`);
    assert.ok(run.source, `${set.id}: a figure in a pack must carry its method (source)`);
    checked++;
  }
  assert.ok(checked > 0, "no measured course: the test checks nothing");
});

test("a course that leads with the full recogniser was measured to need it", () => {
  for (const set of EVAL_VARIETIES) {
    const course = courseById(set.course);
    if (!course || packOf(course).speech.recogniser !== "accurate") continue;
    const of = (n: string) => MEASURED.runs.find((r) => r.variety === set.id && r.recogniser === n)?.wer;
    const [fast, full] = speechChain().map(recogniserName);
    if (of(fast!) === undefined || of(full!) === undefined) continue;
    assert.ok(of(full!)! <= of(fast!)!, `${set.id}: the full recogniser leads but measured ${of(full!)} against ${of(fast!)}`);
  }
});
