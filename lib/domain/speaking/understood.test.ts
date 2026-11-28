import { test } from "node:test";
import assert from "node:assert/strict";
import { understood } from "./understood.ts";

test("the meaning coming back is «same», whatever the recogniser did to the punctuation and the endings", () => {
  assert.equal(understood("Gut, das mache ich.", "Gut, das mache ich."), "same");
  assert.equal(understood("Gut, das mache ich.", "gut das mach ich"), "same");
  assert.equal(understood("Ich gehe nachschauen.", "Ich gehe nachschauen"), "same");
  assert.equal(understood("Das weiß ich nicht.", "Das weiss ich nicht."), "same");
});

test("something else coming back is «partly», and is never called wrong", () => {
  assert.equal(understood("Gut, das mache ich.", "Gute Nacht."), "partly");
  assert.equal(understood("Ich gehe nachschauen.", "Ich gehe nach Hause."), "partly");
});

test("no words is «nothing»", () => {
  assert.equal(understood("Gut, das mache ich.", ""), "nothing");
  assert.equal(understood("Gut, das mache ich.", " … "), "nothing");
});
