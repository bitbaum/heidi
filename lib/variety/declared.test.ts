import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { FORM_CATEGORIES, formLabelsOf, spellingOf, type VarietyPack } from "./pack.ts";
import { ZURICH_GERMAN } from "./packs/gsw-zh.ts";
import { UKRAINIAN } from "./packs/uk.ts";
import { SWISS_STANDARD_GERMAN } from "./packs/de-ch.ts";
import { SWISS_ITALIAN } from "./packs/it-ch.ts";
import { SWISS_FRENCH } from "./packs/fr-ch.ts";
import { ROMANSH } from "./packs/rm.ts";
import { VARIETY } from "./active.ts";
import { getDictionary, LOCALES } from "../i18n/index.ts";
import { articleItems, formItems } from "../domain/practice/kinds/vocabulary.ts";
import { articlesBefore } from "./elision.ts";

/**
 * WHAT A PACK USES, IT DECLARES.
 *
 * `Article`, `FormLabel` and `VocabularyGroup` were closed unions of the
 * Zurich values, which made a wrong article a type error and made the
 * contract for every variety Zurich-shaped. They are open now, and these
 * tests are what the unions were for: over EVERY pack, a value an entry uses
 * that the pack did not declare fails the build.
 */
const PACKS: readonly VarietyPack[] = [ZURICH_GERMAN, UKRAINIAN, SWISS_STANDARD_GERMAN, SWISS_ITALIAN, SWISS_FRENCH, ROMANSH];

for (const pack of PACKS) {
  describe(`${pack.name}: forms, articles and groups are the pack's own`, () => {
    const words = pack.vocabulary ?? [];

    test("every article used is one the pack declares", () => {
      const target = pack.articles?.target ?? [];
      const bridge = Object.keys(pack.articles?.fromBridge ?? {});
      for (const word of words) {
        if (word.article) assert.ok(target.includes(word.article), `${word.target}: "${word.article}" is not an article of ${pack.name}`);
        if (word.bridgeArticle) assert.ok(bridge.includes(word.bridgeArticle), `${word.target}: "${word.bridgeArticle}" is not a bridge article`);
      }
      for (const [from, to] of Object.entries(pack.articles?.fromBridge ?? {})) {
        assert.ok(target.includes(to), `${from} maps to "${to}", which is not declared`);
      }
      if (pack.articles) assert.equal(new Set(target).size, target.length);
    });

    test("every form label is one of the pack's persons or a grammatical category", () => {
      const allowed = formLabelsOf(pack);
      for (const word of words) {
        for (const form of word.forms ?? []) {
          assert.ok(allowed.includes(form.label), `${word.target}: the label "${form.label}" is not declared`);
        }
      }
      for (const label of Object.keys(pack.subjects ?? {})) {
        assert.ok((pack.persons ?? []).includes(label), `a subject is given for "${label}", which is not a person of the pack`);
      }
      for (const label of Object.keys(pack.personOf ?? {})) {
        assert.ok((pack.persons ?? []).includes(label), `a grammatical person is given for "${label}", which is not a person of the pack`);
      }
      for (const category of FORM_CATEGORIES) {
        assert.ok(!(pack.persons ?? []).includes(category), `"${category}" is a category, not a person`);
      }
    });

    test("every group used is declared, in the order the list shows them", () => {
      const groups = pack.vocabularyGroups ?? [];
      assert.equal(new Set(groups).size, groups.length);
      for (const word of words) assert.ok(groups.includes(word.group), `${word.target}: the group "${word.group}" is not declared`);
    });

    test("the case-folding locale is a real one, and respellings exist only without a standard", () => {
      assert.doesNotThrow(() => Intl.getCanonicalLocales(pack.orthography.locale));
      assert.ok(pack.orthography.locale.trim());
      if (pack.orthography.standardised) {
        assert.equal(pack.orthography.respellings, undefined, "a standardised spelling has no free respellings");
      }
      for (const [from, to] of spellingOf(pack).respellings) {
        assert.ok(from && from !== to, "a respelling must change something");
        assert.equal(from, from.toLocaleLowerCase(pack.orthography.locale), "respellings are applied to lower-cased text");
      }
    });

    test("the voices are ranked so that a narrower language is never shadowed by a wider one", () => {
      const ranks = pack.speech.voices;
      assert.ok(ranks.length > 0, "a pack that lists no voice can never be read aloud, and should say so by choice");
      ranks.forEach((rank, i) => {
        assert.equal(rank.lang, rank.lang.toLowerCase());
        assert.ok(rank.claim.trim());
        for (const earlier of ranks.slice(0, i)) {
          assert.ok(
            rank.lang !== earlier.lang && !rank.lang.startsWith(`${earlier.lang}-`),
            `${rank.lang} can never match: ${earlier.lang} comes first and already covers it`,
          );
        }
      });
    });

    test("the questions generated from the list use only what the pack declared", () => {
      for (const item of articleItems(pack)) {
        // The pack's articles that can stand before this noun (`elision.ts`), at least two.
        assert.deepEqual(item.options, articlesBefore(pack.articles!.target, item.noun, pack.speech.vowels));
        assert.ok(item.options.length >= 2, `${item.id} offers one article`);
        assert.ok(item.answer >= 0 && item.answer < item.options.length);
      }
      const persons = pack.persons ?? [];
      for (const item of formItems(pack)) assert.ok(persons.includes(item.label), `${item.id} asks about "${item.label}"`);
    });
  });
}

describe("the contract is not shaped like its first pack", () => {
  test("a variety without articles asks no article question, and its paradigm uses its own pronouns", () => {
    assert.equal(UKRAINIAN.articles, undefined);
    assert.deepEqual(articleItems(UKRAINIAN), []);
    const asked = formItems(UKRAINIAN);
    assert.deepEqual(asked.map((i) => i.label), ["я", "ти", "він"]);
    assert.deepEqual(asked[0]!.options, ["роблю", "робиш", "робить"]);
  });

  test("the Zurich article questions are the ones that were asked before the pack declared its articles", () => {
    const items = articleItems(ZURICH_GERMAN);
    assert.ok(items.length >= 5);
    for (const item of items) {
      assert.deepEqual(item.options, ["de", "d", "s"]);
      const entry = ZURICH_GERMAN.vocabulary!.find((w) => w.target === item.noun)!;
      const same = { der: "de", die: "d", das: "s" }[entry.bridgeArticle as "der" | "die" | "das"];
      assert.notEqual(same, entry.article, `${item.noun} follows the mapping and should not be asked`);
    }
  });
});

describe("the taught pack's keys are words in every interface language", () => {
  test("every person and category label has a translation", () => {
    for (const locale of LOCALES) {
      const persons: Record<string, string> = getDictionary(locale).practice.persons;
      for (const label of formLabelsOf(VARIETY)) {
        assert.ok(persons[label]?.trim(), `${locale} has no word for the form label "${label}"`);
      }
    }
  });
});
