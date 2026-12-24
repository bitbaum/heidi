import { test } from "node:test";
import assert from "node:assert/strict";
import { INVESTOR_TEXT_MAX, readInvestorTexts, writeInvestorTexts } from "./investor-texts.ts";

test("what the owner wrote comes back as written, and nothing breaks the presentation", () => {
  const stored = writeInvestorTexts({ about: "  Zwei Zeilen\r\nüber mich ", ask: "" });
  assert.deepEqual(readInvestorTexts(stored), { about: "Zwei Zeilen\nüber mich", ask: "" });
  assert.equal(readInvestorTexts(writeInvestorTexts({ about: "x".repeat(5000), ask: null })).about.length, INVESTOR_TEXT_MAX);
  for (const broken of [undefined, "", "null", "{", "[]", '{"about":7}']) assert.deepEqual(readInvestorTexts(broken), { about: "", ask: "" }, String(broken));
});
