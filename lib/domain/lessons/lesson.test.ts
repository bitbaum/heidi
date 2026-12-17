import { test } from "node:test";
import assert from "node:assert/strict";
import { seeded } from "../practice/random.ts";
import { subjectOf } from "../practice/subject.ts";
import { itemsInScope } from "../practice/scope.ts";
import { ASKED_ITEMS } from "../practice/published.ts";
import { LESSON, drawLesson, lessonStates, passes, withPassed } from "./lesson.ts";

const handover = itemsInScope(ASKED_ITEMS, { kind: "scene", id: "handover" });
const care = itemsInScope(ASKED_ITEMS, { kind: "scene", id: "morning-care" });

test("a lesson's warm-up and test never ask the same thing, and a retake is another test", () => {
  const a = drawLesson(handover, seeded(1), care);
  assert.ok(a.test.length >= LESSON.minTest, `${a.test.length} test questions`);
  assert.ok(a.test.length <= LESSON.test);
  const tested = new Set(a.test.map(subjectOf));
  for (const item of a.warmup) assert.ok(!tested.has(subjectOf(item)), item.id);
  assert.equal(new Set([...a.warmup, ...a.test].map(subjectOf)).size, a.warmup.length + a.test.length);
  // Two from the lesson before come first.
  const before = new Set(care.map((i) => i.id));
  assert.equal(a.warmup.filter((i) => before.has(i.id)).length, LESSON.review);
  const b = drawLesson(handover, seeded(2), care);
  assert.notDeepEqual(a.test.map((i) => i.id), b.test.map((i) => i.id));
});

test("a test asks at most two questions of one kind while the pool has others", () => {
  const kinds = new Set(handover.map((i) => i.kind));
  assert.ok(kinds.size >= 3, `the handover pool has ${kinds.size} kinds`);
  for (let seed = 1; seed <= 20; seed += 1) {
    const { test } = drawLesson(handover, seeded(seed));
    const count = new Map<string, number>();
    for (const item of test) count.set(item.kind, (count.get(item.kind) ?? 0) + 1);
    for (const [kind, n] of count) assert.ok(n <= LESSON.sameKind, `seed ${seed}: ${n} of kind ${kind}`);
  }
});

test("a pool of one kind still fills its test", () => {
  const one = handover.filter((i) => i.kind === handover[0]!.kind);
  const { test } = drawLesson(one, seeded(3));
  assert.equal(test.length, Math.min(LESSON.test, new Set(one.map(subjectOf)).size));
});

test("about four in five passes, and a test too short to mean anything never does", () => {
  assert.equal(passes(5, 6), true);
  assert.equal(passes(4, 6), false);
  assert.equal(passes(4, 5), true);
  assert.equal(passes(3, 3), false);
});

test("the path moves on with each pass; a later lesson is never locked", () => {
  const ids = ["a", "b", "c"];
  assert.deepEqual(lessonStates(ids, {}, true), { a: "next", b: "later", c: "later" });
  const one = withPassed({}, "a", new Date("2026-12-16T10:00:00Z"));
  assert.deepEqual(lessonStates(ids, one, true), { a: "passed", b: "next", c: "later" });
  // Testing out of a later lesson passes it; the first open one is still next.
  const out = withPassed(one, "c", new Date("2026-12-16T11:00:00Z"));
  assert.deepEqual(lessonStates(ids, out, false), { a: "passed", b: "next", c: "passed" });
  assert.equal(withPassed(out, "a", new Date("2027-01-01T00:00:00Z")).a, "2026-12-16T10:00:00.000Z", "the first pass is kept");
});

test("every care lesson has a reading: words of its own lines, with their meaning", async () => {
  const { readingOf } = await import("./reading.ts");
  const { runScene } = await import("../situations/scenes.ts");
  const { ZURICH_PATHS } = await import("../../variety/packs/gsw-zh-guided.ts");
  const { VARIETY } = await import("../../variety/active.ts");
  for (const id of ZURICH_PATHS.find((p) => p.id === "care")!.lessons) {
    const scene = runScene(id)!;
    const points = readingOf(scene, ASKED_ITEMS, VARIETY.vocabulary ?? []);
    assert.ok(points.length >= 3, `${id}: ${points.length} words to read`);
    for (const p of points) {
      assert.ok(scene.lines.some((l) => l.target === p.target), `${id}: «${p.target}» is not a line of it`);
      assert.ok(p.means.trim(), `${id}: «${p.word}» has no meaning`);
    }
  }
});

test("a reading prints each line once, with every word it carries", async () => {
  const { byLine } = await import("./reading.ts");
  const line = { target: "Isch no öppis Bsunders?", bridge: "Gibt es noch etwas Besonderes?" };
  const lines = byLine([
    { word: "mir", means: "wir", target: "Mir händ …", bridge: "Wir haben …" },
    { word: "no", means: "noch", ...line },
    { word: "öppis", means: "etwas", ...line },
  ]);
  assert.equal(lines.length, 2);
  assert.deepEqual(lines[1]!.words.map((w) => w.word), ["no", "öppis"]);
});

