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

test("authored prerequisites: a lesson never comes before the one it builds on, whatever the focus (L03)", async () => {
  const { withPrerequisites } = await import("./path.ts");
  const lessons = [
    { id: "coffee-break", after: "at-work" },
    { id: "team-meeting", after: "coffee-break" },
    { id: "at-work" },
  ];
  assert.deepEqual(withPrerequisites(lessons, (l) => l.id, (l) => l.after).map((l) => l.id), ["at-work", "coffee-break", "team-meeting"]);
  // A prerequisite that is not on the path is no constraint.
  assert.deepEqual(withPrerequisites([{ id: "b", after: "elsewhere" }, { id: "a" }], (l) => l.id, (l) => l.after).map((l) => l.id), ["b", "a"]);
});

test("a learner can say why lesson B follows lesson A: every authored prerequisite is on the same path, with a line in both languages", async () => {
  const { ZURICH_LESSONS } = await import("../../variety/packs/gsw-zh-guided.ts");
  let authored = 0;
  for (const [id, lesson] of Object.entries(ZURICH_LESSONS)) {
    if (!lesson.after) continue;
    authored += 1;
    assert.ok(ZURICH_PATHS.some((path) => path.lessons.includes(id) && path.lessons.includes(lesson.after!)), `${id} after ${lesson.after}`);
    assert.ok(lesson.why?.de.trim() && lesson.why.en.trim(), id);
  }
  assert.ok(authored >= 4, "every pilot path has at least one");
});

test("a prerequisite orders the path but never traps: skipping it frees what builds on it, and undoing the skip brings it back", async () => {
  const { guidedPlan, withSkipped } = await import("./guided-plan.ts");
  const { EMPTY_MODEL } = await import("../practice/model.ts");
  const scenes = {
    "at-work": { lesson: { focus: "understand" as const }, lines: [0, 1] },
    "coffee-break": { lesson: { focus: "respond" as const, after: "at-work" }, lines: [0, 1] },
    "team-meeting": { lesson: { focus: "transfer" as const, after: "coffee-break" }, lines: [0, 1] },
  };
  const base = { paths: ZURICH_PATHS, course: "gsw-zh" as const, model: EMPTY_MODEL, scenes };
  // Someone who wants to reply first is still not sent to the lesson before what it builds on.
  const replying = { at: "2026-12-15T00:00:00Z", reasons: ["work" as const], guidedFocus: "respond" as const };
  assert.equal(guidedPlan({ ...base, profile: replying })!.next?.id, "at-work");
  // «Skip, I know this»: the next is what builds on it.
  const skipped = withSkipped(replying, "at-work", true);
  assert.deepEqual(decodeProfile(JSON.stringify(skipped))?.guidedSkipped, ["at-work"]);
  assert.deepEqual(guidedPlan({ ...base, profile: skipped })!.next, { id: "coffee-break", reason: "focus" });
  // Skipping everything leaves no trap and no dead end: the path simply has nothing open.
  const all = withSkipped(withSkipped(skipped, "coffee-break", true), "team-meeting", true);
  assert.equal(guidedPlan({ ...base, profile: all })!.next, undefined);
  // And one tap puts a lesson back.
  assert.equal(guidedPlan({ ...base, profile: withSkipped(all, "at-work", false) })!.next?.id, "at-work");
});
