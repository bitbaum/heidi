import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  decodeProfile,
  firstSession,
  profileOf,
  resumeAt,
  setupDue,
  setupOpen,
  stepAfter,
  stepBefore,
  stepsFor,
  withOffered,
  withReason,
  withSetup,
  withInterests,
  withStep,
  type ProfileSources,
} from "./profile.ts";
import { REASONS, isReason, scenesFor } from "./reasons.ts";
import { EMPTY_STREAK, withWeekGoal } from "../progress/streak.ts";
import { PRACTISABLE } from "../practice/pool.ts";
import { DOMAINS, SCENES } from "../../situations/display.ts";
import { DEFAULT_COURSE } from "../../course/registry.ts";

const NOW = new Date("2026-11-25T10:00:00.000Z");

describe("the profile's own record", () => {
  test("keeps only what has no other home, and drops anything it does not know", () => {
    const raw = JSON.stringify({
      reason: "care",
      setup: { state: "done", at: NOW.toISOString() },
      step: "rhythm",
      offered: NOW.toISOString(),
      at: NOW.toISOString(),
      // A profile holds no judgement about the person. A field like this is not read back.
      level: "B1",
      score: 73,
    });
    assert.deepEqual(decodeProfile(raw), {
      reason: "care",
      setup: { state: "done", at: NOW.toISOString() },
      step: "rhythm",
      offered: NOW.toISOString(),
      at: NOW.toISOString(),
    });
  });

  test("refuses what is not a record, and a reason or a step it does not have", () => {
    for (const raw of ["", "{", "null", "[]", '"work"', "{}", '{"at":"yesterday"}']) assert.equal(decodeProfile(raw), null, raw);
    assert.deepEqual(decodeProfile(JSON.stringify({ reason: "tourism", step: "shoe-size", setup: { state: "half" }, at: NOW.toISOString() })), {
      at: NOW.toISOString(),
    });
  });

  test("every change is stamped, so a newer record can be told from an older one", () => {
    const later = new Date("2026-11-26T10:00:00.000Z");
    const first = withReason(null, "work", NOW);
    const second = withStep(first, "rhythm", later);
    assert.equal(first.at, NOW.toISOString());
    assert.deepEqual(second, { reason: "work", step: "rhythm", at: later.toISOString() });
    assert.deepEqual(decodeProfile(JSON.stringify(second)), second);
  });

  test("interests are kept as chosen, in the offered order, and an empty answer is an answer", () => {
    const some = withInterests(withReason(null, "work", NOW), ["sport", "politics"], NOW);
    assert.deepEqual(some, { reason: "work", interests: ["politics", "sport"], at: NOW.toISOString() });
    assert.deepEqual(decodeProfile(JSON.stringify(some)), some);
    assert.deepEqual(withInterests(some, [], NOW).interests, []);
    assert.equal(decodeProfile(JSON.stringify({ at: NOW.toISOString() }))?.interests, undefined);
  });

  test("finishing or skipping the setup forgets the step it stood at", () => {
    const done = withSetup(withStep(withReason(null, "family", NOW), "situations", NOW), "done", NOW);
    assert.deepEqual(done, { reason: "family", setup: { state: "done", at: NOW.toISOString() }, at: NOW.toISOString() });
    assert.equal(withSetup(null, "skipped", NOW).setup?.state, "skipped");
  });
});

describe("the setup", () => {
  test("asks only the questions that can change something for this learner", () => {
    assert.deepEqual(stepsFor({ bridge: true, reminders: true }), ["reason", "bridge", "rhythm", "reminders", "situations", "interests", "warmup"]);
    // German interface, signed out: no meanings to choose a language for, no address to remind.
    assert.deepEqual(stepsFor({ bridge: false, reminders: false }), ["reason", "rhythm", "situations", "interests", "warmup"]);
  });

  test("the warm-up is offered last, and the reason first", () => {
    for (const can of [{ bridge: true, reminders: true }, { bridge: false, reminders: false }]) {
      const steps = stepsFor(can);
      assert.equal(steps[0], "reason");
      assert.equal(steps.at(-1), "warmup");
    }
  });

  test("resumes where it was left, and at the start when that step is no longer asked", () => {
    const short = stepsFor({ bridge: false, reminders: false });
    assert.equal(resumeAt(null, short), "reason");
    assert.equal(resumeAt(withStep(null, "situations", NOW), short), "situations");
    assert.equal(resumeAt(withStep(null, "reminders", NOW), short), "reason");
  });

  test("walks forward to the summary and back to the first question", () => {
    const steps = stepsFor({ bridge: false, reminders: false });
    assert.equal(stepAfter("reason", steps), "rhythm");
    assert.equal(stepAfter("warmup", steps), null, "after the last question comes the summary");
    assert.equal(stepBefore("rhythm", steps), "reason");
    assert.equal(stepBefore("reason", steps), null);
  });

  test("opens by itself once, and never again after it was opened, finished or skipped", () => {
    assert.equal(setupDue(null), true);
    assert.equal(setupDue(withReason(null, "work", NOW)), true, "an answer given elsewhere is not the setup having been offered");
    assert.equal(setupDue(withOffered(null, NOW)), false);
    assert.equal(setupDue(withSetup(null, "skipped", NOW)), false);
    assert.equal(setupDue(withSetup(null, "done", NOW)), false);
    // Skipped is not done: the card still invites it.
    assert.equal(setupOpen(withSetup(null, "skipped", NOW)), true);
    assert.equal(setupOpen(withSetup(null, "done", NOW)), false);
  });
});

