import { test } from "node:test";
import assert from "node:assert/strict";
import { SWISS_FRENCH } from "./fr-ch.ts";
import { SWISS_ITALIAN } from "./it-ch.ts";
import { ENGLISH } from "./en.ts";
import { ROMANSH } from "./rm.ts";
import { SWISS_STANDARD_GERMAN } from "./de-ch.ts";
import { meaningItems } from "../../domain/practice/kinds/question.ts";
import { situationsFor } from "../../situations/active.ts";
import { courseData } from "../../course/data.ts";
import { COURSES } from "../../course/registry.ts";
import { resembles } from "../../text/look-alike.ts";

/**
 * The word fields of the courses entered from zero (`de-ch-semantic.ts`,
 * `fr-ch-semantic.ts`, `it-ch-semantic.ts`, `rm-semantic.ts`): the same rules the Zurich fields are
 * held to (`practice/kinds/distractors.test.ts`), and what they are for — a
 * heard line in a guided run has a question again.
 */
const PACKS = [SWISS_STANDARD_GERMAN, SWISS_FRENCH, SWISS_ITALIAN, ROMANSH, ENGLISH];

for (const pack of PACKS) {
  test(`${pack.name}: every word in a field is a one-word headword, in one field only`, () => {
    const headwords = new Set((pack.vocabulary ?? []).map((v) => v.target.trim()));
    const seen = new Map<string, string>();
    for (const [field, words] of Object.entries(pack.semanticFields ?? {})) {
      for (const word of words) {
        assert.ok(headwords.has(word), `${word} (${field}) is not a headword`);
        assert.ok(!/\s/.test(word), `${word} (${field}) is more than one word: no meaning question can ask it`);
        assert.equal(seen.get(word), undefined, `${word} is in ${seen.get(word)} and ${field}`);
        seen.set(word, field);
      }
    }
    for (const field of Object.keys(pack.fieldDecoys ?? {})) assert.ok(pack.semanticFields?.[field], `decoys for no field: ${field}`);
  });

  test(`${pack.name}: every wrong meaning is the field's own, and no option is the giveaway`, () => {
    const lines = situationsFor(pack).flatMap((p) => p.situations.flatMap((s) => s.phrases));
    const items = meaningItems(pack, { lines }).filter((item) => item.optionsIn === "bridge");
    assert.ok(items.length >= 15, `only ${items.length} meaning questions`);
    const fieldOfGloss = new Map<string, string>();
    for (const [field, words] of Object.entries(pack.semanticFields ?? {})) {
      for (const word of words) {
        const entry = pack.vocabulary?.find((v) => v.target === word);
        if (entry) fieldOfGloss.set(entry.bridge.trim(), field);
      }
      for (const decoy of pack.fieldDecoys?.[field] ?? []) fieldOfGloss.set(decoy, field);
    }
    let alike = 0;
    for (const item of items) {
      const word = item.focus ?? "";
      const own = pack.vocabulary?.find((v) => v.target === word);
      const field = fieldOfGloss.get(own?.bridge.trim() ?? "");
      for (const [i, option] of item.options.entries()) {
        if (i === item.answer || option === own?.mistakenFor) continue;
        assert.equal(fieldOfGloss.get(option), field, `${word}: «${option}» is not of the field ${field}`);
      }
      const looks = item.options.map((o) => resembles(word, o));
      if (looks.indexOf(Math.max(...looks)) === item.answer) alike++;
    }
    // Picking the option that looks most like the word must not beat chance by much.
    assert.ok(alike / items.length <= 0.45, `the look-alike solver is right on ${((alike / items.length) * 100).toFixed(0)}%`);
  });
}

test("a heard line of a guided run has a question again (2026-12-16: none had one)", () => {
  // Counted when the fields and the English near misses were added: 55, 26, 3
  // (2026-12-16), and 66 of 154 in Swiss Standard German (2026-12-17).
  const floors: Readonly<Record<string, number>> = { "de-ch": 55, "fr-ch": 45, "it-ch": 20, rm: 3, en: 40 };
  for (const [id, floor] of Object.entries(floors)) {
    assert.ok(COURSES.some((c) => c.id === id));
    const asked = courseData(id).runScenes.reduce((n, scene) => n + scene.follow.length, 0);
    assert.ok(asked >= floor, `${id}: ${asked} heard lines asked, fewer than ${floor}`);
  }
});

test("every interest field of a course from zero names its own headwords and scenes", async () => {
  const { fieldsFor } = await import("../fields.ts");
  for (const pack of PACKS) {
    const headwords = new Set((pack.vocabulary ?? []).map((v) => v.target));
    const scenes = new Set(situationsFor(pack).flatMap((p) => p.situations.map((s) => s.id)));
    const fields = fieldsFor(pack);
    assert.ok(Object.keys(fields).length >= 3, `${pack.name}: ${Object.keys(fields).length} interests`);
    for (const [interest, field] of Object.entries(fields)) {
      for (const word of field.words) assert.ok(headwords.has(word), `${pack.name} ${interest}: ${word} is not a headword`);
      for (const scene of field.scenes) assert.ok(scenes.has(scene), `${pack.name} ${interest}: ${scene} is not a scene`);
    }
  }
});
