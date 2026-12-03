import { test } from "node:test";
import assert from "node:assert/strict";
import { EMPTY_MODEL } from "../practice/model.ts";
import { NO_MEMORY, type Memory } from "../practice/memory.ts";
import { subjectOf } from "../practice/subject.ts";
import { beginRun, decodeRun, ledgerItem, planOfRun, planRun, type FollowStep } from "./run.ts";
import { runScene } from "./scenes.ts";

const NOW = new Date(2026, 11, 3, 12, 0);
const apero = runScene("apero")!;
const learner = { model: EMPTY_MODEL, memory: NO_MEMORY as Memory, now: NOW, part: 0 };

const asked = (plan: ReturnType<typeof planRun>) =>
  plan.steps.filter((s): s is FollowStep => s.kind === "follow" && s.question !== null);

test("a line answered right today is read in a run, not asked again", () => {
  const before = planRun(apero, learner);
  const first = asked(before)[0]!;
  const known = new Set([subjectOf(first.question!)]);
  const after = planRun(apero, { ...learner, knownToday: known });
  const step = after.steps.find((s) => s.kind === "follow" && s.line === first.line) as FollowStep;
  assert.equal(step.question, null);
  assert.equal(step.readOnly, "known");
  assert.equal(asked(after).length, asked(before).length - 1);
  // It is no shortfall: the line could be asked, it just is not today.
  assert.deepEqual(after.shortfall, before.shortfall);
});

test("a line whose review is due today is asked all the same", () => {
  const first = asked(planRun(apero, learner))[0]!;
  const memory: Memory = { [first.question!.id]: { step: 1, due: NOW.getTime() - 1000, seen: NOW.getTime() - 86_400_000, lapses: 0 } };
  const after = planRun(apero, { ...learner, memory, knownToday: new Set([subjectOf(first.question!)]) });
  const step = after.steps.find((s) => s.kind === "follow" && s.line === first.line) as FollowStep;
  assert.notEqual(step.question, null);
});

test("a line to build that is known today gives its turn to one that is not", () => {
  const before = planRun(apero, learner);
  const builds = before.steps.filter((s) => s.kind === "build");
  assert.ok(builds.length > 0);
  const known = new Set(builds.map((s) => subjectOf(ledgerItem(s)!)));
  const after = planRun(apero, { ...learner, knownToday: known });
  const lines = after.steps.filter((s) => s.kind === "build").map((s) => s.line);
  const spare = apero.build.filter((b) => !known.has(subjectOf(b))).length;
  if (spare > 0) assert.ok(lines.some((line) => !builds.some((b) => b.line === line)), "another line is built");
  assert.deepEqual(lines, [...lines].sort((a, b) => a - b), "in the order they are said");
});

test("a run with read lines is stored and picked up again as it was", () => {
  const first = asked(planRun(apero, learner))[0]!;
  const plan = planRun(apero, { ...learner, knownToday: new Set([subjectOf(first.question!)]) });
  const stored = decodeRun(JSON.stringify(beginRun(plan, NOW)))!;
  const back = planOfRun(apero, stored)!;
  assert.deepEqual(back.steps.map((s) => s.id), plan.steps.map((s) => s.id));
  const step = back.steps.find((s) => s.kind === "follow" && s.line === first.line) as FollowStep;
  assert.equal(step.readOnly, "known");
});
