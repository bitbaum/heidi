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
  isStep,
  stepsFor,
  withOffered,
  withReasons,
  withSetup,
  withInterests,
  withStep,
  withDialect,
  withHears,
  withName,
  withMeet,
  cleanName,
  readingLevel,
  type ProfileSources,
} from "./profile.ts";
import { REASONS, isReason, reasonsServed, scenesFor, situationsAfter } from "./reasons.ts";
import { NO_LADDER } from "../warmup/ladder.ts";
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
      // One reason, as it was stored before there could be several, is read as a list of one.
      reasons: ["care"],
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
    const first = withReasons(null, ["work"], NOW);
    const second = withStep(first, "rhythm", later);
    assert.equal(first.at, NOW.toISOString());
    assert.deepEqual(second, { reasons: ["work"], step: "rhythm", at: later.toISOString() });
    assert.deepEqual(decodeProfile(JSON.stringify(second)), second);
  });

  test("interests are kept as chosen, in the offered order, and an empty answer is an answer", () => {
    const some = withInterests(withReasons(null, ["work"], NOW), ["sport", "politics"], NOW);
    assert.deepEqual(some, { reasons: ["work"], interests: ["politics", "sport"], at: NOW.toISOString() });
    assert.deepEqual(decodeProfile(JSON.stringify(some)), some);
    assert.deepEqual(withInterests(some, [], NOW).interests, []);
    assert.equal(decodeProfile(JSON.stringify({ at: NOW.toISOString() }))?.interests, undefined);
  });

  test("several reasons are kept in the packs' order, and none is an answer too", () => {
    const two = withReasons(null, ["family", "care", "care"], NOW);
    assert.deepEqual(two.reasons, ["care", "family"]);
    assert.deepEqual(decodeProfile(JSON.stringify(two)), two);
    assert.deepEqual(decodeProfile(JSON.stringify({ reasons: ["family", "tourism", "work"], at: NOW.toISOString() }))?.reasons, ["work", "family"]);
    assert.deepEqual(withReasons(two, [], NOW).reasons, []);
    assert.equal(decodeProfile(JSON.stringify({ at: NOW.toISOString() }))?.reasons, undefined);
    // Where both are stored, the list is the newer answer.
    assert.deepEqual(decodeProfile(JSON.stringify({ reason: "care", reasons: ["work"], at: NOW.toISOString() }))?.reasons, ["work"]);
  });

  test("finishing or skipping the setup forgets the step it stood at", () => {
    const done = withSetup(withStep(withReasons(null, ["family"], NOW), "situations", NOW), "done", NOW);
    assert.deepEqual(done, { reasons: ["family"], setup: { state: "done", at: NOW.toISOString() }, at: NOW.toISOString() });
    assert.equal(withSetup(null, "skipped", NOW).setup?.state, "skipped");
  });
});

