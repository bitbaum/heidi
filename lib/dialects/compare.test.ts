import { test } from "node:test";
import assert from "node:assert/strict";
import { CLUES, compare, mark, narrow } from "./compare.ts";
import { DIALECTS, ITEMS, REFERENCE, cell } from "./register.ts";

const clue = (item: string, dialect: (typeof DIALECTS)[number]) => {
  const form = cell(item as (typeof ITEMS)[number], dialect).form;
  const found = CLUES.find((c) => c.item === item && c.form === form);
  assert.ok(found, `no clue for ${item} in ${dialect}`);
  return found.id;
};

test("the difference between two forms is the part a listener has to catch", () => {
  assert.deepEqual(mark("Chind", "Ching"), { a: ["Chin", "d", ""], b: ["Chin", "g", ""] });
  assert.deepEqual(mark("Milch", "Miuch"), { a: ["Mi", "l", "ch"], b: ["Mi", "u", "ch"] });
  assert.deepEqual(mark("Chind", "Khind"), { a: ["", "C", "hind"], b: ["", "K", "hind"] });
  // Nothing shared: the whole word is the difference.
  assert.deepEqual(mark("Anke", "Butter").a, ["", "Anke", ""]);
  // Marked parts always put the word back together.
  for (const [x, y] of [["gaht", "geit"], ["öppis", "appas"], ["a", "ab"], ["abc", "abc"]]) {
    const m = mark(x, y);
    assert.equal(m.a.join(""), x);
    assert.equal(m.b.join(""), y);
  }
});

test("a comparison has a row per item and never claims a difference against an empty cell", () => {
  for (const d of DIALECTS) {
    const rows = compare(REFERENCE, d);
    assert.equal(rows.length, ITEMS.length);
    for (const row of rows) {
      if (row.left.form === null || row.right.form === null) assert.equal(row.verdict, "unknown");
      if (row.verdict === "different") assert.ok(row.marked && row.marked.left[1].length + row.marked.right[1].length > 0);
      if (row.verdict === "same") assert.equal(row.left.form, row.right.form);
    }
  }
  assert.ok(compare(REFERENCE, REFERENCE).every((r) => r.verdict === "same"));
  assert.ok(compare(REFERENCE, "baerndueuetsch").some((r) => r.verdict === "different"));
});

test("a clue names at least one area and never all of them", () => {
  assert.ok(CLUES.length > 10);
  assert.equal(new Set(CLUES.map((c) => c.id)).size, CLUES.length);
  for (const c of CLUES) {
    assert.ok(c.dialects.length >= 1 && c.dialects.length < DIALECTS.length, `${c.id} tells a listener nothing`);
  }
});

test("nothing ticked is no answer", () => {
  assert.equal(narrow([]).status, "none");
  assert.equal(narrow(["no-such-clue"]).status, "none");
});

test("each area's own marks narrow to that area", () => {
  // The forms each area shows for dog, child and "goes", taken together.
  const bern = narrow([clue("hund", "baerndueuetsch"), clue("milch", "baerndueuetsch")]);
  assert.equal(bern.status, "one");
  assert.deepEqual(bern.dialects, ["baerndueuetsch"]);
  assert.equal(bern.zurich, false);

  const wallis = narrow([clue("wir", "wallisertitsch"), clue("hund", "wallisertitsch")]);
  assert.deepEqual(wallis.dialects, ["wallisertitsch"]);
});

test("a clue two areas share leaves both, and says so", () => {
  const shared = narrow([clue("geht", "baerndueuetsch")]);
  assert.equal(shared.status, "several");
  assert.deepEqual([...shared.dialects].sort(), ["baerndueuetsch", "wallisertitsch"]);
  assert.equal(shared.reasons.length, 1);
});

test("clues that fit no single area are reported as a conflict, not forced into one", () => {
  const mixed = narrow([clue("hund", "baerndueuetsch"), clue("kind", "baseldytsch")]);
  assert.equal(mixed.status, "conflict");
  assert.ok(mixed.dialects.length >= 2);
  assert.equal(mixed.reasons.length, 2);
});

test("an empty cell never rules an area out, and never names one", () => {
  // Bern says «Miuch»; the register has no form for Basel, Luzern or Chur.
  const milk = CLUES.find((c) => c.id === clue("milch", "baerndueuetsch"));
  assert.ok(milk && milk.unknown.includes("buendnerdueuetsch"));
  const onlyMilk = narrow([milk.id]);
  assert.ok(!onlyMilk.dialects.includes("buendnerdueuetsch"), "an area was named on no evidence");
  // With a clue that does fit Chur, the empty milk cell does not throw it out.
  const withChur = narrow([clue("kind", "buendnerdueuetsch"), clue("milch", REFERENCE)]);
  assert.ok(withChur.dialects.includes("buendnerdueuetsch"));
});

test("Zurich's own forms keep Zurich among the candidates", () => {
  const zh = narrow([clue("nicht", REFERENCE), clue("geht", REFERENCE), clue("abend", REFERENCE)]);
  assert.equal(zh.status, "one");
  assert.equal(zh.zurich, true);
});
