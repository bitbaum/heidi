import assert from "node:assert/strict";
import { test } from "node:test";
import { recommendPath } from "../paths/path.ts";
import { decodeProfile } from "../profile/profile.ts";
import { guidedFor } from "../../variety/guided.ts";
import { ZURICH_GERMAN } from "../../variety/packs/gsw-zh.ts";
import { sceneById } from "../../situations/display.ts";
import { APPOINTMENT_ACTIVITY, APPOINTMENT_ROUNDS, APPOINTMENT_SCENES } from "../../variety/packs/gsw-zh-appointment.ts";
import { activitiesAt, activityProblems, cardAt, steps } from "./activity.ts";

/** The Zürich appointment pilot (#515), reached the way pages reach it: through the course's content. */
const guided = guidedFor(ZURICH_GERMAN);

test("the appointment activity is registered in the Zurich content, and is well formed", () => {
  assert.ok(guided.activities?.includes(APPOINTMENT_ACTIVITY));
  assert.deepEqual(activityProblems(APPOINTMENT_ACTIVITY, (id) => Boolean(sceneById(id))), []);
});

test("two scripted learners reach the appointment activity from distinct Zürich paths", () => {
  const paths = [["work"], ["care"]].map((reasons) => {
    const profile = decodeProfile(JSON.stringify({ at: "2026-12-09T12:00:00Z", reasons }));
    assert.ok(profile);
    const path = recommendPath(guided.paths, APPOINTMENT_ACTIVITY.course, profile.reasons ?? []);
    assert.ok(path);
    const lesson = path.lessons.find((id) => APPOINTMENT_SCENES.includes(id));
    assert.ok(lesson, `${path.id} offers the activity after one of its lessons`);
    assert.deepEqual(activitiesAt(guided.activities ?? [], lesson), [APPOINTMENT_ACTIVITY]);
    return path.id;
  });
  assert.deepEqual(paths, ["work", "care"]);
});

test("scripted partners can counter and confirm with swapped roles and fresh calendars", () => {
  const plan = steps(APPOINTMENT_ACTIVITY, ["gsw-zh", "en"], "organiser");
  const agreements = APPOINTMENT_ROUNDS.map((round, index) => {
    const organiser = plan.find((s) => s.round === index && s.role === "organiser")!;
    const visitor = { ...organiser, role: "visitor" };
    assert.match(cardAt(APPOINTMENT_ACTIVITY, organiser).en, new RegExp(round.proposed));
    const organiserSlots: readonly string[] = round.organiser;
    const visitorSlots: readonly string[] = round.visitor;
    assert.ok(!visitorSlots.includes(round.proposed), "the first proposal never works for the visitor");
    const counters = visitorSlots.filter((time) => organiserSlots.includes(time));
    assert.equal(counters.length, 1, "exactly one time suits both");
    assert.match(cardAt(APPOINTMENT_ACTIVITY, visitor).en, new RegExp(counters[0]!));
    return counters[0];
  });
  assert.deepEqual(agreements, ["15:00", "12:00"]);
});

test("alone, the learner rehearses the practice's call in the appointment situation", () => {
  assert.equal(APPOINTMENT_ACTIVITY.solo?.situation, "appointment");
  assert.ok(sceneById("appointment"));
});
