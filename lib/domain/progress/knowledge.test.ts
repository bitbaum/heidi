import { test } from "node:test";
import assert from "node:assert/strict";
import { EMPTY_MODEL, type LearnerModel } from "../practice/model.ts";
import type { Card, Memory } from "../practice/memory.ts";
import type { SceneOutline } from "../situations/scene.ts";
import { countStates, readCourse, readNode, slipped, slippingWords, vocabularyOf, weakSpots, type Course, type NodeReading } from "./knowledge.ts";

const NOW = new Date("2026-12-03T12:00:00Z");
const DAY = 86_400_000;

function outline(id: string, domain: string, lines: number): SceneOutline {
  return {
    id,
    domain,
    reasons: [],
    lines,
    hear: lines,
    say: 0,
    askable: Array.from({ length: lines }, (_, line) => ({ line, ids: [`verify:${id}:${line}`] })),
    parts: [{ from: 0, to: lines - 1 }],
  };
}

const OUTLINES = [outline("tram", "everyday", 3), outline("apero", "everyday", 3), outline("restaurant", "everyday", 3), outline("handover", "care", 3)];

const COURSE: Course = {
  areas: [
    { id: "everyday", kind: "situations" },
    { id: "care", kind: "situations" },
    { id: "grammar", kind: "grammar" },
    { id: "words", kind: "words" },
  ],
  nodes: [
    ...OUTLINES.map((o) => ({ id: `scene:${o.id}`, kind: "scene" as const, ref: o.id, area: o.domain, size: 3 })),
    { id: "topic:no-preterite", kind: "topic", ref: "no-preterite", area: "grammar", size: 4, ids: ["cloze:np:0", "cloze:np:1"] },
    { id: "group:function", kind: "group", ref: "function", area: "words", size: 3, words: ["nöd", "grad", "scho"], ids: ["meaning:nöd", "meaning:grad", "meaning:scho"] },
  ],
  links: [{ from: "scene:tram", to: "topic:no-preterite" }],
};

function model(patch: Partial<{ [K in keyof LearnerModel]: LearnerModel[K] }>): LearnerModel {
  return { ...EMPTY_MODEL, ...patch };
}

const card = (patch: Partial<Card> = {}): Card => ({ step: 1, due: NOW.getTime() + 5 * DAY, seen: NOW.getTime() - DAY, lapses: 0, s: 6, d: 5, n: 2, ...patch });

/** Lines of a scene, each asked `asked` times and missed `missed` times. */
function lines(scene: string, count: number, asked: number, missed = 0): Record<string, { asked: number; missed: number }> {
  return Object.fromEntries(Array.from({ length: count }, (_, i) => [`${scene}:${i}`, { asked, missed }]));
}

const read = (m: LearnerModel, memory: Memory = {}) => readCourse(COURSE, OUTLINES, { model: m, memory }, NOW);
const stateOf = (readings: NodeReading[], id: string) => readings.find((r) => r.id === id)!.state;

test("with nothing done, everything is «not started» and nothing is due", () => {
  const readings = read(EMPTY_MODEL);
  assert.ok(readings.every((r) => r.state === "new" && r.asked === 0 && r.due === 0 && r.lastSeen === null));
  assert.deepEqual(countStates(readings), { new: 6, started: 0, weak: 0, solid: 0, mastered: 0 });
});

test("a scene goes from started, to solid when every line is followed, to mastered when it has come back and held", () => {
  const started = read(model({ lines: { "tram:0": { asked: 1, missed: 0 } }, scenes: { tram: { asked: 1, missed: 0 } } }));
  assert.equal(stateOf(started, "scene:tram"), "started");

  const followed = read(model({ lines: lines("tram", 3, 1), scenes: { tram: { asked: 3, missed: 0 } } }));
  assert.equal(stateOf(followed, "scene:tram"), "solid");
  assert.deepEqual(followed.find((r) => r.id === "scene:tram")!.part, { done: 3, of: 3 });

  const sure = read(model({ lines: lines("tram", 3, 3), scenes: { tram: { asked: 9, missed: 0 } } }));
  assert.equal(stateOf(sure, "scene:tram"), "mastered");
});

test("a scene with a line missed too often is weak, whatever else holds", () => {
  const readings = read(model({ lines: { ...lines("apero", 3, 3), "apero:1": { asked: 3, missed: 2 } }, scenes: { apero: { asked: 9, missed: 2 } } }));
  assert.equal(stateOf(readings, "scene:apero"), "weak");
});

test("a question answered wrong and due again makes its node weak; one answered right and due again does not", () => {
  const m = model({ topics: { "no-preterite": { asked: 6, missed: 0 } } });
  const resting = read(m, { "cloze:np:0": card({ due: NOW.getTime() - 1000, s: 12 }) });
  assert.equal(stateOf(resting, "topic:no-preterite"), "mastered");
  assert.equal(resting.find((r) => r.id === "topic:no-preterite")!.due, 1);

  const missed = read(m, { "cloze:np:0": card({ due: NOW.getTime() - 1000, s: 0.4, lapses: 1 }) });
  assert.equal(stateOf(missed, "topic:no-preterite"), "weak");
  assert.ok(slipped(card({ due: NOW.getTime() - 1, s: 0.4 }), NOW.getTime()));
  assert.ok(!slipped(card({ due: NOW.getTime() + DAY, s: 0.4 }), NOW.getTime()));
});

