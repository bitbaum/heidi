import { test } from "node:test";
import assert from "node:assert/strict";
import { activityProblems } from "../exchange/activity.ts";
import { runScene } from "../situations/scenes.ts";
import { activeGuided } from "../../variety/guided.ts";
import { VARIETY } from "../../variety/active.ts";
import { DUO_OPTIONS, duo, duoMissed, duoOf, duoOver, duoScore, duoTurns, personsTurn, startDuo, type DuoLine, type DuoState } from "./duo.ts";

/**
 * G02, the cooperative dialogue game: two people complete one exchange of
 * the course's authored pair activity (T02) and share one score; alone, the
 * course plays the other side from its own lines.
 */
const LINES: DuoLine[] = [
  { index: 0, target: "o0", bridge: "b0", speaker: "other" },
  { index: 1, target: "l1", bridge: "b1", speaker: "learner" },
  { index: 2, target: "o2", bridge: "b2", speaker: "other" },
  { index: 3, target: "l3", bridge: "b3", speaker: "learner" },
  { index: 4, target: "o4", bridge: "b4", speaker: "other" },
  { index: 5, target: "l5", bridge: "b5", speaker: "learner" },
];
const TURNS = duoTurns(LINES, { from: 0, to: 3 }, 7);

const right = (s: DuoState) => duo(s, { kind: "pick", index: s.turns[s.at]!.answer });
const wrong = (s: DuoState) => duo(s, { kind: "pick", index: (s.turns[s.at]!.answer + 1) % s.turns[s.at]!.options.length });

test("one turn per line of the part, in order; the options are the same side's real lines and exactly one is the turn's", () => {
  assert.deepEqual(TURNS.map((t) => t.line), [0, 1, 2, 3]);
  for (const turn of TURNS) {
    const line = LINES[turn.line]!;
    assert.equal(turn.options.length, DUO_OPTIONS);
    assert.equal(turn.options[turn.answer], line.target);
    assert.equal(turn.bridge, line.bridge);
    assert.equal(new Set(turn.options).size, turn.options.length);
    for (const option of turn.options) assert.ok(LINES.some((l) => l.target === option && l.speaker === line.speaker), option);
  }
  assert.deepEqual(duoTurns(LINES, { from: 0, to: 3 }, 7), TURNS, "the same board for the same seed: both people see it");
});

test("together: every turn is a person's, the score is shared, and a hint or a second try is help", () => {
  let s = startDuo(TURNS, "pair");
  assert.ok(personsTurn(s));
  s = right(s); // clean
  s = duo(s, { kind: "hint" });
  s = right(s); // helped: the line was shown
  s = wrong(s);
  assert.equal(s.at, 2, "a wrong pick keeps the turn");
  assert.deepEqual(wrong(s), s, "the same wrong pick twice changes nothing");
  s = right(s); // helped: a second try
  s = duo(s, { kind: "next" });
  assert.equal(s.at, 3, "«next» does not skip a person's turn");
  s = right(s); // clean
  assert.ok(duoOver(s));
  assert.deepEqual(duoScore(s), { clean: 2, taken: 4 });
  assert.deepEqual(duoMissed(s).map((t) => t.line), [1, 2], "what to practise alone, with its meaning");
});

test("alone: the course plays the other side, which is heard and never scored; the learner's turns are the score", () => {
  let s = startDuo(TURNS, "solo", "learner");
  assert.equal(personsTurn(s), false, "line 0 is the other side's");
  assert.deepEqual(duo(s, { kind: "pick", index: 0 }), s, "nobody picks for the course");
  s = duo(s, { kind: "next" });
  assert.ok(personsTurn(s));
  s = right(s);
  s = duo(s, { kind: "next" });
  s = wrong(s);
  s = right(s);
  assert.ok(duoOver(s));
  assert.deepEqual(s.outcomes, ["played", "clean", "played", "helped"]);
  assert.deepEqual(duoScore(s), { clean: 1, taken: 2 });
});

test("the Zurich pilot's appointment activity is playable: its situation's first part, both sides named by the activity's roles", () => {
  const activity = (activeGuided().activities ?? []).find((a) => a.id === "reschedule-appointment")!;
  assert.ok(activity, "the pilot's authored activity");
  assert.deepEqual(activityProblems(activity, (id) => Boolean(runScene(id))), []);
  const game = duoOf(activity, runScene(activity.solo!.situation), VARIETY)!;
  assert.ok(game.turns.length >= 4, `${game.turns.length} turns`);
  assert.ok(game.turns.some((t) => t.seat === "learner") && game.turns.some((t) => t.seat === "other"), "both sides have turns");
  assert.deepEqual(game.seats, { other: "organiser", learner: "visitor" });
  for (const turn of game.turns) assert.equal(turn.options.filter((o) => o === turn.options[turn.answer]).length, 1);
  // Seats that name no role of the activity are a problem the check reports.
  assert.ok(activityProblems({ ...activity, solo: { situation: "appointment", seats: { learner: "x", other: "organiser" } } }).some((p) => p.includes("seats")));
});
