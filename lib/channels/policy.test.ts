import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { questionScope } from "./policy.ts";
import { ZURICH_GERMAN } from "../variety/packs/gsw-zh.ts";
import { UKRAINIAN } from "../variety/packs/uk.ts";

describe("how much may be asked about a piece", () => {
  test("text a person wrote carries every question, whatever is spoken", () => {
    for (const spoken of ["dialect", "standard", "mixed", null] as const) {
      assert.equal(questionScope("publisher", spoken, ZURICH_GERMAN), "full");
      assert.equal(questionScope("pasted", spoken, ZURICH_GERMAN), "full");
    }
  });

  test("automatic captions carry every question only where the recogniser returns what was said", () => {
    assert.equal(questionScope("auto", "standard", ZURICH_GERMAN), "full");
    assert.equal(questionScope("auto", "dialect", ZURICH_GERMAN), "gist");
  });

  test("a rendering of dialect gets the gist question only", () => {
    for (const spoken of ["dialect", "mixed", null] as const) {
      assert.equal(questionScope("rendering", spoken, ZURICH_GERMAN), "gist");
    }
  });

  test("automatic captions on a source nobody described are not trusted line by line", () => {
    assert.equal(questionScope("auto", "mixed", ZURICH_GERMAN), "gist");
    assert.equal(questionScope("auto", null, ZURICH_GERMAN), "gist");
  });

  test("no text, no questions", () => {
    assert.equal(questionScope(null, "standard", ZURICH_GERMAN), "none");
    assert.equal(questionScope(undefined, null, ZURICH_GERMAN), "none");
  });

  test("the pack decides: a variety whose recogniser returns it gets every question from machine text", () => {
    assert.equal(UKRAINIAN.capabilities.recognition.returnsSpokenVariety, true);
    assert.equal(questionScope("auto", null, UKRAINIAN), "full");
    assert.equal(questionScope("auto", "dialect", UKRAINIAN), "full");
  });

  test("the reason is in the pack, not in this file", () => {
    assert.equal(ZURICH_GERMAN.capabilities.recognition.returnsSpokenVariety, false);
    assert.ok((ZURICH_GERMAN.capabilities.recognition.wer ?? 0) > 20);
  });
});
