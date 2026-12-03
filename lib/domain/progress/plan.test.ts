import { test } from "node:test";
import assert from "node:assert/strict";
import { EMPTY_MODEL, type LearnerModel } from "../practice/model.ts";
import type { Card, Memory } from "../practice/memory.ts";
import type { Reason } from "../../situations/pack.ts";
import type { SceneOutline } from "../situations/scene.ts";
import type { Course } from "./knowledge.ts";
import { ALSO_MAX, SHAKY_FIRST, planOf, type Plan } from "./plan.ts";

const NOW = new Date("2026-12-03T12:00:00Z");
const DAY = 86_400_000;

function outline(id: string, domain: string, lines: number, reasons: Reason[] = []): SceneOutline {
  return {
    id,
    domain,
    reasons,
    lines,
    hear: lines,
    say: 0,
    askable: Array.from({ length: lines }, (_, line) => ({ line, ids: [`verify:${id}:${line}`] })),
    parts: [{ from: 0, to: lines - 1 }],
  };
}

const OUTLINES = [
  outline("tram", "everyday", 4, ["everyday"]),
  outline("apero", "everyday", 4, ["everyday", "work"]),
  outline("restaurant", "everyday", 4, ["everyday"]),
  outline("handover", "care", 5, ["care"]),
  outline("meals", "care", 4, ["care"]),
  outline("pickup", "schools", 3, ["family"]),
];

const COURSE: Course = {
  areas: [
    { id: "everyday", kind: "situations" },
    { id: "care", kind: "situations" },
    { id: "schools", kind: "situations" },
    { id: "grammar", kind: "grammar" },
    { id: "words", kind: "words" },
  ],
  nodes: [
    ...OUTLINES.map((o) => ({ id: `scene:${o.id}`, kind: "scene" as const, ref: o.id, area: o.domain, size: o.askable.length })),
    { id: "topic:no-preterite", kind: "topic", ref: "no-preterite", area: "grammar", size: 2, ids: ["cloze:np:0", "cloze:np:1"] },
    { id: "group:function", kind: "group", ref: "function", area: "words", size: 3, words: ["nöd", "grad", "scho"], ids: ["meaning:nöd", "meaning:grad", "meaning:scho"] },
  ],
};

/** A card answered right a while ago and not due for days. */
const held = (): Card => ({ step: 2, due: NOW.getTime() + 10 * DAY, seen: NOW.getTime() - 2 * DAY, lapses: 0, s: 12, d: 5, n: 3 });

/**
 * A learner's record: each scene's lines with how often they were asked and
 * missed, and a card for every line asked.
 */
function record(scenes: Record<string, { asked: number; missed: number }[]>, extra: Partial<LearnerModel> = {}): { model: LearnerModel; memory: Memory } {
  const lines: Record<string, { asked: number; missed: number }> = {};
  const sceneTraces: Record<string, { asked: number; missed: number }> = {};
  const memory: Record<string, Card> = {};
  for (const [scene, traces] of Object.entries(scenes)) {
    let asked = 0;
    let missed = 0;
    traces.forEach((trace, line) => {
      if (trace.asked === 0) return;
      lines[`${scene}:${line}`] = trace;
      asked += trace.asked;
      missed += trace.missed;
      memory[`verify:${scene}:${line}`] = held();
    });
    sceneTraces[scene] = { asked, missed };
  }
  return { model: { ...EMPTY_MODEL, lines, scenes: sceneTraces, ...extra }, memory };
}

const aced = (n: number) => Array.from({ length: n }, () => ({ asked: 4, missed: 0 }));

function plan(ledger = record({}), profile: { reason?: Reason; situations?: string[] } = {}): Plan {
  return planOf({
    course: COURSE,
    outlines: OUTLINES,
    ledger,
    profile: { reasons: profile.reason ? [profile.reason] : [], situations: profile.situations ?? [] },
    warmup: null,
    now: NOW,
  });
}

