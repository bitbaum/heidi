import { test } from "node:test";
import assert from "node:assert/strict";
import { decodePrepare, goalsFrom, matchScenes, prepareEvent, reflectionDue, withNote, withReflection, withoutNote, NOTES_MAX } from "./prepare.ts";
import { courseData } from "../../course/data.ts";
import { sceneWordsFor } from "./scenes.ts";
import { ZURICH_PATHS, ZURICH_ROLE_PLAYS } from "../../variety/packs/gsw-zh-guided.ts";

const COURSE = courseData("gsw-zh");
const scenes = sceneWordsFor("en", COURSE);
const index = { scenes, paths: ZURICH_PATHS, rolePlays: new Set(Object.keys(ZURICH_ROLE_PLAYS)) };
const NOW = new Date("2026-12-15T10:00:00");

test("L09: a meeting at work becomes an activity from existing scenes, with a role-play", () => {
  const { activity } = prepareEvent({ text: "A team meeting on Thursday: my boss will set the deadline for the new project", kind: "meeting" }, index, { keep: true, now: NOW });
  assert.ok(activity.steps.length > 0 && activity.steps.length <= 3);
  assert.ok(activity.steps.some((s) => s.scene === "team-meeting"), JSON.stringify(activity));
  assert.ok(activity.steps.some((s) => s.rolePlay), "at least one step can be rehearsed with Heidi");
  const known = new Set(scenes.map((s) => s.id));
  for (const step of activity.steps) assert.ok(known.has(step.scene), step.scene);
});

test("L09: a description in German finds the scenes too", () => {
  const found = matchScenes("Ich muss beim Kinderarzt anrufen und einen Termin verschieben", sceneWordsFor("fr", COURSE));
  assert.ok(found.length > 0, "something matches");
});

test("L09: declining retention still gives the same help and keeps nothing", () => {
  const input = { text: "Parents' evening at the school next week", date: "2026-12-18", kind: "school" as const };
  const kept = prepareEvent(input, index, { keep: true, now: NOW, id: "a1" });
  const declined = prepareEvent(input, index, { keep: false, now: NOW, id: "a1" });
  assert.deepEqual(declined.activity, kept.activity, "the same activity either way");
  assert.ok(declined.activity.steps.length > 0, "and it is real help");
  assert.equal(declined.note, null, "nothing to store");
  assert.ok(kept.note);
  assert.equal(kept.note.date, "2026-12-18");
});

test("L09: a letter is sent to the chat, and nothing matching says so rather than inventing a scene", () => {
  assert.equal(prepareEvent({ text: "A letter from the tax office", kind: "letter" }, index, { keep: false }).activity.letter, true);
  assert.deepEqual(matchScenes("xyzzy qwerty", scenes), []);
});

test("L09: the reflection is offered once the day is over, and goals come only when asked", () => {
  const { note } = prepareEvent({ text: "Doctor appointment", date: "2026-12-16", kind: "appointment" }, index, { keep: true, now: NOW, id: "b2" });
  assert.ok(note);
  assert.equal(reflectionDue(note, NOW), false, "before the day");
  assert.equal(reflectionDue(note, new Date("2026-12-16T20:00:00")), false, "on the day");
  assert.equal(reflectionDue(note, new Date("2026-12-17T08:00:00")), true, "after it");
  const reflected = withReflection(note, "the new time", "they spoke fast on the phone, I had to ask them to repeat the appointment");
  assert.equal(reflectionDue(reflected, new Date("2026-12-17T08:00:00")), false, "asked once");
  assert.equal(reflected.goals, undefined, "a reflection alone extracts nothing");
  const { goals, note: chosen } = goalsFrom(reflected, scenes, ZURICH_PATHS);
  assert.ok(goals.length > 0);
  assert.deepEqual(chosen.goals, goals);
});

test("L09: the stored notes are bounded and junk is dropped", () => {
  let record = null as ReturnType<typeof decodePrepare>;
  for (let i = 0; i < NOTES_MAX + 3; i++) {
    record = withNote(record, prepareEvent({ text: `meeting ${i}` }, index, { keep: true, now: NOW, id: `n${i}` }).note!);
  }
  assert.equal(record!.notes.length, NOTES_MAX);
  assert.equal(record!.notes[0]!.id, `n${NOTES_MAX + 2}`, "newest first");
  assert.deepEqual(decodePrepare(JSON.stringify(record)), record);
  assert.equal(withoutNote(record, "n14").notes.some((n) => n.id === "n14"), false);
  assert.deepEqual(decodePrepare(JSON.stringify({ notes: [{ id: "X!", text: 1, at: "no" }, { id: "ok", text: "t", at: NOW.toISOString(), scenes: ["Bad Id", "pain"], date: "tomorrow" }] })), {
    notes: [{ id: "ok", text: "t", at: NOW.toISOString(), scenes: ["pain"] }],
  });
  assert.equal(decodePrepare("not json"), null);
});

test("the scenes offered are the course's own, in its own words", () => {
  const english = sceneWordsFor("en", courseData("en"));
  const ids = new Set(courseData("en").scenes.map((s) => s.id));
  assert.deepEqual(english.filter((s) => !ids.has(s.id)), []);
  assert.ok(english.every((s) => s.words.trim()));
});
