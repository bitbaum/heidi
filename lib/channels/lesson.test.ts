import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { BLANK, missed, reduce, resume, tally, toRecord, transcriptVisible, type LessonEvent, type LessonShape, type LessonState } from "./lesson.ts";

const FULL: LessonShape = { scope: "full", detail: 3 };
const GIST: LessonShape = { scope: "gist", detail: 0 };
const run = (shape: LessonShape, events: LessonEvent[], from: LessonState = BLANK) => events.reduce((s, e) => reduce(s, e, shape), from);
const answer = (index: number, option: number): LessonEvent => ({ type: "answer", index, option });

describe("the order of a lesson", () => {
  test("the gist question is on screen before anything is answered", () => {
    const s = run(FULL, [{ type: "start" }]);
    assert.equal(s.stage, "gist");
    assert.deepEqual(s.chosen, []);
  });

  test("answering it does not open the detail questions: the second listen is a step of its own", () => {
    const s = run(FULL, [{ type: "start" }, answer(0, 1)]);
    assert.equal(s.stage, "gist");
    assert.equal(run(FULL, [{ type: "second-listen" }], s).stage, "detail");
  });

  test("the second listen cannot be reached before the gist is answered", () => {
    assert.equal(run(FULL, [{ type: "start" }, { type: "second-listen" }]).stage, "gist");
  });

  test("a detail question cannot be answered during the first listen, nor the gist during the second", () => {
    const first = run(FULL, [{ type: "start" }, answer(1, 0)]);
    assert.deepEqual(first.chosen, []);
    const second = run(FULL, [{ type: "start" }, answer(0, 2), { type: "second-listen" }, answer(0, 1)]);
    assert.equal(second.chosen[0], 2, "an answer is given once");
  });

  test("the last answer ends it", () => {
    const s = run(FULL, [{ type: "start" }, answer(0, 0), { type: "second-listen" }, answer(1, 0), answer(3, 2), answer(2, 1)]);
    assert.equal(s.stage, "done");
    assert.deepEqual(s.chosen, [0, 0, 1, 2]);
  });

  test("an answer to a question the set does not have is ignored", () => {
    const s = run(FULL, [{ type: "start" }, answer(0, 0), { type: "second-listen" }, answer(4, 0), answer(1, -1)]);
    assert.deepEqual(s.chosen, [0, null, null, null]);
  });

  test("under the gist scope the one answer ends it and there is no second listen", () => {
    const s = run(GIST, [{ type: "start" }, answer(0, 1)]);
    assert.equal(s.stage, "done");
    assert.equal(run(GIST, [{ type: "start" }, { type: "second-listen" }]).stage, "gist");
  });

  test("again starts over", () => {
    const s = run(GIST, [{ type: "start" }, answer(0, 1), { type: "replay" }, { type: "again" }]);
    assert.deepEqual(s, { stage: "gist", chosen: [], replays: 0, transcriptOpen: false });
  });
});

describe("the transcript comes after the attempt", () => {
  test("hidden while questions are open, shown at the end", () => {
    assert.equal(transcriptVisible(run(FULL, [{ type: "start" }])), false);
    assert.equal(transcriptVisible(run(FULL, [{ type: "start" }, answer(0, 0), { type: "second-listen" }])), false);
    assert.equal(transcriptVisible(run(GIST, [{ type: "start" }, answer(0, 0)])), true);
  });

  test("and can be opened at any stage by asking, before the lesson starts too", () => {
    assert.equal(transcriptVisible(run(FULL, [{ type: "show-transcript" }])), true);
    const mid = run(FULL, [{ type: "start" }, { type: "show-transcript" }]);
    assert.equal(transcriptVisible(mid), true);
    assert.equal(mid.stage, "gist", "asking for the text changes nothing else");
    assert.equal(transcriptVisible(run(FULL, [{ type: "hide-transcript" }], mid)), false);
  });
});

describe("replays are counted, not judged", () => {
  test("each replay counts once the lesson has begun", () => {
    assert.equal(run(FULL, [{ type: "replay" }]).replays, 0);
    assert.equal(run(FULL, [{ type: "start" }, { type: "replay" }, { type: "replay" }]).replays, 2);
  });
});

describe("what the browser kept", () => {
  test("round-trips through the record at every stage", () => {
    const steps: LessonEvent[] = [{ type: "start" }, answer(0, 1), { type: "replay" }, { type: "second-listen" }, answer(1, 0), answer(2, 0), answer(3, 0)];
    let s = BLANK;
    for (const step of steps) {
      s = reduce(s, step, FULL);
      const back = resume(toRecord(s), FULL);
      assert.deepEqual(back.chosen, s.chosen);
      assert.equal(back.replays, s.replays);
      // "second-listen" with no detail answer yet is the one thing not kept: the learner is asked again.
      if (step.type !== "second-listen") assert.equal(back.stage, s.stage);
    }
  });

  test("a record from before `started` and `replays` existed still resumes", () => {
    assert.equal(resume({ chosen: [1, null, null, null], done: false }, FULL).stage, "gist");
    assert.equal(resume({ chosen: [1, 0, null, null], done: false }, FULL).stage, "detail");
    assert.equal(resume({ chosen: [1, 0, 0, 0], done: true }, FULL).stage, "done");
    assert.equal(resume({ chosen: [], done: false }, FULL).stage, "before");
    assert.equal(resume(null, FULL).stage, "before");
  });

  test("answers to a longer set than this one are not a record", () => {
    assert.deepEqual(resume({ chosen: [1, 0, 2, 0], done: true }, GIST), BLANK);
  });
});

describe("the summary", () => {
  const questions = [
    { answer: 0, evidence: [] },
    { answer: 1, evidence: [4, 2] },
    { answer: 2, evidence: [7] },
    { answer: 0, evidence: [2] },
  ];
  const s: LessonState = { stage: "done", chosen: [0, 0, 2, 1], replays: 0, transcriptOpen: false };

  test("is a count with a denominator", () => {
    assert.deepEqual(tally(s, questions.map((q) => q.answer)), { right: 2, total: 4 });
  });

  test("and the lines to hear again, each once, in order", () => {
    assert.deepEqual(missed(s, questions), [2, 4]);
    assert.deepEqual(missed(BLANK, questions), []);
  });
});
