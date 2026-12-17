import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { guidedPlan } from "../paths/guided-plan.ts";
import { ZURICH_PATHS } from "../../variety/packs/gsw-zh-guided.ts";
import { EMPTY_MODEL } from "../practice/model.ts";
import type { Step } from "./plan.ts";
import { effortOf, lastAnswered, nextAcrossCourses, nextAction, sceneOf } from "./next-action.ts";
import { initialChoice, withPaired } from "../../course/choice.ts";

const scenes = {
  "at-work": { lesson: { focus: "understand" as const }, lines: [0, 1] },
  "coffee-break": { lesson: { focus: "respond" as const, after: "at-work" }, lines: [0, 1] },
  "team-meeting": { lesson: { focus: "transfer" as const, after: "coffee-break" }, lines: [0, 1] },
};
const profile = { at: "2026-12-15T00:00:00Z", reasons: ["work" as const], guidedPath: "work" };
const recommendation: Step = { why: { kind: "situation", ref: "apero", reason: "first", done: 0, of: 4, due: 0, area: "social" }, action: { kind: "run", scene: "apero" } };
const shaky: Step = { why: { kind: "shaky", ref: "bakery", lines: 3 }, action: { kind: "nail", drill: { key: "scene", id: "bakery" } } };

function guided(extra: Partial<Parameters<typeof guidedPlan>[0]> = {}) {
  return guidedPlan({ paths: ZURICH_PATHS, course: "gsw-zh", profile, model: EMPTY_MODEL, scenes, ...extra });
}

test("the chosen guided path wins over the plan, which used to ignore it (L01)", () => {
  const action = nextAction({ guided: guided(), plan: { next: recommendation }, due: 4 });
  assert.equal(action.kind, "lesson");
  assert.equal(sceneOf(action), "at-work");
});

test("what was left half way comes first; what wobbles comes before anything new", () => {
  const run = guided({ run: { scene: "coffee-break", savedAt: 2 } });
  assert.deepEqual(nextAction({ guided: run, plan: { next: shaky }, due: 4 }), { kind: "resume-run", scene: "coffee-break" });
  const sitting = guided({ sitting: { of: (id) => id === "team-meeting", savedAt: 1 } });
  assert.deepEqual(nextAction({ guided: sitting, plan: null, due: 0 }), { kind: "resume-sitting", scene: "team-meeting" });
  assert.equal(sceneOf(nextAction({ guided: guided(), plan: { next: shaky }, due: 0 })), "bakery");
});

test("without a path the plan names the step; then reviews; then a round: never nothing", () => {
  assert.deepEqual(nextAction({ guided: null, plan: { next: recommendation }, due: 4 }), { kind: "step", step: recommendation });
  assert.deepEqual(nextAction({ guided: null, plan: { next: null }, due: 4 }), { kind: "review", due: 4 });
  assert.deepEqual(nextAction({ guided: null, plan: null, due: 0 }), { kind: "round" });
});

test("minutes come from the learner's own pace, and are not claimed without enough of it", () => {
  assert.deepEqual(effortOf(8, {}), { questions: 8, minutes: null });
  const stat = { seen: 20, ms: 20 * 15_000 } as never;
  assert.deepEqual(effortOf(8, { a: stat }), { questions: 8, minutes: 2 });
});

test("Home and Practice cannot name different steps: Home renders the one card, Practice only the path it reads from", () => {
  const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
  const home = read("../../../app/[locale]/_components/dashboard/dashboard.tsx");
  const practice = read("../../../app/[locale]/practice/page.tsx");
  assert.match(home, /<NextActionSection locale=\{locale\} \/>/);
  // /practice opens on its round; its next lesson is the path list's, from the
  // same `guidedPlan` (below). A card there repeated that lesson with a second
  // filled button (walked 2026-12-16).
  assert.doesNotMatch(practice, /<NextActionSection/);
  assert.match(practice, /<GuidedPathSection /);
  // The section passes no per-page input, and the card's choice is `nextAction` alone.
  const section = read("../../../app/[locale]/_components/next/next-action-section.tsx");
  assert.match(section, /export (?:async )?function NextActionSection\(\{ locale \}: \{ locale: Locale \}\)/);
  const card = read("../../../app/[locale]/_components/next/next-action-card.tsx");
  assert.match(card, /nextAction\(\{ guided, plan: knowledge, due:/);
  // The guided path's own card reads the same computation, so it cannot drift from the next action.
  assert.match(read("../../../app/[locale]/_components/profile/guided-path.tsx"), /guidedPlan\(\{/);
});

test("A06 off: the card's one action is unchanged and unlabelled, whatever the stored choice says", () => {
  const action = nextAction({ guided: null, plan: null, due: 3 });
  const paired = withPaired(initialChoice("gsw-zh"), true);
  assert.deepEqual(nextAcrossCourses({ multi: false, choice: paired, here: "gsw-zh", action }), { kind: "here", course: null, action });
  assert.deepEqual(nextAcrossCourses({ multi: false, choice: null, here: "gsw-zh", action }), { kind: "here", course: null, action });
});

test("A06 on: ONE next activity, labelled with its course, from the course practised least recently; another course opens its own progress", () => {
  const action = nextAction({ guided: null, plan: null, due: 3 });
  const alone = initialChoice("gsw-zh");
  assert.deepEqual(nextAcrossCourses({ multi: true, choice: alone, here: "gsw-zh", action }), { kind: "here", course: "gsw-zh", action });
  const paired = withPaired(alone, true);
  // Zurich German practised just now, Standard German never: Standard German is suggested, as a way back into that course.
  const recent = { "gsw-zh": "2026-12-15T09:00:00.000Z" };
  assert.deepEqual(nextAcrossCourses({ multi: true, choice: paired, here: "gsw-zh", action, lastPractised: recent }), { kind: "course", course: "de-ch" });
  // Standard German practised more recently: back to this page's own step, labelled.
  const both = { "gsw-zh": "2026-12-14T09:00:00.000Z", "de-ch": "2026-12-15T09:00:00.000Z" };
  assert.deepEqual(nextAcrossCourses({ multi: true, choice: paired, here: "gsw-zh", action, lastPractised: both }), { kind: "here", course: "gsw-zh", action });
  // A learner whose first course is another one is sent back to it: its progress, not this course's step.
  assert.deepEqual(nextAcrossCourses({ multi: true, choice: initialChoice("de-ch"), here: "gsw-zh", action }), { kind: "course", course: "de-ch" });
});

test("A06: when a course was last answered in is read from its own stats", () => {
  assert.equal(lastAnswered(null), undefined);
  assert.equal(lastAnswered({}), undefined);
  const stat = (at: number) => ({ seen: 1, right: 1, typed: 0, ms: 0, at });
  assert.equal(lastAnswered({ a: stat(Date.UTC(2026, 11, 1)), b: stat(Date.UTC(2026, 11, 3)) }), "2026-12-03T00:00:00.000Z");
});

test("A06: Home's card reads the switch on the server and passes nothing when it is off", () => {
  const section = readFileSync(new URL("../../../app/[locale]/_components/next/next-action-section.tsx", import.meta.url), "utf8");
  // The switch, or this device's preview pass: the request's access (`requestAccess`, lib/course/request.ts).
  assert.match(section, /await requestAccess\(\)/);
  assert.match(section, /access\.multi\s*\?/);
  assert.match(section, /multi=\{multi\}/);
});
