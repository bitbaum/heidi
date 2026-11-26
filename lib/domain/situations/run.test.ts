import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { SCENES } from "../../situations/display.ts";
import { glossaryOf } from "../../variety/gloss.ts";
import { loadGlosses } from "../../variety/packs/glosses/index.ts";
import { NO_HISTORY } from "../practice/history.ts";
import { NO_MEMORY } from "../practice/memory.ts";
import { EMPTY_MODEL } from "../practice/model.ts";
import { recordAnswer, type Ledger } from "../practice/record.ts";
import { askableLines, strengthOf } from "../practice/situation-strength.ts";
import { PACK_ITEMS } from "../practice/published.ts";
import { tasksFrom } from "../speaking/tasks.ts";
import { nextSituation } from "./next.ts";
import { progressAcross, situationProgress } from "./progress.ts";
import {
  STEP_SECONDS,
  TURN_LINES,
  answerRun,
  beginRun,
  decodeRun,
  endRun,
  fullRun,
  ledgerItem,
  openRun,
  outcomesFor,
  planOfRun,
  planRun,
  resumeRun,
  runOver,
  runSeed,
  type LearnerState,
  type RunOutcome,
  type RunPlan,
  type RunStep,
  type StoredRun,
} from "./run.ts";
import { outlineOf } from "./scene.ts";
import { OUTLINES, RUN_SCENES, runScene } from "./scenes.ts";

const NOW = new Date("2026-11-25T10:00:00.000Z");
const FRESH: LearnerState = { model: EMPTY_MODEL, memory: NO_MEMORY, now: NOW };
const EMPTY: Ledger = { history: NO_HISTORY, model: EMPTY_MODEL, memory: NO_MEMORY };
const handover = runScene("handover")!;

/** Every string a step puts in front of the learner. */
function shown(step: RunStep): string[] {
  if (step.kind === "replay") return step.lines.map((l) => l.target);
  if (step.kind === "speak") return [step.task.meaning, step.task.model];
  if (step.kind === "build") return [step.item.prompt, step.item.answer, ...step.item.words, ...step.item.extra, ...(step.after ? [step.after.said] : [])];
  const q = step.question;
  const asked = !q ? [] : q.kind === "verify" ? [q.said, q.meaning, q.truth] : [q.said ?? "", ...q.options];
  return [step.said, step.reveal.german, ...asked];
}

/** Walk a whole run the way the screen would: answer, record in the ledger, move on. */
function walk(plan: RunPlan, outcomeOf: (step: RunStep, i: number) => RunOutcome, from: Ledger = EMPTY, start = NOW) {
  let run = beginRun(plan, start);
  let ledger = from;
  for (const [i, step] of plan.steps.entries()) {
    const at = new Date(start.getTime() + (i + 1) * 10_000);
    const outcome = outcomeOf(step, i);
    const item = ledgerItem(step);
    if (item && outcome !== "done") {
      const recorded = recordAnswer(ledger, { item, outcome, first: true, kind: "taught" }, at);
      ledger = { history: recorded.history ?? ledger.history, model: recorded.model ?? ledger.model, memory: recorded.memory ?? ledger.memory };
    }
    run = answerRun(run, outcome, at);
  }
  return { run, ledger, at: new Date(start.getTime() + (plan.steps.length + 1) * 10_000) };
}

const allRight = (step: RunStep): RunOutcome => (ledgerItem(step) ? "right" : "done");