describe("the setup", () => {
  test("is five quick questions: how much they follow, the dialect around them, what they like, what for, and the Stammtisch", () => {
    assert.deepEqual(stepsFor(), ["hears", "dialect", "interests", "reason", "about"]);
    assert.ok(stepsFor().length <= 5);
  });

  test("a course without dialect areas does not ask which dialect is around them", () => {
    assert.deepEqual(stepsFor({ dialects: false }), ["hears", "interests", "reason", "about"]);
  });

  test("the dialect around them is one answer, skippable, kept on the profile and dropped when malformed", () => {
    const record = withDialect(null, "baerndueuetsch", NOW);
    assert.equal(decodeProfile(JSON.stringify(record))!.dialect, "baerndueuetsch");
    // «Several / don't know» is stored as absent, like never answered.
    assert.equal(withDialect(record, null, NOW).dialect, undefined);
    assert.equal(decodeProfile(JSON.stringify({ dialect: "<script>", at: NOW.toISOString() }))!.dialect, undefined);
    assert.equal(decodeProfile(JSON.stringify({ dialect: 7, at: NOW.toISOString() }))!.dialect, undefined);
  });

  test("what changes no first screen is a row of the profile, not a screen of the setup", () => {
    for (const step of ["situations", "bridge", "warmup", "rhythm", "reminders", "difficulty", "language"] as const) {
      assert.ok(isStep(step), `${step} can still be opened`);
      assert.ok(!stepsFor().includes(step), `${step} is asked up front`);
    }
  });

  test("resumes where it was left, and at the start when that step is no longer asked", () => {
    const steps = stepsFor();
    assert.equal(resumeAt(null, steps), "hears");
    assert.equal(resumeAt(withStep(null, "reason", NOW), steps), "reason");
    // A step saved by the older setup still decodes, and the setup starts over.
    assert.equal(resumeAt(withStep(null, "situations", NOW), steps), "hears");
    assert.equal(resumeAt(decodeProfile(JSON.stringify({ step: "warmup", at: NOW.toISOString() })), steps), "hears");
  });

  test("walks forward to the summary and back to the first question", () => {
    const steps = stepsFor();
    assert.equal(stepAfter("hears", steps), "dialect");
    assert.equal(stepAfter("dialect", steps), "interests");
    assert.equal(stepAfter("about", steps), null, "after the last question comes the summary");
    assert.equal(stepBefore("interests", steps), "dialect");
    assert.equal(stepBefore("dialect", steps), "hears");
    assert.equal(stepBefore("hears", steps), null);
  });

  test("the level, the name and the Stammtisch switch round-trip, and off is the default", () => {
    const record = withMeet(withName(withHears(null, "some", NOW), "  Sam  Muster ", NOW), true, NOW);
    const back = decodeProfile(JSON.stringify(record))!;
    assert.equal(back.hears, "some");
    assert.equal(back.name, "Sam Muster");
    assert.equal(back.meet, true);
    assert.equal(withMeet(back, false, NOW).meet, undefined, "off is stored as absent");
    assert.equal(decodeProfile(JSON.stringify({ at: NOW.toISOString() }))!.meet, undefined);
    assert.equal(readingLevel("most"), 3);
    assert.equal(readingLevel("some"), 2);
    assert.equal(readingLevel(null), 1);
  });

  test("a name is a name: no address, no link, nothing long", () => {
    assert.equal(cleanName("Zoë"), "Zoë");
    assert.equal(cleanName("Иван"), "Иван");
    assert.equal(cleanName("sam@example.com"), null);
    assert.equal(cleanName("https://x.y"), null);
    assert.equal(cleanName("x".repeat(25)), null);
    assert.equal(withName(withName(null, "Sam", NOW), "", NOW).name, undefined);
    assert.equal(decodeProfile(JSON.stringify({ name: "a@b.c", hears: "fluent", at: NOW.toISOString() }))!.name, undefined);
  });

  test("an old saved profile still decodes", () => {
    const old = { reason: "work", interests: ["sport"], step: "bridge", setup: { state: "done", at: NOW.toISOString() }, at: NOW.toISOString() };
    const back = decodeProfile(JSON.stringify(old))!;
    assert.deepEqual(back.reasons, ["work"]);
    assert.deepEqual(back.interests, ["sport"]);
    assert.equal(back.step, "bridge");
    assert.equal(back.setup?.state, "done");
  });

  test("opens by itself once, and never again after it was opened, finished or skipped", () => {
    assert.equal(setupDue(null), true);
    assert.equal(setupDue(withReasons(null, ["work"], NOW)), true, "an answer given elsewhere is not the setup having been offered");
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
    ladder: NO_LADDER,
    reminders: { state: "unavailable" },
  };

  test("with nothing stored it shows the defaults and says nothing was answered", () => {
    assert.deepEqual(profileOf(base), {
      course: DEFAULT_COURSE.id,
      reasons: [],
      interests: [],
      hears: null,
      dialect: null,
      name: null,
      meet: false,
      known: null,
      bridge: null,
      ownLanguage: "ru",
      side: null,
      rude: false,
      chat: false,
      startAt: null,
      followed: [],
      warmupDone: false,
      weekGoal: EMPTY_STREAK.weekGoal,
      reminders: { state: "unavailable" },
      situations: [],
      difficulty: "fit",
      setup: "open",
      produce: null,
      immediate: null,
      goal: null,
      role: null,
    });
  });

  test("each field is read from its own store", () => {
    const p = profileOf({
      ...base,
      record: withSetup(withReasons(null, ["care"], NOW), "done", NOW),
      bridge: "some",
      streak: withWeekGoal(EMPTY_STREAK, 5),
      focus: { scenes: ["handover", "pain"], at: NOW.toISOString() },
      difficulty: "harder",
      warmup: { at: NOW.toISOString(), answers: [{ id: "a", right: true }, { id: "b", right: false }] },
      reminders: { state: "on", channel: "email" },
    });
    assert.deepEqual(p.reasons, ["care"]);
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
    const served = scenesFor("care", available);
    assert.deepEqual(served.slice(0, of("care").length), of("care"));
    // The hospital's next, then the shared care conversations that stand under other headings (the interview).
    assert.deepEqual(of("hospitals").filter((id) => !served.includes(id)), []);
    for (const id of served) assert.ok(SCENES.find((s) => s.id === id)!.reasons.includes("care"), id);
  });

  test("a course offers only the reasons its situations serve: every one here, no «care» where no scene is for it", async () => {
    assert.deepEqual(reasonsServed(available), [...REASONS], "the default course serves all five");
    const { courseData } = await import("../../course/data.ts");
    for (const id of ["fr-ch", "it-ch", "de-ch", "rm"]) {
      const scenes = courseData(id).scenes;
      const served = reasonsServed(scenes);
      for (const reason of REASONS) assert.equal(served.includes(reason), scenes.some((s) => s.reasons.includes(reason)), `${id}: ${reason}`);
      assert.ok(!served.includes("care") || scenes.some((s) => s.reasons.includes("care")), `${id} offers care without a care scene`);
    }
    assert.deepEqual(reasonsServed([{ id: "x", reasons: ["family"] }]), ["family"]);
  });

  test("several reasons start with the situations of each, every one once, in the packs' order", () => {
    const both = scenesFor(["family", "care"], available);
    assert.deepEqual(both, available.filter((s) => s.reasons.includes("care") || s.reasons.includes("family")).map((s) => s.id));
    assert.equal(new Set(both).size, both.length);
    assert.deepEqual(scenesFor([], available), []);
  });

  describe("giving a reason and taking it back", () => {
    const SCENES = [
      { id: "handover", reasons: ["care"] },
      { id: "doctor", reasons: ["care", "everyday"] },
      { id: "tram", reasons: ["everyday"] },
      { id: "school", reasons: ["family"] },
    ] as const;

    test("a reason given brings its situations and leaves the chosen ones in place", () => {
      assert.deepEqual(situationsAfter([], [], ["care"], SCENES), ["handover", "doctor"]);
      assert.deepEqual(situationsAfter(["school", "doctor"], ["family"], ["family", "care"], SCENES), ["school", "doctor", "handover"]);
    });

    test("a reason dropped takes its situations with it, except what a kept reason also serves", () => {
      assert.deepEqual(situationsAfter(["handover", "doctor", "tram"], ["care", "everyday"], ["everyday"], SCENES), ["doctor", "tram"]);
      assert.deepEqual(situationsAfter(["handover", "doctor"], ["care"], [], SCENES), []);
    });

    test("a situation picked by hand under no reason is never touched", () => {
      assert.deepEqual(situationsAfter(["school", "handover"], ["care"], [], SCENES), ["school"]);
      assert.deepEqual(situationsAfter(["school"], [], ["care"], SCENES), ["school", "handover", "doctor"]);
    });

    test("taking a reason back undoes what giving it did", () => {
      const before = ["school"];
      assert.deepEqual(situationsAfter(situationsAfter(before, ["family"], ["family", "care"], SCENES), ["family", "care"], ["family"], SCENES), before);
    });

    test("nothing changed, nothing moves", () => {
      assert.deepEqual(situationsAfter(["tram", "handover"], ["care"], ["care"], SCENES), ["tram", "handover"]);
    });
  });

  test("a scene that is not available is left out, not offered dead", () => {
    assert.deepEqual(scenesFor("work", [{ id: "a", reasons: ["work"] }, { id: "b", reasons: ["care"] }]), ["a"]);
    assert.deepEqual(scenesFor("work", []), []);
  });
});

test("the known languages: well-formed tags, each once, sorted; absent is never answered", async () => {
  const { withKnown } = await import("./profile.ts");
  const at = "2026-12-03T10:00:00.000Z";
  assert.equal(decodeProfile(JSON.stringify({ at }))?.known, undefined);
  assert.deepEqual(decodeProfile(JSON.stringify({ at, known: [] }))?.known, []);
  assert.deepEqual(decodeProfile(JSON.stringify({ at, known: ["it", "fr", "fr", 7, "<script>", "FR"] }))?.known, ["fr", "it"]);
  assert.deepEqual(withKnown(null, ["it", "fr"], new Date(at)), { known: ["fr", "it"], at });
  assert.deepEqual(withKnown({ at, known: ["fr"] }, [], new Date(at)).known, []);
});

test("the retired «Meanings in» answer still decodes, so sync hands it back as it went, and no step asks it", async () => {
  const { EXTRA_STEPS, STEP_ORDER, isStep } = await import("./profile.ts");
  const at = "2026-12-03T10:00:00.000Z";
  assert.equal(decodeProfile(JSON.stringify({ at, explain: "ru" }))?.explain, "ru");
  assert.equal(decodeProfile(JSON.stringify({ at, explain: "<ru>" }))?.explain, undefined);
  // Heidi explains in the language the site is read in: the profile's one row for it is «language».
  assert.ok(!([...STEP_ORDER, ...EXTRA_STEPS] as readonly string[]).includes("explain"));
  assert.equal(isStep("explain"), false);
  assert.equal(isStep("language"), true);
});

test("the two end-of-sitting questions: never on the first sitting, one at a time, each once", async () => {
  const { sittingAsk, withAsked, withOffered } = await import("./profile.ts");
  const at = new Date("2026-12-03T10:00:00.000Z");
  // The first finished sitting opens the setup; nothing else is asked then.
  assert.equal(sittingAsk(null, { reminders: true }), null);
  const met = withOffered(null, at);
  assert.equal(sittingAsk(met, { reminders: true }), "rhythm", "the weekly goal first");
  const afterGoal = withAsked(met, "rhythm", at);
  assert.equal(sittingAsk(afterGoal, { reminders: true }), "reminders");
  assert.equal(sittingAsk(afterGoal, { reminders: false }), null, "no reminder line without an account that can be mailed, or with reminders on");
  const afterBoth = withAsked(afterGoal, "reminders", at);
  assert.equal(sittingAsk(afterBoth, { reminders: true }), null, "shown once, answered or not");
  // It survives storage, and a malformed value is dropped.
  assert.deepEqual(decodeProfile(JSON.stringify(afterBoth))?.asked, afterBoth.asked);
  assert.equal(decodeProfile(JSON.stringify({ at: at.toISOString(), asked: { rhythm: "yesterday", other: at.toISOString() } }))?.asked, undefined);
});

test("the chat is told about the profile only after a stored yes", async () => {
  const { withChat, profileOf } = await import("./profile.ts");
  const at = "2026-12-03T10:00:00.000Z";
  assert.equal(decodeProfile(JSON.stringify({ at }))?.chat, undefined);
  assert.equal(decodeProfile(JSON.stringify({ at, chat: "yes" }))?.chat, undefined, "anything but true is no");
  assert.deepEqual(withChat({ at }, true, new Date(at)), { chat: true, at });
  assert.deepEqual(withChat({ at, chat: true }, false, new Date(at)), { at }, "off is the same record as never asked");
  assert.equal(typeof profileOf, "function");
});

test("the side language: a well-formed tag, and null is none", async () => {
  const { withSide } = await import("./profile.ts");
  const at = "2026-12-03T10:00:00.000Z";
  assert.equal(decodeProfile(JSON.stringify({ at, side: "fr" }))?.side, "fr");
  assert.equal(decodeProfile(JSON.stringify({ at, side: 7 }))?.side, undefined);
  assert.deepEqual(withSide({ at }, "it", new Date(at)), { side: "it", at });
  assert.deepEqual(withSide({ at, side: "it" }, null, new Date(at)), { at });
});

test("rude words are shown only after a stored yes", async () => {
  const { withRude } = await import("./profile.ts");
  const at = "2026-12-03T10:00:00.000Z";
  assert.equal(decodeProfile(JSON.stringify({ at, rude: 1 }))?.rude, undefined);
  assert.deepEqual(withRude({ at }, true, new Date(at)), { rude: true, at });
  assert.deepEqual(withRude({ at, rude: true }, false, new Date(at)), { at });
});