test("a topic: started after an answer, solid after three mostly right, mastered by the mastery bar, weak when missed often", () => {
  const topic = (asked: number, missed: number) => stateOf(read(model({ topics: { "no-preterite": { asked, missed } } })), "topic:no-preterite");
  assert.equal(topic(1, 0), "started");
  assert.equal(topic(3, 0), "solid");
  assert.equal(topic(4, 0), "mastered");
  assert.equal(topic(5, 1), "mastered");
  assert.equal(topic(4, 2), "weak");
});

test("a group needs most of its words met before it is mastered", () => {
  const one = read(model({ groups: { function: { asked: 8, missed: 0 } }, words: { nöd: { asked: 8, missed: 0 } } }));
  assert.equal(stateOf(one, "group:function"), "solid");
  assert.deepEqual(one.find((r) => r.id === "group:function")!.part, { done: 1, of: 3 });
  const most = read(model({ groups: { function: { asked: 8, missed: 0 } }, words: { nöd: { asked: 4, missed: 0 }, grad: { asked: 4, missed: 0 } } }));
  assert.equal(stateOf(most, "group:function"), "mastered");
});

test("numbers: asked and right come from the trace, last seen and due from the cards", () => {
  const seen = NOW.getTime() - 3 * DAY;
  const r = readNode(
    COURSE.nodes.find((n) => n.id === "group:function")!,
    { model: model({ groups: { function: { asked: 5, missed: 2 } } }), memory: { "meaning:nöd": card({ seen }), "meaning:grad": card({ seen: seen - DAY, due: NOW.getTime() - 1 }) } },
    NOW,
  );
  assert.equal(r.asked, 5);
  assert.equal(r.right, 3);
  assert.equal(r.lastSeen, seen);
  assert.equal(r.due, 1);
});

test("words that keep slipping: missed twice and more than a third of the time, course words only, worst first", () => {
  const m = model({
    words: {
      nöd: { asked: 4, missed: 3 },
      grad: { asked: 6, missed: 2 },
      scho: { asked: 2, missed: 1 },
      "rule-x": { asked: 5, missed: 5 },
    },
  });
  assert.deepEqual(slippingWords(m, vocabularyOf(COURSE)), ["nöd"]);
  const m2 = model({ words: { nöd: { asked: 4, missed: 3 }, grad: { asked: 5, missed: 2 } } });
  assert.deepEqual(slippingWords(m2, vocabularyOf(COURSE)), ["nöd", "grad"]);
});

test("the card for a learner with nothing done says where to start, and only that", () => {
  assert.deepEqual(weakSpots({ readings: read(EMPTY_MODEL), yours: [], slipping: [], start: "tram" }), [{ kind: "start", ref: "tram" }]);
});

test("the card puts the learner's own situations first: what holds, what is not begun, then their areas, then the words", () => {
  // The owner's example: Tram and Apéro aced, the restaurant never opened.
  const m = model({
    lines: { ...lines("tram", 3, 1), ...lines("apero", 3, 1) },
    scenes: { tram: { asked: 3, missed: 0 }, apero: { asked: 3, missed: 0 } },
    words: { nöd: { asked: 4, missed: 3 } },
  });
  const spots = weakSpots({ readings: read(m), yours: ["tram", "apero", "restaurant"], slipping: ["nöd"], start: null });
  assert.deepEqual(spots, [
    { kind: "known", refs: ["tram", "apero"] },
    { kind: "notStarted", refs: ["restaurant"] },
    { kind: "slipping", words: ["nöd"] },
  ]);
});

test("without chosen situations, the areas begun decide what is new nearby, and wobbling situations come before it", () => {
  const m = model({ lines: { ...lines("tram", 3, 1), "handover:0": { asked: 3, missed: 2 } }, scenes: { tram: { asked: 3, missed: 0 }, handover: { asked: 3, missed: 2 } } });
  const spots = weakSpots({ readings: read(m), yours: [], slipping: [], start: null });
  assert.deepEqual(spots, [
    { kind: "known", refs: ["tram"] },
    { kind: "weak", of: "scene", refs: ["handover"] },
    { kind: "areaNew", refs: ["apero", "restaurant"] },
  ]);
});

test("a full card keeps the slipping words as its last line", () => {
  const m = model({
    lines: { ...lines("tram", 3, 1), "apero:0": { asked: 3, missed: 2 }, "handover:0": { asked: 3, missed: 2 } },
    scenes: { tram: { asked: 3, missed: 0 }, apero: { asked: 3, missed: 2 }, handover: { asked: 3, missed: 2 } },
    topics: { "no-preterite": { asked: 4, missed: 3 } },
  });
  const spots = weakSpots({ readings: read(m), yours: ["tram", "apero"], slipping: ["nöd", "grad"], start: null, max: 3 });
  assert.equal(spots.length, 3);
  assert.deepEqual(spots.at(-1), { kind: "slipping", words: ["nöd", "grad"] });
  assert.deepEqual(spots[0], { kind: "known", refs: ["tram"] });
});
