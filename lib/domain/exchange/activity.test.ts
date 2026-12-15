import assert from "node:assert/strict";
import { test } from "node:test";
import { activitiesAt, activityProblems, cardAt, explained, orderLanguages, otherRole, practiceLanguages, steps, type Activity } from "./activity.ts";

const both = (s: string) => ({ de: `${s} (de)`, en: `${s} (en)` });

const ACTIVITY: Activity = {
  id: "test",
  course: "gsw-zh",
  title: both("Title"),
  brief: both("Brief"),
  stage: { lessons: ["apero"], focus: "transfer" },
  roles: [
    { id: "host", name: both("Host"), objective: both("Invite") },
    { id: "guest", name: both("Guest"), objective: both("Answer") },
  ],
  rounds: [{ cards: { host: both("H1"), guest: both("G1") } }, { cards: { host: both("H2"), guest: both("G2") } }],
  solo: { situation: "apero" },
};

test("a well-formed activity has no problems; a broken one says what is missing", () => {
  assert.deepEqual(activityProblems(ACTIVITY), []);
  const same: Activity = { ...ACTIVITY, roles: [ACTIVITY.roles[0], { ...ACTIVITY.roles[0] }] };
  assert.ok(activityProblems(same).includes("two distinct roles"));
  const noCard: Activity = { ...ACTIVITY, rounds: [{ cards: { host: both("H") } }] };
  assert.ok(activityProblems(noCard).some((p) => p.includes("a card for guest")));
  const halfObjective: Activity = { ...ACTIVITY, roles: [{ ...ACTIVITY.roles[0], objective: { de: "x", en: " " } }, ACTIVITY.roles[1]] };
  assert.ok(activityProblems(halfObjective).some((p) => p.includes("objective in both languages")));
  assert.ok(activityProblems(ACTIVITY, () => false).some((p) => p.includes("solo situation")));
});

test("the plan swaps roles round by round and covers both languages, so each person plays both roles in both", () => {
  const plan = steps(ACTIVITY, ["gsw-zh", "en"], "host");
  assert.deepEqual(plan, [
    { round: 0, language: "gsw-zh", role: "host" },
    { round: 1, language: "gsw-zh", role: "guest" },
    { round: 0, language: "en", role: "guest" },
    { round: 1, language: "en", role: "host" },
  ]);
  // The partner's plan is the mirror: at every step the other role, in the same language.
  const partner = steps(ACTIVITY, ["gsw-zh", "en"], "guest");
  plan.forEach((step, i) => {
    assert.equal(partner[i]!.language, step.language);
    assert.equal(partner[i]!.role, otherRole(ACTIVITY, step.role).id);
  });
  for (const lang of ["gsw-zh", "en"]) {
    assert.deepEqual(new Set(plan.filter((s) => s.language === lang).map((s) => s.role)), new Set(["host", "guest"]));
  }
  for (const round of [0, 1]) {
    assert.deepEqual(new Set(plan.filter((s) => s.round === round).map((s) => s.role)), new Set(["host", "guest"]), "each card is played from both sides");
  }
  assert.equal(cardAt(ACTIVITY, plan[1]!).en, "G2 (en)");
});

test("which language comes first is the pair's explicit choice", () => {
  assert.deepEqual(orderLanguages(["gsw-zh", "en"], "en"), ["en", "gsw-zh"]);
  assert.deepEqual(orderLanguages(["gsw-zh", "en"], null), ["gsw-zh", "en"]);
  assert.deepEqual(orderLanguages(["gsw-zh", "en"], "fr"), ["gsw-zh", "en"], "a language the pair does not exchange is not a choice");
  assert.equal(steps(ACTIVITY, orderLanguages(["gsw-zh", "en"], "en"), "host")[0]!.language, "en");
});

test("the pair's practice languages are what each learns and the other speaks, mine first", () => {
  const me = { speaks: [{ lang: "en", level: "native" as const }], learns: [{ lang: "gsw-zh", level: 1 as const }] };
  const them = { speaks: [{ lang: "gsw-zh", level: "native" as const }], learns: [{ lang: "en", level: 2 as const }] };
  assert.deepEqual(practiceLanguages(me, them), ["gsw-zh", "en"]);
  assert.deepEqual(practiceLanguages(them, me), ["en", "gsw-zh"]);
  // Nothing to exchange: no language, and the plan is still playable (solo rehearsal).
  assert.deepEqual(practiceLanguages(me, me), []);
  assert.deepEqual(steps(ACTIVITY, [], "host").map((s) => s.language), [null, null]);
});

test("a lesson starts the activities staged after it; the card is in the reader's explanation language", () => {
  assert.deepEqual(activitiesAt([ACTIVITY], "apero"), [ACTIVITY]);
  assert.deepEqual(activitiesAt([ACTIVITY], "neighbours"), []);
  assert.equal(explained(ACTIVITY.title, "gsw"), "Title (de)");
  assert.equal(explained(ACTIVITY.title, "fr"), "Title (en)");
});
