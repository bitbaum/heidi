import { test } from "node:test";
import assert from "node:assert/strict";
import { TURN_START, turn, turnLines, turnOutcome, type TurnEvent, type TurnState } from "./turn-loop.ts";

const run = (...events: TurnEvent[]): TurnState => events.reduce(turn, TURN_START);
const said = (verdict: "same" | "partly" | "nothing", text = "Gut, das mache ich"): TurnEvent[] => [{ kind: "record" }, { kind: "taken", usable: true }, { kind: "heard", text, verdict }];

test("a caught turn: recorded, checked for meaning, answered aloud, done without a score", () => {
  const reply = run(...said("same"));
  assert.deepEqual(reply, { at: "reply", attempts: 1, heard: "Gut, das mache ich", playing: true });
  const done = turn(turn(reply, { kind: "ended" }), { kind: "next" });
  assert.equal(turnOutcome(done), "done");
});

test("«I didn't catch that» keeps the task and gives no score, whatever the cause", () => {
  for (const [events, why] of [
    [[{ kind: "record" }, { kind: "taken", usable: false }], "take"],
    [said("partly"), "meaning"],
    [said("nothing", ""), "meaning"],
    [[{ kind: "record" }, { kind: "taken", usable: true }, { kind: "failed" }], "network"],
  ] as [TurnEvent[], string][]) {
    const missed = run(...events);
    assert.equal(missed.at, "missed");
    assert.equal(missed.at === "missed" && missed.why, why);
    assert.equal(turnOutcome(missed), null, "not over: the task is still there");
    for (const key of Object.keys(missed)) assert.doesNotMatch(key, /score|right|wrong|mark/i);
    // Recovery: see the line, hear the cue again, then retry the same task.
    const shown = turn(turn(missed, { kind: "show" }), { kind: "replay" });
    assert.equal(shown.at === "missed" && shown.shown && shown.playing, true);
    const again = turn(turn(shown, { kind: "ended" }), { kind: "retry" });
    assert.deepEqual(again, { at: "recording", attempts: 2 });
    assert.deepEqual(turn(turn(again, { kind: "taken", usable: true }), { kind: "heard", text: "x", verdict: "same" }).at, "reply", "and can still be caught");
  }
});

test("interrupting: cut the other side off and say it again; cut a take off and start over", () => {
  const reply = run(...said("same"));
  assert.deepEqual(turn(reply, { kind: "interrupt" }), { at: "recording", attempts: 2 });
  assert.deepEqual(run({ kind: "record" }, { kind: "interrupt" }), { at: "recording", attempts: 2 });
  assert.deepEqual(run({ kind: "replay" }, { kind: "interrupt" }), { at: "recording", attempts: 1 }, "barging in on the cue");
});

test("replay: the cue before speaking, the reply after", () => {
  assert.deepEqual(run({ kind: "replay" }), { at: "prompt", attempts: 0, playing: true });
  assert.deepEqual(run({ kind: "replay" }, { kind: "ended" }), TURN_START);
  const reply = turn(run(...said("same")), { kind: "ended" });
  assert.equal(turn(reply, { kind: "replay" }).at === "reply" && (turn(reply, { kind: "replay" }) as { playing: boolean }).playing, true);
});

test("skippable from anywhere, and the run's outcome is never right or wrong", () => {
  for (const events of [[], [{ kind: "record" }], said("partly"), said("same")] as TurnEvent[][]) {
    const done = turn(run(...events), { kind: "skip" });
    assert.equal(turnOutcome(done), "skipped");
    assert.deepEqual(turn(done, { kind: "record" }), done, "done is final");
  }
});

test("events that do not belong to a state change nothing", () => {
  assert.deepEqual(turn(TURN_START, { kind: "heard", text: "x", verdict: "same" }), TURN_START);
  assert.deepEqual(turn(TURN_START, { kind: "next" }), TURN_START, "no moving on without a turn or a skip");
  const checking = run({ kind: "record" }, { kind: "taken", usable: true });
  assert.deepEqual(turn(checking, { kind: "record" }), checking, "no second take while the first is checked");
});

test("the cue and the reply are the other side's lines around the learner's, in the same beat; none is made up", () => {
  const lines = [
    { index: 0, speaker: "other", beat: 0 },
    { index: 1, speaker: "learner", beat: 0 },
    { index: 2, speaker: "other", beat: 0 },
    { index: 3, speaker: "learner", beat: 1 },
    { index: 4, speaker: "learner", beat: 1 },
  ];
  assert.deepEqual(turnLines(lines, 1), { cue: lines[0], reply: lines[2] });
  assert.deepEqual(turnLines(lines, 3), { cue: null, reply: null }, "a new beat starts without a cue");
  assert.deepEqual(turnLines(lines, 9), { cue: null, reply: null });
});
