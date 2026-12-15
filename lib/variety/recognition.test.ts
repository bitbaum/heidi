import { test } from "node:test";
import assert from "node:assert/strict";
import { BERNESE_RECOGNITION, RECOGNITION_LESSONS, admissible, problemsOf, type RecognitionLesson } from "./recognition.ts";
import { ZURICH_GERMAN } from "./packs/gsw-zh.ts";
import { COURSES } from "../course/registry.ts";

/**
 * A08: the recognition-lesson contract. The fixture is PLACEHOLDER text
 * («HEARD», «TAUGHT»), deliberately not Bernese: the test is about the
 * contract, and no line of the dialect is written in this repository.
 */
const AREA = "baerndueuetsch";
const review = (reviewer: string, verdict: "accepted" | "rejected" = "accepted", speaks = AREA) => ({ reviewer, speaks, at: "2026-12-15", verdict });
const complete: RecognitionLesson = {
  id: "fixture",
  area: AREA,
  forCourse: "gsw-zh",
  clips: [{ id: "c1", source: "archive:fixture-1", licence: "CC BY 4.0", transcript: "… HEARD …", audio: "/audio/fixture.mp3" }],
  differences: [{ heard: "HEARD", taught: "TAUGHT", kind: "word", clip: "c1" }],
  reviews: [review("r1"), review("r2")],
};

test("every shipped recognition lesson is admissible; Bernese ships empty", () => {
  assert.deepEqual(BERNESE_RECOGNITION, []);
  for (const lesson of RECOGNITION_LESSONS) assert.deepEqual(problemsOf(lesson), [], lesson.id);
});

test("every shipped lesson names an atlas area and a course this build has", () => {
  const areas = new Set((ZURICH_GERMAN.family?.areas ?? []).map((a) => a.id));
  assert.ok(areas.has(AREA), "the fixture's area left the atlas grid");
  for (const lesson of RECOGNITION_LESSONS) {
    assert.ok(areas.has(lesson.area), lesson.id);
    assert.ok(COURSES.some((c) => c.id === lesson.forCourse), lesson.id);
  }
});

test("a lesson with sourced audio, labelled differences and two speakers' acceptance is admitted", () => {
  assert.equal(admissible(complete), true);
});

test("the contract refuses unreviewed or unsourced material", () => {
  const refused: [string, RecognitionLesson][] = [
    ["no review", { ...complete, reviews: [] }],
    ["one review", { ...complete, reviews: [review("r1")] }],
    ["the same reviewer twice", { ...complete, reviews: [review("r1"), review("r1")] }],
    ["a reviewer of another dialect", { ...complete, reviews: [review("r1"), review("r2", "accepted", "zueriduetsch")] }],
    ["a rejection", { ...complete, reviews: [review("r1"), review("r2", "rejected")] }],
    ["synthesised audio", { ...complete, clips: [{ ...complete.clips[0]!, source: "TTS voice" }] }],
    ["no source", { ...complete, clips: [{ ...complete.clips[0]!, source: " " }] }],
    ["no licence", { ...complete, clips: [{ ...complete.clips[0]!, licence: "" }] }],
    ["no clip", { ...complete, clips: [], differences: [] }],
    ["an unlabelled difference", { ...complete, differences: [{ ...complete.differences[0]!, taught: "" }] }],
    ["a difference not in its clip", { ...complete, differences: [{ ...complete.differences[0]!, heard: "ELSEWHERE" }] }],
    ["no difference", { ...complete, differences: [] }],
  ];
  for (const [why, lesson] of refused) assert.equal(admissible(lesson), false, why);
});
