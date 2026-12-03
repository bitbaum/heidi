import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { NO_MEMORY, type Memory } from "../practice/memory.ts";
import { EMPTY_MODEL, lineKey, type LearnerModel, type Trace } from "../practice/model.ts";
import { PACK_ITEMS } from "../practice/published.ts";
import { askableLines, strengthOf } from "../practice/situation-strength.ts";
import { followedLine, progressAcross, situationProgress, SITUATION_STATES } from "./progress.ts";
import type { SceneOutline } from "./scene.ts";
import { OUTLINES } from "./scenes.ts";

const NOW = new Date("2026-11-25T10:00:00.000Z");
const DAY = 86_400_000;

const DESK: SceneOutline = {
  id: "desk",
  domain: "everyday",
  reasons: ["everyday"],
  lines: 5,
  hear: 3,
  say: 2,
  askable: [
    { line: 0, ids: ["gist:desk-0", "verify:desk:0"] },
    { line: 2, ids: ["verify:desk:2"] },
    { line: 3, ids: ["verify:desk:3"] },
  ],
  parts: [{ from: 0, to: 4 }],
};

const model = (lines: Record<number, Trace>, scene?: Trace): LearnerModel => ({
  ...EMPTY_MODEL,
  lines: Object.fromEntries(Object.entries(lines).map(([line, trace]) => [lineKey("desk", Number(line)), trace])),
  scenes: scene ? { desk: scene } : {},
});
const card = (due: number) => ({ step: 0, due, seen: NOW.getTime() - DAY, lapses: 0 });
const at = (lines: Record<number, Trace>, memory: Memory = NO_MEMORY, scene?: Trace) =>
  situationProgress(DESK, { model: model(lines, scene), memory }, NOW);

describe("how far a learner is in one situation", () => {
  test("a line is followed from its first right answer, and not while it is missed more than one time in three", () => {
    assert.equal(followedLine(undefined), false);
    assert.equal(followedLine({ asked: 0, missed: 0 }), false);
    assert.equal(followedLine({ asked: 1, missed: 0 }), true);
    assert.equal(followedLine({ asked: 1, missed: 1 }), false);
    assert.equal(followedLine({ asked: 2, missed: 1 }), false);
    assert.equal(followedLine({ asked: 3, missed: 1 }), true);
  });

  test("new, started, followed, due", () => {
    assert.deepEqual(at({}), {
      scene: "desk", domain: "everyday", reasons: ["everyday"],
      state: "new", followed: 0, total: 3, met: 0, revisit: [], open: [0, 2, 3], due: 0, dueAt: null,
    });

    const started = at({ 0: { asked: 1, missed: 0 }, 2: { asked: 1, missed: 1 } });
    assert.deepEqual(
      { state: started.state, followed: started.followed, met: started.met, revisit: started.revisit, open: started.open },
      { state: "started", followed: 1, met: 2, revisit: [2], open: [3] },
    );

    const all = { 0: { asked: 1, missed: 0 }, 2: { asked: 3, missed: 1 }, 3: { asked: 1, missed: 0 } };
    const tomorrow = NOW.getTime() + DAY;
    const followed = at(all, { "verify:desk:2": card(tomorrow), "gist:desk-0": card(tomorrow + DAY) });
    assert.deepEqual({ state: followed.state, followed: followed.followed, due: followed.due, dueAt: followed.dueAt }, { state: "followed", followed: 3, due: 0, dueAt: tomorrow });

    const due = at(all, { "verify:desk:2": card(NOW.getTime() - 1), "gist:desk-0": card(tomorrow) });
    assert.deepEqual({ state: due.state, due: due.due, dueAt: due.dueAt }, { state: "due", due: 1, dueAt: tomorrow });
  });

  test("something due does not make a half-followed situation «due»: it is still being started", () => {
    const half = at({ 0: { asked: 1, missed: 0 } }, { "gist:desk-0": card(NOW.getTime() - 1) });
    assert.equal(half.state, "started");
    assert.equal(half.due, 1);
  });

  test("a situation practised only by its other questions has been started, though no heard line is counted yet", () => {
    // A passage with gaps, or a line built: the scene was asked, no single heard line was.
    const touched = at({}, NO_MEMORY, { asked: 2, missed: 0 });
    assert.deepEqual({ state: touched.state, followed: touched.followed, met: touched.met }, { state: "started", followed: 0, met: 0 });
  });

  test("a situation with nothing to ask is never «followed»", () => {
    const empty = situationProgress({ ...DESK, askable: [] }, { model: model({}, { asked: 4, missed: 0 }), memory: NO_MEMORY }, NOW);
    assert.equal(empty.state, "started");
    assert.equal(empty.total, 0);
    assert.equal(situationProgress({ ...DESK, askable: [] }, { model: EMPTY_MODEL, memory: NO_MEMORY }, NOW).state, "new");
  });

  test("it agrees with the slower claim: a situation that holds was followed first", () => {
    // Both read `model.lines`. Whatever `strengthOf` calls held, this calls followed.
    const askable = askableLines(PACK_ITEMS);
    for (const outline of OUTLINES) {
      const lines = Object.fromEntries(
        outline.askable.map(({ line }, i) => [lineKey(outline.id, line), { asked: 2 + (i % 2), missed: i % 3 === 0 ? 1 : 0 }]),
      );
      const m = { ...EMPTY_MODEL, lines, scenes: { [outline.id]: { asked: 40, missed: 5 } } };
      const progress = situationProgress(outline, { model: m, memory: NO_MEMORY }, NOW);
      const strength = strengthOf(outline.id, m, askable.get(outline.id)!);
      assert.ok(progress.followed >= strength.held, `${outline.id}: ${strength.held} held, ${progress.followed} followed`);
      if (strength.standing !== "new") assert.notEqual(progress.state, "new");
    }
  });

  test("every scene of the build has heard lines to count against, and starts new", () => {
    const all = progressAcross(OUTLINES, { model: EMPTY_MODEL, memory: NO_MEMORY }, NOW);
    assert.equal(all.length, OUTLINES.length);
    for (const p of all) {
      assert.equal(p.state, "new");
      // Lines read off their German are read, not asked (the standard, 2026-12-03): a scene of plain lines has fewer to count.
      assert.ok(p.total >= 3, `${p.scene} has ${p.total} lines to follow`);
      assert.ok(SITUATION_STATES.includes(p.state));
    }
    for (const outline of OUTLINES) {
      assert.ok(outline.askable.length <= outline.hear);
      assert.equal(outline.hear + outline.say, outline.lines);
    }
  });
});