describe("the guided run of one situation", () => {
  for (const scene of RUN_SCENES) {
    test(`${scene.id}: follow in the order it is said, then your turn, then the replay`, () => {
      const plan = planRun(scene, FRESH);
      const kinds = plan.steps.map((s) => s.kind);
      const order = ["follow", "build", "speak", "replay"];
      assert.deepEqual([...kinds].sort((a, b) => order.indexOf(a) - order.indexOf(b)), kinds, "the parts are out of order");
      assert.equal(kinds.at(-1), "replay");
      assert.equal(kinds.filter((k) => k === "replay").length, 1);

      // Every heard line once, alone, in pack order — asked or read.
      const follow = plan.steps.filter((s) => s.kind === "follow");
      const heard = scene.lines.filter((l) => l.direction === "hear").map((l) => l.index);
      assert.deepEqual(follow.map((s) => s.line), heard);
      for (const step of follow) {
        assert.equal(step.said, scene.lines[step.line]!.target);
        assert.equal(step.reveal.german, scene.lines[step.line]!.bridge);
        assert.equal(step.question === null, step.readOnly !== undefined, "a line without a question says why");
      }

      // Your turn: at most two lines built, at most two said, all of them the learner's own.
      const turn = plan.steps.filter((s) => s.kind === "build" || s.kind === "speak");
      assert.ok(turn.filter((s) => s.kind === "build").length <= TURN_LINES);
      assert.ok(turn.filter((s) => s.kind === "speak").length <= TURN_LINES);
      for (const step of turn) assert.equal(scene.lines[step.line]!.direction, "say");

      // The replay is the whole scene, in order.
      const replay = plan.steps.at(-1)!;
      assert.ok(replay.kind === "replay");
      assert.deepEqual(replay.lines.map((l) => l.target), scene.lines.map((l) => l.target));
      const before = new Set(plan.steps.slice(0, -1).map((s) => (s.kind === "replay" ? -1 : s.line)));
      for (const l of replay.lines) assert.equal(l.met, before.has(l.index), `line ${l.index}`);

      assert.equal(new Set(plan.steps.map((s) => s.id)).size, plan.steps.length, "two steps share an id");
    });

    test(`${scene.id}: nothing in it comes from another scene`, () => {
      // THE REGRESSION. "Practise the handover" asked about a line from the
      // till. Everything a run shows is this scene's own line or its German,
      // or the meanings written for a question about one of its lines.
      const own = new Set(scene.lines.flatMap((l) => [l.target, l.bridge]));
      const foreign = new Set(
        RUN_SCENES.filter((s) => s.id !== scene.id).flatMap((s) => s.lines.flatMap((l) => [l.target, l.bridge])).filter((text) => !own.has(text)),
      );
      for (const seed of ["a", "b", "c"]) {
        for (const step of planRun(scene, { ...FRESH, seed }).steps) {
          const item = ledgerItem(step);
          if (item) assert.ok(item.source.kind === "situation" && item.source.scene === scene.id, `${step.id} is asked about ${JSON.stringify(item.source)}`);
          if (step.kind === "speak") assert.equal(step.task.scene, scene.id);
          for (const text of shown(step)) assert.ok(!foreign.has(text), `${step.id} shows «${text}», a line of another scene`);
        }
      }
    });

    test(`${scene.id}: recognition only while following, and nothing is typed anywhere`, () => {
      for (const step of planRun(scene, FRESH).steps) {
        const item = ledgerItem(step);
        if (!item) continue;
        assert.equal(item.marking, "objective", `${step.id} is self-marked`);
        if (step.kind === "follow") assert.ok(["gist", "clock", "verify"].includes(item.kind), `${step.id} asks a ${item.kind}`);
        else assert.equal(item.kind, "build");
        assert.ok(!["translate", "cloze", "recall", "card", "transform", "reply"].includes(item.kind));
      }
    });

    test(`${scene.id}: about five minutes`, () => {
      const { minutes } = planRun(scene, FRESH).brief;
      assert.ok(minutes >= 3 && minutes <= 7, `${minutes} minutes`);
    });
  }

  test("the brief says what the run holds, and whether anybody who speaks the variety has read it", () => {
    const plan = planRun(handover, FRESH);
    assert.deepEqual(
      { ...plan.brief, minutes: 0 },
      { scene: "handover", lines: 20, hear: 17, say: 3, askable: 17, minutes: 0, review: { state: "none", reviewed: 0, total: 20 } },
    );
    const seconds = 17 * STEP_SECONDS.follow + 2 * STEP_SECONDS.build + 2 * STEP_SECONDS.speak + 20 * STEP_SECONDS.replayLine;
    assert.equal(plan.brief.minutes, Math.round(seconds / 60));
  });

  test("the same learner, scene and seed give the same run; the seed chooses among a line's questions", () => {
    assert.deepEqual(planRun(handover, FRESH), planRun(handover, FRESH));
    assert.equal(planRun(handover, FRESH).seed, "handover:0");
    assert.equal(runSeed(handover, { ...EMPTY_MODEL, scenes: { handover: { asked: 19, missed: 2 } } }), "handover:19");

    // A learner who has met every line: a line with two questions is asked either, by the seed.
    const { ledger } = walk(planRun(handover, FRESH), allRight);
    const met: LearnerState = { model: ledger.model, memory: ledger.memory, now: NOW };
    const ids = (seed: string) => planRun(handover, { ...met, seed }).steps.map((s) => s.id).join(" ");
    assert.equal(ids("x"), ids("x"));
    assert.ok(new Set(["a", "b", "c", "d", "e", "f"].map(ids)).size > 1, "the seed changes nothing");
  });

  test("a line met for the first time gets its written question, where it has one", () => {
    for (const scene of RUN_SCENES) {
      const first = planRun(scene, FRESH);
      for (const { line, items } of scene.follow) {
        if (!items.some((i) => i.kind !== "verify")) continue;
        const step = first.steps.find((s) => s.kind === "follow" && s.line === line)!;
        assert.ok(step.kind === "follow" && step.question && step.question.kind !== "verify", `${scene.id}:${line} opened with «Stimmt das?»`);
      }
    }
  });

  test("your turn is the lines least asked so far, so a second run moves on to other lines", () => {
    const care = runScene("morning-care")!;
    const first = planRun(care, FRESH);
    const built = (plan: RunPlan) => plan.steps.filter((s) => s.kind === "build").map((s) => s.line);
    const { ledger } = walk(first, allRight);
    const second = planRun(care, { model: ledger.model, memory: ledger.memory, now: NOW });
    assert.equal(built(first).length, TURN_LINES);
    assert.ok(built(second).every((line) => !built(first).includes(line)), `${built(first)} then ${built(second)}`);
    // What is built is also what is said aloud, and the speaking list for the scene holds it.
    const spoken = first.steps.filter((s) => s.kind === "speak");
    assert.deepEqual(spoken.map((s) => s.line), built(first));
    const tasks = tasksFrom(SCENES, care.id);
    for (const step of spoken) assert.ok(step.kind === "speak" && tasks.some((t) => t.id === step.task.id));
  });

  test("a built line that replies to a heard one carries the line it replies to", () => {
    const pairs = RUN_SCENES.flatMap((scene) =>
      ["a", "b", "c", "d"].flatMap((seed) => planRun(scene, { ...FRESH, seed }).steps.filter((s) => s.kind === "build" && s.after)),
    );
    for (const step of pairs) assert.ok(step.kind === "build" && step.after && step.after.line !== step.line);
    const morning = planOfRun(runScene("morning-care")!, { scene: "morning-care", seed: "s", steps: ["build:19"], at: 0, answers: [], startedAt: NOW.toISOString(), savedAt: NOW.toISOString() })!;
    const step = morning.steps[0]!;
    assert.ok(step.kind === "build");
    assert.deepEqual(step.after, { line: 18, said: "Wo isch mini Brülle?" });
  });

  test("after the answer: the German, and the learner's own language when it has the line", async () => {
    const glossary = glossaryOf((await loadGlosses("gsw-zh", "en"))!);
    const reveal = (state: Partial<LearnerState>) => {
      const step = planRun(handover, { ...FRESH, ...state }).steps[0]!;
      assert.ok(step.kind === "follow");
      return step.reveal;
    };
    const german = "Sie hat die Nacht gut geschlafen.";
    assert.deepEqual(reveal({}), { german, shown: { bridge: german } });
    const gloss = glossary[german];
    assert.ok(gloss, "the English gloss set does not have the handover's first line");
    assert.deepEqual(reveal({ glossary }), { german, gloss, shown: { bridge: german } });
    assert.deepEqual(reveal({ glossary, bridge: "some" }).shown, { bridge: german, gloss });
    assert.deepEqual(reveal({ glossary, bridge: "none" }).shown, { gloss }, "a learner with no German is shown their own language");
    // A written question's listening cue rides along; «Stimmt das?» has none.
    const cued = RUN_SCENES.flatMap((s) => planRun(s, FRESH).steps).filter((s) => s.kind === "follow" && s.reveal.listen);
    assert.ok(cued.length > 10);
  });

  test("which scenes give a full run, and what the rest fall short by", () => {
    const short = RUN_SCENES.map((scene) => planRun(scene, FRESH)).filter((plan) => !fullRun(plan));
    assert.deepEqual(
      short.map((plan) => [plan.scene, plan.shortfall]),
      // «Gänd Sie mer no ächli Brot?» is the only question a resident asks at
      // the table: every wrong meaning the scene could offer is a statement.
      [["meals", [{ kind: "read-only", lines: [15] }]]],
    );
    const meals = runScene("meals")!;
    assert.deepEqual(meals.readOnly, [{ line: 15, why: "weak" }]);
    assert.equal(outlineOf(meals).askable.length, 8);
    for (const scene of RUN_SCENES) assert.ok(scene.follow.length >= 8 && scene.build.length >= TURN_LINES, scene.id);
  });

  test("a scene with one line to say, or none to ask, says so instead of padding", () => {
    const thin = { ...handover, build: handover.build.slice(0, 1), speak: [], follow: handover.follow.slice(1), readOnly: [{ line: 0, why: "weak" as const }] };
    const plan = planRun(thin, FRESH);
    assert.deepEqual(plan.shortfall, [
      { kind: "read-only", lines: [0] },
      { kind: "build", have: 1, want: 2 },
      { kind: "speak", have: 0, want: 2 },
    ]);
    const first = plan.steps[0]!;
    assert.ok(first.kind === "follow" && first.question === null && first.readOnly === "weak");
    assert.equal(ledgerItem(first), null);
    assert.deepEqual(outcomesFor(first), ["done", "skipped"]);
    assert.deepEqual(outcomesFor(plan.steps[1]!), ["right", "wrong", "skipped"]);
    assert.equal(plan.brief.askable, 16);
  });
});

