import { test } from "node:test";
import assert from "node:assert/strict";
import { nextLesson, orderLessons, recommendPath, startingFocus } from "./path.ts";
import { ZURICH_PATHS, ZURICH_ROLE_PLAYS, zurichConversationPrompt } from "../../variety/packs/gsw-zh-guided.ts";
import { decodeProfile } from "../profile/profile.ts";

test("the learner's goals suggest a path within the selected course", () => {
  assert.equal(recommendPath(ZURICH_PATHS, "gsw-zh", ["work"])?.id, "work");
  assert.equal(recommendPath(ZURICH_PATHS, "gsw-zh", ["everyday"])?.id, "conversation");
  assert.equal(recommendPath(ZURICH_PATHS, "gsw-zh", ["care"])?.id, "care");
  assert.equal(recommendPath(ZURICH_PATHS, "uk", ["work"]), undefined);
  assert.equal(recommendPath(ZURICH_PATHS, "gsw-zh", [], ["work"])?.id, "work");
  assert.equal(recommendPath(ZURICH_PATHS, "gsw-zh", ["work"], ["family", "food"])?.id, "work");
});

test("path choice and feedback survive profile storage", () => {
  const record = { at: "2026-12-09T12:00:00Z", guidedPath: "work", guidedFocus: "respond", guidedFeedback: "test" };
  assert.deepEqual(decodeProfile(JSON.stringify(record)), record);
});

test("every guided lesson has instructions for partner or solo role-play", () => {
  const lessons = ZURICH_PATHS.flatMap((path) => path.lessons);
  assert.deepEqual(Object.keys(ZURICH_ROLE_PLAYS).sort(), [...new Set(lessons)].sort());
  for (const id of lessons) {
    assert.ok(ZURICH_ROLE_PLAYS[id]?.de.trim(), id);
    assert.ok(ZURICH_ROLE_PLAYS[id]?.en.trim(), id);
  }
});

test("the same workplace goal gets a different first lesson based on comprehension", () => {
  const lessons = [
    { id: "at-work", focus: "understand", playable: true, steady: false },
    { id: "coffee-break", focus: "respond", playable: true, steady: false },
    { id: "team-meeting", focus: "transfer", playable: true, steady: false },
  ] as const;
  assert.deepEqual(nextLesson(lessons, startingFocus(undefined, "little")), { id: "at-work", reason: "focus" });
  assert.deepEqual(nextLesson(lessons, startingFocus(undefined, "most")), { id: "coffee-break", reason: "focus" });
  assert.equal(startingFocus("respond", "little"), "respond");
  assert.deepEqual(orderLessons(lessons, "respond", (lesson) => lesson.focus).map((lesson) => lesson.id),
    ["coffee-break", "at-work", "team-meeting"]);
  assert.deepEqual(nextLesson(lessons, "respond", "at-work"), { id: "at-work", reason: "resume" });
  const complete = lessons.map((lesson) => ({ ...lesson, steady: lesson.focus !== "transfer", playable: lesson.focus !== "understand" }));
  assert.deepEqual(nextLesson(complete, "understand", "at-work"), { id: "team-meeting", reason: "progress" });
  assert.equal(nextLesson(complete.map((lesson) => ({ ...lesson, steady: true })), "respond"), undefined);
});


test("practice evidence can refine the starting suggestion without overriding a learner's choice", () => {
  const skills = { understand: { asked: 8, missed: 1 }, produce: { asked: 8, missed: 5 } };
  assert.equal(startingFocus(undefined, "some", skills), "respond");
  assert.equal(startingFocus("understand", "some", skills), "understand");
  assert.equal(startingFocus(undefined, "some", { ...skills, produce: { asked: 2, missed: 2 } }), "understand");
});


test("checkpoints use a new situation and reserve feedback until the end", () => {
  const guided = zurichConversationPrompt("team-meeting", undefined, "en");
  const checkpoint = zurichConversationPrompt("team-meeting", "work", "en");
  assert.match(guided ?? "", /deadline/);
  assert.match(checkpoint ?? "", /new order/);
  assert.match(checkpoint ?? "", /feedback at the end/);
  assert.equal(zurichConversationPrompt("__proto__", "constructor", "en"), undefined);
});

test("the health path is there to be chosen and never displaces a recommendation", () => {
  const health = ZURICH_PATHS.find((path) => path.id === "health");
  assert.ok(health);
  for (const reasons of [["everyday"], ["moving"], ["family"], ["everyday", "family", "moving"], ["care"], ["care", "everyday"]] as const) {
    assert.notEqual(recommendPath(ZURICH_PATHS, "gsw-zh", reasons)?.id, "health", reasons.join(","));
  }
});

test("every guided lesson is a scene some situation pack has", async () => {
  const { SITUATIONS } = await import("../../situations/active.ts");
  const scenes = new Set(SITUATIONS.flatMap((pack) => pack.situations.map((s) => s.id)));
  for (const id of ZURICH_PATHS.flatMap((path) => path.lessons)) assert.ok(scenes.has(id), id);
});
