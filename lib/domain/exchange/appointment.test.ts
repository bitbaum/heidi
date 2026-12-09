import assert from "node:assert/strict";
import { test } from "node:test";
import { recommendPath } from "../paths/path.ts";
import { decodeProfile } from "../profile/profile.ts";
import { ZURICH_PATHS } from "../../variety/packs/gsw-zh-guided.ts";
import { APPOINTMENT_COURSE, APPOINTMENT_ROUNDS, APPOINTMENT_SCENES, appointmentCard, appointmentInvitation } from "../../variety/packs/gsw-zh-appointment.ts";

test("two scripted learners reach the appointment activity from distinct Zürich paths", () => {
  const learners = [
    { at: "2026-12-09T12:00:00Z", reasons: ["work"] },
    { at: "2026-12-09T12:00:00Z", reasons: ["care"] },
  ];
  const paths = learners.map((learner) => {
    const profile = decodeProfile(JSON.stringify(learner));
    assert.ok(profile);
    const path = recommendPath(ZURICH_PATHS, APPOINTMENT_COURSE, profile.reasons ?? []);
    assert.equal(path?.lessons.length, 3);
    assert.ok(path.lessons.some((id) => APPOINTMENT_SCENES.includes(id)));
    return path.id;
  });
  assert.deepEqual(paths, ["work", "care"]);
});

test("scripted partners can counter and confirm with swapped roles and fresh calendars", () => {
  const agreements = APPOINTMENT_ROUNDS.map((round, index) => {
    const roundNumber = index === 0 ? 0 : 1;
    const organiserSlots: readonly string[] = round.organiser;
    const visitorSlots: readonly string[] = round.visitor;
    assert.match(appointmentCard(roundNumber, "organiser", false), new RegExp(round.proposed));
    assert.ok(!visitorSlots.includes(round.proposed));
    const counters = visitorSlots.filter((time) => organiserSlots.includes(time));
    assert.equal(counters.length, 1);
    assert.match(appointmentCard(roundNumber, "visitor", false), new RegExp(counters[0]!));
    return { organiser: roundNumber === 0 ? "work" : "care", time: counters[0] };
  });
  assert.deepEqual(agreements, [{ organiser: "work", time: "15:00" }, { organiser: "care", time: "12:00" }]);
});

test("an invitation names the selected round and gives the partner the opposite role", () => {
  assert.match(appointmentInvitation(0, "organiser", false), /choose round 1\. I’ll organise the appointment and you’ll be the visitor/);
  assert.match(appointmentInvitation(1, "visitor", false), /choose round 2\. You’ll organise the appointment and I’ll be the visitor/);
});