describe("a run left half way", () => {
  const plan = planRun(handover, FRESH);

  test("is picked up at the same step of the same run, though the learner's state has moved on", () => {
    let run = beginRun(plan, NOW);
    let ledger = EMPTY;
    for (let i = 0; i < 5; i++) {
      const step = plan.steps[i]!;
      const recorded = recordAnswer(ledger, { item: ledgerItem(step)!, outcome: i === 2 ? "wrong" : "right", first: true, kind: "taught" }, NOW);
      ledger = { history: recorded.history!, model: recorded.model!, memory: recorded.memory! };
      run = answerRun(run, i === 2 ? "wrong" : "right", NOW);
    }
    const stored = decodeRun(JSON.stringify(run));
    assert.deepEqual(stored, run);

    const later = new Date(NOW.getTime() + 60 * 60 * 1000);
    const back = resumeRun(handover, stored, { now: later });
    assert.ok(back);
    assert.equal(back.run.at, 5);
    assert.deepEqual(back.plan, plan, "the run that comes back is not the run that was left");
    // Planning afresh from the moved-on state would NOT be the same run: that is why the ids are stored.
    assert.notEqual(planRun(handover, { model: ledger.model, memory: ledger.memory, now: later }).seed, plan.seed);

    const opened = openRun(handover, stored, { model: ledger.model, memory: ledger.memory, now: later });
    assert.equal(opened.resumed, true);
    assert.deepEqual(opened.plan.steps.map((s) => s.id), run.steps);
  });

  test("is not offered again once finished, after twelve hours, for another scene, or when a step is gone", () => {
    const run = answerRun(beginRun(plan, NOW), "right", NOW);
    assert.ok(resumeRun(handover, run, { now: NOW }));
    assert.equal(resumeRun(handover, null, { now: NOW }), null);
    assert.equal(resumeRun(handover, run, { now: new Date(NOW.getTime() + 13 * 60 * 60 * 1000) }), null);
    assert.equal(resumeRun(runScene("meals")!, run, { now: NOW }), null);
    assert.equal(resumeRun(handover, { ...run, steps: [...run.steps.slice(0, -1), "follow:0:gist:removed"] }, { now: NOW }), null);
    assert.equal(resumeRun(handover, { ...run, steps: [...run.steps.slice(0, -1), "follow:9:-"] }, { now: NOW }), null, "line 9 is said, not heard");

    const done = walk(plan, allRight).run;
    assert.equal(runOver(done), true);
    assert.equal(resumeRun(handover, done, { now: NOW }), null);
    assert.deepEqual(answerRun(done, "right", NOW), done, "a finished run takes no more answers");
    const fresh = openRun(handover, done, FRESH);
    assert.equal(fresh.resumed, false);
    assert.equal(fresh.run.at, 0);
  });

  test("a record that is not a place in a run is refused", () => {
    const run = answerRun(beginRun(plan, NOW), "right", NOW);
    const bad = (change: Partial<Record<keyof StoredRun, unknown>>) => decodeRun(JSON.stringify({ ...run, ...change }));
    assert.deepEqual(bad({}), run);
    assert.equal(bad({ at: 3 }), null);
    assert.equal(bad({ at: -1 }), null);
    assert.equal(bad({ steps: [run.steps[0], run.steps[0]] }), null);
    assert.equal(bad({ savedAt: "yesterday" }), null);
    assert.equal(bad({ scene: "" }), null);
    assert.equal(bad({ answers: [{ step: run.steps[1], outcome: "right" }] }), null);
    assert.equal(decodeRun("[]"), null);
    assert.equal(decodeRun("not json"), null);
  });
});

