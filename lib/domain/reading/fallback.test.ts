import { test } from "node:test";
import assert from "node:assert/strict";
import { courseData } from "../../course/data.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";
import { fieldOf } from "../practice/kinds/field.ts";
import { questionsFor } from "./questions.ts";
import { inPack } from "../../variety/scope.ts";

/**
 * READING FOR A COURSE LEARNT FROM ZERO. Every text ends on a word question,
 * and such a course practises few meaning questions (it asks its words by
 * card and translation), so its texts waited off the shelf: Swiss Italian
 * showed 4 of 17, Swiss French 14 of 21, Romansh 3 of 5 (2026-12-17). A text
 * no practised question can end now asks one of the course's other meaning
 * questions (`Shelf.fallbackMeanings`), held to the same standard. Swiss
 * Standard German had no meaning question at all, for want of word fields,
 * and showed 0 of 16 until it had them (`de-ch-semantic.ts`).
 */

test("a course learnt from zero shows the texts its own meaning questions can end", () => {
  for (const [id, before] of [["it-ch", 4], ["fr-ch", 14], ["rm", 3], ["de-ch", 0]] as const) {
    const shelf = courseData(id).reading;
    assert.ok(shelf.shelf.length > before, `${id}: ${shelf.shelf.length} texts, ${before} before`);
  }
});

test("every text on such a shelf ends on a word question that meets the standard and explains its wrong answers", () => {
  for (const id of ["it-ch", "fr-ch", "rm", "de-ch"]) {
    const data = courseData(id);
    const { reading } = data;
    for (const text of reading.shelf) {
      const word = inPack(data.pack, () => questionsFor(text, { scenes: data.runScenes, meanings: reading.meaningItems, fallback: reading.fallbackMeanings, authored: () => 0 })).at(-1)!;
      assert.equal(word.kind, "word", `${id} ${text.id}`);
      const item = word.item as { options: readonly string[]; answer: number; optionsIn: string; lesson?: unknown; source: { kind: string; word?: string } };
      assert.equal(item.optionsIn, "bridge", `${id} ${text.id}: asked what the word means`);
      assert.equal(new Set(item.options).size, item.options.length, `${id} ${text.id}: no option twice`);
      assert.ok(item.options.length >= 3 && item.answer >= 0 && item.answer < item.options.length);
      assert.ok(item.source.kind === "word" && item.source.word && fieldOf(data.pack, item.source.word), `${id} ${text.id}: a word of a field, so its wrong answers are of that field`);
      assert.ok(word.said && word.focus && word.said.includes(word.focus), `${id} ${text.id}: the word is asked in its sentence`);
    }
  }
});

test("a fallback question is tried only where no practised one ends the text: the default course's shelf is as it was", () => {
  const data = courseData(ACTIVE_COURSE.id);
  const { reading } = data;
  for (const text of reading.shelf) {
    const own = questionsFor(text, { scenes: data.runScenes, meanings: reading.meaningItems, authored: () => 0 }).at(-1);
    const both = questionsFor(text, { scenes: data.runScenes, meanings: reading.meaningItems, fallback: reading.fallbackMeanings, authored: () => 0 }).at(-1);
    assert.deepEqual(both, own, text.id);
  }
});