test("a new learner who told nothing: the course's first situation, started from its beginning, and no wall of empty areas", () => {
  const p = plan();
  assert.equal(p.fresh, true);
  assert.deepEqual(p.next, { why: { kind: "situation", ref: "tram", reason: "first", done: 0, of: 4, due: 0, area: "everyday" }, action: { kind: "run", scene: "tram" } });
  // One quiet alternative: the situation after it.
  assert.deepEqual(p.also.map((s) => s.why.kind === "situation" && [s.why.ref, s.why.reason]), [["apero", "any"]]);
  assert.deepEqual(p.areas, []);
  assert.deepEqual(p.untouched.map((a) => a.id), ["everyday", "care", "schools", "grammar", "words"]);
});

test("a new learner in care: their own first situation, and their area shown first even before anything is begun", () => {
  const p = plan(record({}), { reason: "care" });
  assert.equal(p.fresh, true);
  assert.equal(p.next?.why.kind, "situation");
  assert.deepEqual(p.next?.why, { kind: "situation", ref: "handover", reason: "reason", done: 0, of: 5, due: 0, area: "care" });
  assert.deepEqual(p.areas.map((a) => [a.id, a.home, a.started, a.of]), [["care", true, 0, 2]]);
  assert.ok(!p.untouched.some((a) => a.id === "care"));
});

test("tram and Apéro aced, the restaurant never opened: the restaurant is next, to be started", () => {
  const ledger = record({ tram: aced(4), apero: aced(4) });
  for (const profile of [{ situations: ["tram", "apero", "restaurant"] }, {}]) {
    const p = plan(ledger, profile);
    assert.equal(p.fresh, false);
    assert.equal(p.next?.why.kind, "situation");
    assert.equal(p.next?.why.kind === "situation" && p.next.why.ref, "restaurant");
    assert.deepEqual(p.next?.action, { kind: "run", scene: "restaurant" });
  }
  const chosen = plan(ledger, { situations: ["tram", "apero", "restaurant"] }).next?.why;
  assert.equal(chosen?.kind === "situation" && chosen.reason, "chosen");

  // In a course where other new situations come first, the one the step names still leads its area.
  const longer = [outline("shopping", "everyday", 3, ["everyday"]), ...OUTLINES];
  const course: Course = { ...COURSE, nodes: [{ id: "scene:shopping", kind: "scene", ref: "shopping", area: "everyday", size: 3 }, ...COURSE.nodes] };
  const p = planOf({ course, outlines: longer, ledger, profile: { reasons: [], situations: ["tram", "apero", "restaurant"] }, warmup: null, now: NOW });
  assert.equal(p.next?.why.kind === "situation" && p.next.why.ref, "restaurant");
  assert.deepEqual(p.areas[0]!.items.map((i) => i.ref), ["restaurant", "shopping", "tram", "apero"]);

  const everyday = plan(ledger).areas.find((a) => a.id === "everyday")!;
  assert.deepEqual(everyday.tally, { sits: 8, shaky: 0, open: 4 });
  assert.equal(everyday.started, 2);
  assert.equal(everyday.of, 3);
  // What to do next first: the new one before the two that sit.
  assert.deepEqual(everyday.items.map((i) => [i.ref, i.status, i.action.kind]), [
    ["restaurant", "new", "run"],
    ["tram", "sits", "practise"],
    ["apero", "sits", "practise"],
  ]);
});

test("a care worker with lines that keep slipping: «Bis es sitzt» on that situation comes first, with how many lines", () => {
  const handover = [
    { asked: 3, missed: 2 },
    { asked: 2, missed: 2 },
    { asked: 3, missed: 2 },
    { asked: 3, missed: 0 },
    { asked: 0, missed: 0 },
  ];
  const meals = [...aced(2), { asked: 0, missed: 0 }, { asked: 0, missed: 0 }];
  const p = plan(record({ handover, meals }), { reason: "care" });
  assert.deepEqual(p.next, { why: { kind: "shaky", ref: "handover", lines: 3 }, action: { kind: "nail", drill: { key: "scene", id: "handover" } } });
  // The alternatives: never the same situation twice, at most two.
  assert.ok(p.also.length <= ALSO_MAX);
  assert.ok(!p.also.some((s) => s.why.kind !== "words" && "ref" in s.why && s.why.ref === "handover"));
  // The situation they are part way through is still offered beside it.
  assert.deepEqual(p.also[0]!.why.kind === "situation" && [p.also[0]!.why.ref, p.also[0]!.why.reason], ["meals", "started"]);

  const care = p.areas[0]!;
  assert.equal(care.id, "care");
  assert.equal(care.home, true);
  assert.deepEqual(care.tally, { sits: 3, shaky: 3, open: 3 });
  assert.deepEqual(care.items.map((i) => [i.ref, i.status, i.action.kind]), [
    ["handover", "shaky", "nail"],
    ["meals", "started", "practise"],
  ]);
  // Areas with nothing begun are one line, not rows of empty bars.
  assert.deepEqual(p.untouched.map((a) => a.id), ["everyday", "schools", "grammar", "words"]);
});

