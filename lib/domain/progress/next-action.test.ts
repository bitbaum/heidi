import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { guidedPlan } from "../paths/guided-plan.ts";
import { ZURICH_PATHS } from "../../variety/packs/gsw-zh-guided.ts";
import { EMPTY_MODEL } from "../practice/model.ts";
import type { Step } from "./plan.ts";
import { effortOf, nextAction, sceneOf } from "./next-action.ts";

const scenes = {
  "at-work": { lesson: { focus: "understand" as const }, lines: [0, 1] },
  "coffee-break": { lesson: { focus: "respond" as const, after: "at-work" }, lines: [0, 1] },
  "team-meeting": { lesson: { focus: "transfer" as const, after: "coffee-break" }, lines: [0, 1] },
};
const profile = { at: "2026-12-15T00:00:00Z", reasons: ["work" as const], guidedPath: "work" };
const recommendation: Step = { why: { kind: "situation", ref: "apero", reason: "first", done: 0, of: 4, due: 0, area: "social" }, action: { kind: "run", scene: "apero" } };
const shaky: Step = { why: { kind: "shaky", ref: "bakery", lines: 3 }, action: { kind: "nail", drill: { kind: "scene", id: "bakery" } } as Step["action"] };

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

test("Home and Practice name the same step: both render the one card, from the one selector", () => {
  const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
  const home = read("../../../app/[locale]/_components/dashboard/dashboard.tsx");
  const practice = read("../../../app/[locale]/practice/page.tsx");
  for (const page of [home, practice]) assert.match(page, /<NextActionSection locale=\{locale\} \/>/);
  // The section passes no per-page input, and the card's choice is `nextAction` alone.
  const section = read("../../../app/[locale]/_components/next/next-action-section.tsx");
  assert.match(section, /export function NextActionSection\(\{ locale \}: \{ locale: Locale \}\)/);
  const card = read("../../../app/[locale]/_components/next/next-action-card.tsx");
  assert.match(card, /nextAction\(\{ guided, plan: knowledge, due:/);
  // The guided path's own card reads the same computation, so it cannot drift from the next action.
  assert.match(read("../../../app/[locale]/_components/profile/guided-path.tsx"), /guidedPlan\(\{/);
});
