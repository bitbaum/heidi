import { test } from "node:test";
import assert from "node:assert/strict";
import { remembered } from "./memo.ts";

test("the same text is computed once, and an empty answer is an answer", () => {
  let calls = 0;
  const f = remembered((text) => ((calls += 1), text === "x" ? undefined : text.length));
  assert.equal(f("abc"), 3);
  assert.equal(f("abc"), 3);
  assert.equal(f("x"), undefined);
  assert.equal(f("x"), undefined);
  assert.equal(calls, 2);
});

test("it never keeps more than its limit, and never a long text", () => {
  let calls = 0;
  const f = remembered((text) => ((calls += 1), text), { most: 2, longest: 3 });
  for (const text of ["a", "b", "c", "a"]) assert.equal(f(text), text);
  assert.equal(calls, 4, "the third text emptied the memory, so the first is computed again");
  f("long");
  f("long");
  assert.equal(calls, 6);
});
