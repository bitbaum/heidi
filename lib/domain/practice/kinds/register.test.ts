import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { VARIETY } from "../../../variety/active.ts";
import { UKRAINIAN } from "../../../variety/packs/uk.ts";
import { LADDER_PACKS } from "../../../lexicon/active.ts";
import { glossedOnly } from "../glossed.ts";
import { registerDistance } from "../levels.ts";
import { PACK_ITEMS } from "../published.ts";
import { laddersFor, registerItems } from "./register.ts";

const items = registerItems(VARIETY);
const entries = LADDER_PACKS.flatMap((p) => p.ladders.flatMap((l) => l.entries.map((e) => ({ ladder: l.id, ...e }))));
const entry = (form: string) => entries.find((e) => e.form === form);

describe("register questions", () => {
  test("a Zurich course asks the German ladders, as its bridge", () => {
    const found = laddersFor(VARIETY);
    assert.ok(found.length > 0);
    for (const { pack, optionsIn } of found) {
      assert.equal(pack.variety, "de");
      assert.equal(optionsIn, "bridge");
    }
    assert.deepEqual(laddersFor(UKRAINIAN), [], "no Ukrainian ladders: nothing to ask");
  });

  test("there are questions, and they are published", () => {
    assert.ok(items.length >= 5, `only ${items.length}`);
    const published = new Set(PACK_ITEMS.map((i) => i.id));
    for (const item of items) assert.ok(published.has(item.id), item.id);
  });

  test("the prompt is blunt and the answer is the same concept's safe form", () => {
    for (const item of items) {
      const prompt = entry(item.german!);
      const answer = entry(item.options[item.answer]!);
      assert.ok(prompt && answer, item.id);
      assert.ok(["coarse", "casual", "child"].includes(prompt.style), `${item.id}: prompt is ${prompt.style}`);
      assert.ok(!["coarse", "casual", "child"].includes(answer.style), `${item.id}: answer is ${answer.style}`);
      assert.equal(prompt.ladder, answer.ladder, item.id);
    }
  });

  test("exactly one option means the same thing: the others are other concepts' safe forms", () => {
    for (const item of items) {
      assert.equal(item.options.length, 4, item.id);
      assert.equal(new Set(item.options).size, 4, item.id);
      const concept = entry(item.german!)!.ladder;
      const same = item.options.filter((o) => entry(o)?.ladder === concept);
      assert.deepEqual(same, [item.options[item.answer]], item.id);
    }
  });

  test("nothing unchecked is asked, as prompt, answer or decoy", () => {
    for (const item of items) {
      for (const form of [item.german!, ...item.options]) assert.equal(entry(form)?.checked, true, `${item.id}: ${form}`);
    }
  });

  test("the owner's examples are asked: kotzen → sich übergeben, abkratzen → versterben", () => {
    const answerTo = (blunt: string) => {
      const item = items.find((i) => i.german === blunt);
      return item?.options[item.answer];
    };
    assert.equal(answerTo("kotzen"), "sich übergeben");
    assert.equal(answerTo("abkratzen"), "versterben");
    assert.equal(answerTo("pinkeln"), "Wasser lassen");
  });

  test("a reader whose page has glosses meets none until every form is glossed", () => {
    assert.deepEqual(glossedOnly(items, {}), []);
    assert.equal(glossedOnly(items, null).length, items.length, "a German reader meets them all");
  });

  test("the level is the distance from the blunt word, never 1", () => {
    assert.equal(registerDistance("Kopfweh haben", "Kopfschmerzen haben"), 2);
    assert.equal(registerDistance("kotzen", "sich übergeben"), 3);
    for (const item of PACK_ITEMS) if (item.kind === "register") assert.ok(item.source.level === 2 || item.source.level === 3, item.id);
  });
});

test("a regional course asks its language's ladders as its own: Swiss French gets the French ones", () => {
  const swissFrench = { ...UKRAINIAN, tag: "fr-CH", bridges: [] };
  const found = laddersFor(swissFrench, LADDER_PACKS);
  assert.ok(found.length > 0);
  for (const f of found) {
    assert.equal(f.pack.variety, "fr");
    assert.equal(f.optionsIn, "target");
  }
  const items = registerItems(swissFrench, LADDER_PACKS);
  assert.ok(items.length > 0, "checked French rungs become questions");
});
