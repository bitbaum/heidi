import assert from "node:assert/strict";
import { test } from "node:test";
import { SCENES } from "../../situations/display.ts";
import { focusOf } from "./focus.ts";
import { ALL } from "./scope.ts";
import { startScope } from "./start.ts";

const [a, b] = SCENES.map((s) => s.id);

test("the start button practises the learner's chosen situations", () => {
  const start = startScope(ALL, "practice", focusOf([a, b]));
  assert.equal(start.from, "focus");
  assert.deepEqual(start.scope, { kind: "scenes", id: `${a},${b}` });
});

test("with nothing chosen it starts everything, and says so", () => {
  assert.deepEqual(startScope(ALL, "practice", null), { scope: ALL, from: "all" });
  assert.deepEqual(startScope(ALL, "practice", focusOf([])), { scope: ALL, from: "all" });
});

test("a page opened on one thing starts that thing, whatever was chosen", () => {
  const topic = { kind: "topic", id: "no-preterite" } as const;
  assert.deepEqual(startScope(topic, "practice", focusOf([a])), { scope: topic, from: "url" });
});

test("a test is never narrowed in the browser", () => {
  assert.deepEqual(startScope(ALL, "test", focusOf([a, b])), { scope: ALL, from: "all" });
});