test(`a single wobbling line does not turn the step into «Bis es sitzt»: the situation being learned is carried on (SHAKY_FIRST = ${SHAKY_FIRST})`, () => {
  const restaurant = [{ asked: 2, missed: 2 }, { asked: 1, missed: 0 }, { asked: 0, missed: 0 }, { asked: 0, missed: 0 }];
  const p = plan(record({ tram: aced(4), restaurant }));
  assert.equal(p.next?.why.kind, "situation");
  assert.equal(p.next?.why.kind === "situation" && p.next.why.reason, "started");
  assert.deepEqual(p.next?.why.kind === "situation" && [p.next.why.ref, p.next.why.done, p.next.why.of], ["restaurant", 1, 4]);
  assert.deepEqual(p.next?.action, { kind: "practise", drill: { key: "scene", id: "restaurant" } });
});

test("a grammar topic missed often and words that keep slipping are offered, after the situation", () => {
  const ledger = record(
    { tram: aced(4) },
    {
      topics: { "no-preterite": { asked: 6, missed: 4 } },
      words: { nöd: { asked: 3, missed: 2 }, grad: { asked: 2, missed: 0 } },
    },
  );
  const p = plan(ledger);
  assert.equal(p.next?.why.kind, "situation");
  const all = planOf({ course: COURSE, outlines: OUTLINES, ledger, profile: null, warmup: null, now: NOW });
  assert.deepEqual(p.also.map((s) => s.why.kind), ["situation", "topic"]);
  assert.deepEqual(p.also[1]!.action, { kind: "nail", drill: { key: "topic", id: "no-preterite" } });
  assert.deepEqual(all, p);
  const words = p.areas.find((a) => a.id === "words")!;
  assert.deepEqual(words.tally, { sits: 1, shaky: 1, open: 1 });
});

test("a situation followed and due again sits, and is offered as a round when nothing else is left", () => {
  const ledger = record({ tram: aced(4), apero: aced(4), restaurant: aced(4), handover: aced(5), meals: aced(4), pickup: aced(3) });
  const due = { ...ledger.memory, "verify:tram:0": { ...held(), due: NOW.getTime() - DAY } };
  const p = plan({ model: ledger.model, memory: due });
  assert.deepEqual(p.next?.why, { kind: "situation", ref: "tram", reason: "due", done: 4, of: 4, due: 1, area: "everyday" });
  assert.deepEqual(p.next?.action, { kind: "practise", drill: { key: "scene", id: "tram" } });
  assert.equal(p.areas.find((a) => a.id === "everyday")!.items[0]!.ref, "tram");
});

test("with every situation held, the words that keep slipping are the step: «Bis es sitzt» on those words", () => {
  const all = record(
    { tram: aced(4), apero: aced(4), restaurant: aced(4), handover: aced(5), meals: aced(4), pickup: aced(3) },
    { words: { nöd: { asked: 3, missed: 2 }, grad: { asked: 4, missed: 3 } } },
  );
  const p = plan(all);
  assert.deepEqual(p.next, { why: { kind: "words", words: ["grad", "nöd"] }, action: { kind: "nail", drill: { key: "words", words: ["grad", "nöd"] } } });
  assert.deepEqual(p.untouched.map((a) => a.id), ["grammar"]);
});
