import { test } from "node:test";
import assert from "node:assert/strict";
import { DOMAINS } from "../../situations/display.ts";
import { moduleScenes, sittingPool } from "./pool.ts";
import { PACK_ITEMS } from "./published.ts";
import { parseScope, scopeQuery, SCOPE_KEYS, subjectsIn, subjectsScope, inScope, MAX_SCOPE_WORDS } from "./scope.ts";
import { arrange, clashes, parseOrder, spread } from "./order.ts";
import { seeded } from "./random.ts";
import { subjectOf } from "./subject.ts";

test("module= and subjects= are scope keys, read and written like the others", () => {
  assert.ok(SCOPE_KEYS.includes("module"));
  assert.ok(SCOPE_KEYS.includes("subjects"));
  assert.deepEqual(parseScope({ module: "care" }), { kind: "module", id: "care" });
  assert.equal(scopeQuery({ kind: "module", id: "care" }), "?module=care");
  assert.deepEqual(parseScope({ module: " " }), { kind: "all" });
  // First key wins, in the declared order.
  assert.deepEqual(parseScope({ module: "care", topic: "articles" }), { kind: "topic", id: "articles" });
});

test("a module sitting is every scene of the area, and the words said in them", () => {
  const care = DOMAINS.find((d) => d.id === "care")!;
  const scenes = new Set(care.scenes.map((s) => s.id));
  assert.deepEqual(moduleScenes("care"), care.scenes.map((s) => s.id));
  const pool = sittingPool({ kind: "module", id: "care" });
  assert.ok(pool.length > 0);
  const lines = pool.filter((item) => item.source.kind === "situation");
  assert.ok(lines.every((item) => item.source.kind === "situation" && scenes.has(item.source.scene)), "no line from another area");
  assert.equal(new Set(lines.map((i) => (i.source as { scene: string }).scene)).size > 1, true, "more than one scene");
  assert.ok(pool.some((item) => item.source.kind === "word"), "the words said in the area come along");
  for (const id of care.scenes.map((s) => s.id)) {
    const own = sittingPool({ kind: "scene", id }).filter((i) => i.source.kind === "situation");
    assert.ok(own.every((item) => pool.includes(item)), `every line of ${id} is in the module`);
  }
});

test("an unknown module is an empty sitting, not everything", () => {
  assert.deepEqual(moduleScenes("nowhere"), []);
  assert.equal(sittingPool({ kind: "module", id: "nowhere" }).length, 0);
});

test("a subjects sitting holds exactly the named words and lines", () => {
  const word = PACK_ITEMS.find((i) => i.source.kind === "word")!;
  const line = PACK_ITEMS.find((i) => i.source.kind === "situation" && i.source.line !== undefined)!;
  const scope = subjectsScope([subjectOf(word), subjectOf(line), subjectOf(word)]);
  assert.equal(scope.kind, "subjects");
  assert.equal(subjectsIn(scope.kind === "subjects" ? scope.id : "").length, 2);
  const pool = sittingPool(scope);
  assert.ok(pool.length >= 2);
  assert.ok(pool.every((item) => [subjectOf(word), subjectOf(line)].includes(subjectOf(item))));
  assert.ok(inScope(word, scope));
  assert.equal(subjectsScope([]).kind, "all");
  assert.equal(subjectsIn(Array.from({ length: 50 }, (_, i) => `word:w${i}`).join(",")).length, MAX_SCOPE_WORDS);
});

test("order=hard is read from the URL; anything else is the shuffled default", () => {
  assert.equal(parseOrder({ order: "hard" }), "hard");
  assert.equal(parseOrder({ order: "easy" }), "shuffled");
  assert.equal(parseOrder({}), "shuffled");
});

test("a shuffled sitting moves between seeds and never puts one subject or one kind back to back where it can avoid it", () => {
  const items = sittingPool({ kind: "scene", id: "apero" }).slice(0, 12);
  const a = arrange(items, { random: seeded(1) });
  const b = arrange(items, { random: seeded(2) });
  assert.notDeepEqual(a.map((i) => i.id), b.map((i) => i.id));
  assert.deepEqual(new Set(a), new Set(items));
  assert.equal(clashes(a).subject, 0);
  // The fewest same-kind neighbours possible: a kind with more than half the
  // questions has to touch itself somewhere.
  const counts = new Map<string, number>();
  for (const i of items) counts.set(i.kind, (counts.get(i.kind) ?? 0) + 1);
  const most = Math.max(...counts.values());
  assert.equal(clashes(a).kind, Math.max(0, most - (items.length - most) - 1));
});

test("hardest first stays hardest first as far as the rules allow", () => {
  const items = sittingPool({ kind: "module", id: "care" }).slice(0, 40);
  const hard = arrange(items, { order: "hard" });
  assert.equal(clashes(hard).subject, 0);
  // The first quarter is no easier on average than the last.
  const avg = (list: typeof hard) => list.reduce((n, i) => n + (i.source.level ?? 2), 0) / list.length;
  assert.ok(avg(hard.slice(0, 10)) >= avg(hard.slice(-10)));
});

test("all one kind is not refused: the order is given back", () => {
  const items = PACK_ITEMS.filter((i) => i.kind === PACK_ITEMS[0]!.kind).slice(0, 5);
  assert.equal(spread(items).length, 5);
});