describe("one ledger: a run's answers are practice answers", () => {
  const plan = planRun(handover, FRESH);
  const outline = outlineOf(handover);

  test("the scene stops reading «not yet started» with the first answer", () => {
    assert.equal(situationProgress(outline, EMPTY, NOW).state, "new");
    const step = plan.steps[0]!;
    const recorded = recordAnswer(EMPTY, { item: ledgerItem(step)!, outcome: "right", first: true, kind: "taught" }, NOW);
    const after = situationProgress(outline, { model: recorded.model!, memory: recorded.memory! }, NOW);
    assert.equal(after.state, "started");
    assert.equal(after.followed, 1);
    assert.equal(after.total, 17);
  });

  test("a whole run, all followed, reads «followed 17 of 17» — where the slower claim still says nothing", () => {
    const { ledger, at } = walk(plan, allRight);
    const progress = situationProgress(outline, ledger, at);
    assert.deepEqual(
      { state: progress.state, followed: progress.followed, total: progress.total, revisit: progress.revisit, open: progress.open },
      { state: "followed", followed: 17, total: 17, revisit: [], open: [] },
    );
    // `strengthOf` waits for a second asking before a line counts, by design.
    // That is the "does it hold" claim; this is "where am I". Same traces.
    const strength = strengthOf("handover", ledger.model, askableLines(PACK_ITEMS).get("handover")!);
    assert.equal(strength.standing, "new");
    assert.equal(strength.held, 0);
    // Nothing was recorded anywhere but the practice model and memory.
    assert.equal(ledger.model.scenes.handover!.asked, 17 + TURN_LINES);
    assert.equal(Object.keys(ledger.memory).length, 17 + TURN_LINES);
  });

  test("the ending: followed x of y, the lines to look at again, one next situation, when to come back", () => {
    const missed = new Set([3, 14]);
    const { run, ledger, at } = walk(plan, (step) =>
      step.kind === "follow" ? (missed.has(step.line) ? "wrong" : step.line === 6 ? "skipped" : "right") : step.kind === "build" ? "right" : step.kind === "speak" ? (step.line === 9 ? "done" : "skipped") : "done",
    );
    const all = progressAcross(OUTLINES, ledger, at);
    const progress = all.find((p) => p.scene === "handover")!;
    const next = nextSituation({ reason: "care", situations: [] }, all, null, { after: "handover" });
    const ending = endRun(plan, run, { progress, next, memory: ledger.memory, now: at });

    assert.equal(ending.followed, 14);
    assert.equal(ending.of, 17);
    assert.deepEqual(ending.revisit.map((r) => r.line), [3, 6, 14]);
    assert.deepEqual(ending.revisit[0], { line: 3, said: "D Frau Keller hät geschter fascht nüüt gesse.", german: "Frau Keller hat gestern fast nichts gegessen." });
    assert.deepEqual(ending.built, { right: 2, of: 2 });
    assert.equal(ending.spoken, 1);
    assert.equal(ending.progress.state, "started");
    assert.deepEqual(ending.progress.revisit, [3, 14], "a skipped line was not asked, so it is open, not missed");
    assert.deepEqual(ending.progress.open, [6]);
    assert.deepEqual(ending.next, { scene: "morning-care", why: "reason", state: "new" });
    assert.equal(ending.comeBack?.days, 1);
    assert.ok(ending.comeBack!.at > at.getTime());
  });

  test("an unfinished run reports only what was answered, and promises no date before anything is recorded", () => {
    const run = beginRun(plan, NOW);
    const ending = endRun(plan, run, { progress: situationProgress(outline, EMPTY, NOW), next: null, memory: NO_MEMORY, now: NOW });
    assert.deepEqual({ followed: ending.followed, of: ending.of, revisit: ending.revisit, comeBack: ending.comeBack }, { followed: 0, of: 17, revisit: [], comeBack: null });
  });
});