describe("the profile is a view over the stores that already hold each answer", () => {
  const sceneOf = (id: string) => ({ a: "tram", b: "doctor", c: "doctor" })[id];
  const base: ProfileSources = {
    course: DEFAULT_COURSE.id,
    locale: "ru",
    record: null,
    bridge: null,
    streak: null,
    focus: null,
    difficulty: null,
    warmup: null,
    sceneOf,
    reminders: { state: "unavailable" },
  };

  test("with nothing stored it shows the defaults and says nothing was answered", () => {
    assert.deepEqual(profileOf(base), {
      course: DEFAULT_COURSE.id,
      reason: null,
      interests: [],
      bridge: null,
      ownLanguage: "ru",
      startAt: null,
      followed: [],
      warmupDone: false,
      weekGoal: EMPTY_STREAK.weekGoal,
      reminders: { state: "unavailable" },
      situations: [],
      difficulty: "fit",
      setup: "open",
    });
  });

  test("each field is read from its own store", () => {
    const p = profileOf({
      ...base,
      record: withSetup(withReason(null, "care", NOW), "done", NOW),
      bridge: "some",
      streak: withWeekGoal(EMPTY_STREAK, 5),
      focus: { scenes: ["handover", "pain"], at: NOW.toISOString() },
      difficulty: "harder",
      warmup: { at: NOW.toISOString(), answers: [{ id: "a", right: true }, { id: "b", right: false }] },
      reminders: { state: "on", channel: "email" },
    });
    assert.equal(p.reason, "care");
    assert.equal(p.bridge, "some");
    assert.equal(p.weekGoal, 5);
    assert.deepEqual(p.situations, ["handover", "pain"]);
    assert.equal(p.difficulty, "harder");
    assert.equal(p.warmupDone, true);
    assert.equal(p.startAt, "doctor", "the starting point is the warm-up's portrait, not a copy of it");
    assert.deepEqual(p.followed, ["tram"]);
    assert.deepEqual(p.reminders, { state: "on", channel: "email" });
    assert.equal(p.setup, "done");
  });

  test("the profile carries no level, score or percentage about the person", () => {
    const keys = Object.keys(profileOf(base)).join(" ");
    assert.doesNotMatch(keys, /level|score|percent|grade|rank/i);
  });

  test("the first sitting is where the warm-up pointed, unless the learner chose otherwise", () => {
    assert.deepEqual(firstSession({ startAt: "doctor", situations: [] }), { kind: "scene", id: "doctor" });
    assert.deepEqual(firstSession({ startAt: "doctor", situations: ["tram", "doctor"] }), { kind: "scene", id: "doctor" });
    assert.deepEqual(firstSession({ startAt: "doctor", situations: ["tram"] }), { kind: "scene", id: "tram" });
    assert.deepEqual(firstSession({ startAt: null, situations: ["tram"] }), { kind: "scene", id: "tram" });
    assert.deepEqual(firstSession({ startAt: null, situations: [] }), { kind: "all" });
  });
});

describe("a reason starts with situations that exist", () => {
  const available = SCENES.filter((s) => PRACTISABLE.scene.includes(s.id));

  test("every scene says which reasons it serves, in the packs' own five words", () => {
    for (const scene of SCENES) {
      assert.ok(scene.reasons.length > 0, `${scene.id} serves no reason: say who it is for`);
      assert.equal(new Set(scene.reasons).size, scene.reasons.length, `${scene.id} names a reason twice`);
      for (const reason of scene.reasons) assert.ok(isReason(reason), `${scene.id}: ${reason} is not a reason`);
    }
  });

  test("every reason starts with at least three situations a sitting can be opened on", () => {
    for (const reason of REASONS) {
      const start = scenesFor(reason, available);
      assert.ok(start.length >= 3, `${reason} starts with ${start.length}`);
      assert.ok(start.length < available.length, `${reason} starts with everything, which is no choice`);
    }
  });

  test("care work starts with the whole care pack, then the hospital's, and nothing from outside them", () => {
    const of = (id: string) => DOMAINS.find((d) => d.id === id)!.scenes.filter((s) => PRACTISABLE.scene.includes(s.id)).map((s) => s.id);
    assert.deepEqual(scenesFor("care", available), [...of("care"), ...of("hospitals")]);
  });

  test("a scene that is not available is left out, not offered dead", () => {
    assert.deepEqual(scenesFor("work", [{ id: "a", reasons: ["work"] }, { id: "b", reasons: ["care"] }]), ["a"]);
    assert.deepEqual(scenesFor("work", []), []);
  });
});
