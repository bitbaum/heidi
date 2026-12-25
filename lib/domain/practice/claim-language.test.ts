import { test } from "node:test";
import assert from "node:assert/strict";
import { courseData, courseRunScene } from "../../course/data.ts";
import { glossaryOf } from "../../variety/gloss.ts";
import { nearMissTablesFor } from "../../variety/packs/near-miss-tables.ts";
import { loadGlosses } from "../../variety/packs/glosses/index.ts";
import { learnerLanguage } from "../meaning/meaning.ts";
import { runSceneIn } from "../situations/run-language.ts";
import { glossedOnly } from "./glossed.ts";
import type { VerifyItem } from "./types.ts";

/**
 * A false meaning is made, so no gloss set holds it, and it used to stand in
 * the bridge language beside true ones in the reader's: the language was the
 * answer. Held here for every course and reader language with tables.
 */
const PAIRS = [
  ["fr-ch", "de"],
  ["gsw-zh", "en"],
  ["gsw-zh", "fr"],
  ["gsw-zh", "it"],
  ["gsw-zh", "ru"],
  ["de-ch", "fr"],
  ["de-ch", "it"],
  ["de-ch", "ru"],
  ["en", "fr"],
  ["en", "it"],
] as const;

for (const [course, locale] of PAIRS) {
  const data = courseData(course);
  const glossary = glossaryOf((await loadGlosses(course, locale))!);
  const tables = nearMissTablesFor(locale);
  const claims = data.bank.items.filter((item): item is VerifyItem => item.kind === "verify");
  const bridge = new Set(claims.flatMap((item) => [item.meaning, ...(item.near ? [item.near] : [])]).filter((text) => !Object.hasOwn(glossary, text)));

  test(`${course} for a reader of ${locale}: no claim is in the bridge language, and enough are false`, () => {
    const shown = glossedOnly(claims, glossary, tables);
    for (const item of shown) assert.ok(!bridge.has(item.meaning), `${item.id}: «${item.meaning}»`);
    const share = (items: readonly VerifyItem[]) => items.filter((item) => !item.correct).length / items.length;
    assert.ok(share(shown) >= share(claims) * 0.9, `${share(shown)} false, the course has ${share(claims)}`);
    for (const item of shown.filter((x) => !x.correct)) assert.notEqual(item.meaning, glossary[item.truth], item.id);
  });

  test(`${course} for a reader of ${locale}: a guided run offers no meaning in the bridge language`, () => {
    for (const { id } of data.runScenes) {
      const written = courseRunScene(data, id)!;
      const run = runSceneIn(written, glossary, tables);
      assert.deepEqual(run.follow.map((f) => [f.line, f.items.map((i) => i.id)]), written.follow.map((f) => [f.line, f.items.map((i) => i.id)]), "the ledger is the same in every language");
      for (const entry of run.follow) {
        for (const option of entry.pick?.options ?? []) assert.ok(!bridge.has(option), `${id}:${entry.line} «${option}»`);
        // What the screen needs to draw them alike: written in the reader's language, or every one with a gloss.
        if (entry.pick) assert.ok(entry.pick.own || entry.pick.options.every((option) => Object.hasOwn(glossary, option)), `${id}:${entry.line} mixes two languages`);
        if (!entry.pick?.own) continue;
        // The right one too: until 2026-12-24 this asked for the bridge form here, and the screen printed it among French ones.
        assert.equal(entry.pick.options[entry.pick.answer], glossary[run.lines[entry.line]!.bridge]!.trim());
      }
    }
  });
}

test("without tables for the reader's language no claim is asked, true or false", () => {
  const data = courseData("fr-ch");
  const claims = data.bank.items.filter((item) => item.kind === "verify");
  assert.deepEqual(glossedOnly(claims, Object.fromEntries(claims.map((c) => [(c as VerifyItem).truth, "x"])), undefined), []);
});

test("a Swiss German page reads the German meanings where the course is bridged through English", () => {
  assert.equal(learnerLanguage("gsw", ["de"]), "de");
  assert.equal(learnerLanguage("gsw", ["en", "fr"]), null);
  assert.equal(learnerLanguage("rm", ["de"]), null);
});
