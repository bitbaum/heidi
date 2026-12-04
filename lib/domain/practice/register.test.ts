import { test } from "node:test";
import assert from "node:assert/strict";
import { PACK_ITEMS } from "./published.ts";
import { isRude, rudeIn, withoutRude } from "./register.ts";
import { DISPLAY } from "../../variety/display.ts";
import { SCENES } from "../../situations/display.ts";

const RUDE = rudeIn(DISPLAY.vocabulary, SCENES);

test("the pack marks rude words, and they are what is held back: nothing is listed here", () => {
  assert.ok(RUDE.words.size > 0, "the pack has rude words");
  for (const word of RUDE.words) assert.equal(DISPLAY.vocabulary.find((w) => w.target === word)?.register, "rude");
});

test("without opting in, no question is about a rude word or a line that says one", () => {
  const pool = withoutRude(PACK_ITEMS, RUDE, false);
  assert.ok(pool.length < PACK_ITEMS.length, "something was held back");
  for (const item of pool) assert.equal(isRude(item, RUDE), false, item.id);
  // Casual words are not rude: they stay.
  const casual = DISPLAY.vocabulary.find((w) => w.register === "casual")!.target;
  assert.ok(pool.some((item) => item.source.kind === "word" && item.source.word === casual), `${casual} is still asked`);
});

test("opted in, the pool is the very same pool", () => {
  assert.equal(withoutRude(PACK_ITEMS, RUDE, true), PACK_ITEMS);
});

test("a line is rude when it says a rude word, as a whole word", () => {
  const rude = rudeIn([{ target: "Tubel", register: "rude" }, { target: "mega", register: "casual" }], [
    { id: "s", phrases: [{ target: "So en Tubel!" }, { target: "Das isch mega." }, { target: "Tubelig isch das nöd." }] },
  ]);
  assert.deepEqual([...rude.lines], ["s:0"]);
});
