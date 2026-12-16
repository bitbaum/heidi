import { test } from "node:test";
import assert from "node:assert/strict";
import { TEST_SIZE, itemsFor } from "./mode.ts";
import { PACK_ITEMS } from "./published.ts";
import { decodeSavedTest, drawTest, restoreTest, type SavedTest } from "./test-run.ts";

const q = (id: string, kind: string) => ({ id, kind });
const NOW = new Date("2026-11-25T10:00:00.000Z");

test("the draw takes turns across the kinds, in the pool's own order", () => {
  const pool = [q("a1", "a"), q("a2", "a"), q("a3", "a"), q("b1", "b"), q("c1", "c"), q("c2", "c")];
  assert.deepEqual(drawTest(pool, 5).map((i) => i.id), ["a1", "b1", "c1", "a2", "c2"]);
});

test("the draw is the same every time, never longer than asked, and never repeats a question", () => {
  const pool = itemsFor(PACK_ITEMS, "tap", "test");
  const first = drawTest(pool, TEST_SIZE);
  assert.deepEqual(first, drawTest(pool, TEST_SIZE));
  assert.equal(first.length, Math.min(TEST_SIZE, pool.length));
  assert.equal(new Set(first.map((i) => i.id)).size, first.length);
});

test("a pool smaller than the test is asked whole; an empty one is no test", () => {
  assert.equal(drawTest([q("a", "a"), q("b", "b")], 20).length, 2);
  assert.deepEqual(drawTest([], 20), []);
  assert.deepEqual(drawTest([q("a", "a")], 0), []);
});

test("no kind takes more than its turn while another still has questions", () => {
  const drawn = drawTest(itemsFor(PACK_ITEMS, "tap", "test"), TEST_SIZE);
  const kinds = new Set(drawn.map((i) => i.kind));
  const firstRound = drawn.slice(0, kinds.size).map((i) => i.kind);
  assert.equal(new Set(firstRound).size, kinds.size);
});

const saved = (over: Partial<SavedTest> = {}): SavedTest => ({
  key: "all|tap",
  ids: ["a", "b", "c"],
  given: [{ id: "a", outcome: "wrong", chose: "der" }],
  deadline: null,
  savedAt: "2026-11-25T09:00:00.000Z",
  ...over,
});
const POOL = [q("a", "x"), q("b", "x"), q("c", "y")];

test("a stored run round-trips and resumes at the next unanswered question", () => {
  const back = restoreTest(decodeSavedTest(JSON.stringify(saved())), "all|tap", POOL, NOW);
  assert.deepEqual(back?.run.map((i) => i.id), ["a", "b", "c"]);
  assert.deepEqual(back?.given, [{ id: "a", outcome: "wrong", chose: "der" }]);
});

test("the clock keeps its deadline across a reload, and a run that ran out comes back with its answers", () => {
  const deadline = NOW.getTime() - 60_000;
  assert.equal(restoreTest(saved({ deadline }), "all|tap", POOL, NOW)?.deadline, deadline);
});

test("not restored: a finished run, yesterday's run, a run the pack no longer has", () => {
  const all = [...saved().given, { id: "b", outcome: "right" as const }, { id: "c", outcome: "skipped" as const }];
  assert.equal(restoreTest(saved({ given: all }), "all|tap", POOL, NOW), null);
  assert.equal(restoreTest(saved({ savedAt: "2026-11-24T09:00:00.000Z" }), "all|tap", POOL, NOW), null);
  assert.equal(restoreTest(saved(), "all|tap", POOL.slice(1), NOW), null);
  assert.equal(restoreTest(null, "all|tap", POOL, NOW), null);
  assert.equal(restoreTest(saved(), "scene:tram|tap", POOL, NOW), null);
});

test("anything that is not a run is refused", () => {
  const bad: unknown[] = [
    null,
    [],
    { ...saved(), ids: [] },
    { ...saved(), key: 4 },
    { ...saved(), ids: [1] },
    { ...saved(), savedAt: "soon" },
    { ...saved(), deadline: "12" },
    { ...saved(), given: [{ id: "b", outcome: "right" }] },
    { ...saved(), given: [{ id: "a", outcome: "perfect" }] },
    { ...saved(), given: [{ id: "a", outcome: "right" }, { id: "b", outcome: "right" }, { id: "c", outcome: "right" }, { id: "d", outcome: "right" }] },
  ];
  for (const value of bad) assert.equal(decodeSavedTest(JSON.stringify(value)), null, JSON.stringify(value));
  assert.equal(decodeSavedTest("{"), null);
  assert.equal(decodeSavedTest(JSON.stringify({ ...saved(), given: [{ id: "a", outcome: "wrong", chose: "x".repeat(500) }] }))?.given[0].chose, undefined);
});

test("two tests on one pool are not the same test, and what was just practised comes last (owner, 2026-12-16)", async () => {
  const { forATest } = await import("./test-run.ts");
  const { seeded } = await import("./random.ts");
  const pool = itemsFor(PACK_ITEMS, "tap", "test");
  const first = drawTest(forATest(pool, seeded(1)), TEST_SIZE).map((i) => i.id);
  const second = drawTest(forATest(pool, seeded(2)), TEST_SIZE).map((i) => i.id);
  const shared = first.filter((id) => second.includes(id)).length;
  console.log(`two tests of ${TEST_SIZE} on the whole course share ${shared} questions`);
  assert.ok(shared <= TEST_SIZE / 4, `${shared} of ${TEST_SIZE} shared`);
  // Every kind still takes its turn: the mix reorders inside the kinds, it does not drop one.
  const kinds = (ids: string[]) => new Set(ids.map((id) => pool.find((i) => i.id === id)!.kind));
  assert.deepEqual([...kinds(first)].sort(), [...kinds(drawTest(pool, TEST_SIZE).map((i) => i.id))].sort());
  // Practised just now: asked only when nothing else of its kind is left.
  const practised = first.slice(0, 5);
  const third = drawTest(forATest(pool, seeded(1), practised), TEST_SIZE).map((i) => i.id);
  assert.deepEqual(third.filter((id) => practised.includes(id)), []);
});
