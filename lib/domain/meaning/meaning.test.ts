import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  BRIDGE_LEVELS,
  DEFAULT_BRIDGE_LEVEL,
  decodeBridgeLevel,
  meaningOf,
  meaningText,
  shownMeaning,
  type BridgeLevel,
} from "./meaning.ts";

const GLOSSARY = { nicht: "not", "": "empty key", blank: "   " };

describe("which language a meaning is shown in", () => {
  test("a learner who knows the bridge well sees exactly what was shown before glosses existed", () => {
    assert.equal(DEFAULT_BRIDGE_LEVEL, "good");
    assert.deepEqual(shownMeaning(meaningOf("nicht", GLOSSARY), "good"), { bridge: "nicht" });
    assert.equal(meaningText(meaningOf("nicht", GLOSSARY), "good"), "nicht");
  });

  test("some: the bridge form and the gloss", () => {
    assert.deepEqual(shownMeaning(meaningOf("nicht", GLOSSARY), "some"), { bridge: "nicht", gloss: "not" });
    assert.equal(meaningText(meaningOf("nicht", GLOSSARY), "some"), "nicht · not");
  });

  test("none: the gloss only", () => {
    assert.deepEqual(shownMeaning(meaningOf("nicht", GLOSSARY), "none"), { gloss: "not" });
    assert.equal(meaningText(meaningOf("nicht", GLOSSARY), "none"), "not");
  });

  test("without a gloss the bridge form is shown at every level: a meaning is never empty", () => {
    for (const level of BRIDGE_LEVELS) {
      for (const glossary of [GLOSSARY, {}, null, undefined]) {
        assert.deepEqual(shownMeaning(meaningOf("etwas", glossary), level), { bridge: "etwas" });
      }
      // A gloss of spaces is no gloss.
      assert.deepEqual(shownMeaning(meaningOf("blank", GLOSSARY), level), { bridge: "blank" });
      assert.deepEqual(shownMeaning({ bridge: "x", gloss: " " }, level), { bridge: "x" });
      assert.notEqual(meaningText(meaningOf("etwas", GLOSSARY), level).trim(), "");
    }
  });

  test("a bridge form that is a property of every object is not mistaken for a gloss", () => {
    assert.deepEqual(meaningOf("constructor", {}), { bridge: "constructor" });
    assert.deepEqual(meaningOf("toString", GLOSSARY), { bridge: "toString" });
  });

  test("the stored answer decodes to a level or to nothing", () => {
    for (const level of BRIDGE_LEVELS) assert.equal(decodeBridgeLevel(JSON.stringify(level)), level);
    for (const raw of ["", "good", '"fluent"', "null", "{}", "3"]) assert.equal(decodeBridgeLevel(raw), null, raw);
    const levels: BridgeLevel[] = ["good", "some", "none"];
    assert.deepEqual([...BRIDGE_LEVELS], levels);
  });
});

test("the language meanings are read in is the page's, or none (DHE-21)", async () => {
  const { learnerLanguage } = await import("./meaning.ts");
  const available = ["en", "ru", "fr", "it"];
  for (const page of available) assert.equal(learnerLanguage(page, available), page);
  for (const page of ["de", "gsw", "rm"]) assert.equal(learnerLanguage(page, available), null, `${page} reads the bridge form itself`);
});

test("a page with glosses shows the reader's language alone until Standard German is asked for (DHE-21)", async () => {
  const { effectiveBridgeLevel } = await import("./meaning.ts");
  // German, Swiss German, Romansh: no gloss language, the bridge form as before.
  assert.equal(effectiveBridgeLevel(null, null), "good");
  // English, French, Italian, Russian: the reader's language, no German, until they say otherwise.
  assert.equal(effectiveBridgeLevel(null, "en"), "none");
  assert.equal(effectiveBridgeLevel(undefined, "ru"), "none");
  // The explicit answers are kept, whatever the page: they are the switch.
  for (const level of BRIDGE_LEVELS) assert.equal(effectiveBridgeLevel(level, "en"), level);
  for (const level of BRIDGE_LEVELS) assert.equal(effectiveBridgeLevel(level, null), level);
});
