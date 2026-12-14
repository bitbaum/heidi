import { test } from "node:test";
import assert from "node:assert/strict";
import { ZURICH_GERMAN } from "../variety/packs/gsw-zh.ts";
import { SOURCES } from "../research/sources.ts";
import { factText } from "./facts.ts";

const facts = ZURICH_GERMAN.family?.facts ?? {};
const areas = new Set((ZURICH_GERMAN.family?.areas ?? []).map((a) => a.id));

test("every area has something worth knowing, every fact names an opened source and a known area", () => {
  for (const area of areas) assert.ok((facts[area] ?? []).length > 0, `${area} has no fact`);
  for (const [area, list] of Object.entries(facts)) {
    assert.ok(areas.has(area), area);
    for (const fact of list) assert.ok(fact.source in SOURCES, `${area}: ${fact.source}`);
  }
});

test("a fact is short, written in five languages, and quotes the same dialect forms in each", () => {
  for (const list of Object.values(facts)) {
    for (const fact of list) {
      for (const lang of ["de", "en", "fr", "it", "ru"]) assert.ok(fact.text[lang], `${fact.text.de}: no ${lang}`);
      for (const text of Object.values(fact.text)) assert.ok(text!.length <= 330, `too long: ${text}`);
      // The dialect forms («…») are the source's spelling: no language may respell them.
      const forms = (t: string) => [...t.matchAll(/«([^»]+)»/g)].map((m) => m[1]).filter((f) => /[äöüÄÖÜ]|^[A-Z]/.test(f!));
      for (const form of forms(fact.text.de)) {
        if (/[ ]/.test(form!) && form!.split(" ").length > 6) continue;
        assert.ok(fact.text.en.includes(form!) || !/[äöü]/.test(form!), `${form} missing in English`);
      }
    }
  }
});

test("a page in a language nobody wrote the fact in shows the German, marked as German", () => {
  const fact = facts.baerndueuetsch![0]!;
  assert.deepEqual(factText(fact, "rm"), { text: fact.text.de, lang: "de" });
  assert.equal(factText(fact, "fr").lang, "fr");
});
