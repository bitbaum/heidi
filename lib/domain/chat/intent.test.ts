import { test } from "node:test";
import assert from "node:assert/strict";

import { readIntent, translateInstruction } from "./intent.ts";

test("an untrusted intent is translate only when it says so", () => {
  assert.equal(readIntent("translate"), "translate");
  for (const raw of ["talk", undefined, null, "TRANSLATE", 1, {}]) assert.equal(readIntent(raw), "talk");
});

test("the translate instruction forbids answering and topic declines", () => {
  const text = translateInstruction("Zurich German", "English");
  assert.match(text, /never a question or a request/);
  assert.match(text, /topic is never a reason to decline/i);
  assert.match(text, /mode "produce"/);
  assert.match(text, /mode "understand"/);
  assert.match(text, /Zurich German/);
});

test("a translation is asked to stay short, so it is not cut off", () => {
  const text = translateInstruction("V", "English");
  assert.match(text, /KEEP IT SHORT/);
  assert.match(text, /"suggestions": \[\]/);
});
