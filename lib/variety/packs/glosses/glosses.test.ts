import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { courseData } from "../../../course/data.ts";
import { COURSES, DEFAULT_COURSE } from "../../../course/registry.ts";
import { machineMayRead } from "../../../domain/check/listening-voices.ts";
import { coverageOf, glossable, GLOSS_SECTIONS, orphans, type Glossable } from "../../../domain/meaning/coverage.ts";
import { meaningOf, shownMeaning } from "../../../domain/meaning/meaning.ts";
import { LOCALES } from "../../../i18n/locales.ts";
import { glossaryOf, type GlossSet } from "../../gloss.ts";
import { glossLocales, hasGlosses, loadGlosses } from "./index.ts";

/** Every set of every course, beside what that course expects of it. */
const SETS: [course: string, locale: string, set: GlossSet, expected: Glossable][] = [];
for (const { id } of COURSES) {
  if (glossLocales(id).length === 0) continue;
  const data = courseData(id);
  // A course whose lines a machine may say has listening checks open to everybody.
  const heard = machineMayRead(data.pack) ? [...data.bank.listening.values()].flatMap((forms) => Object.values(forms).flat().flatMap((item) => item.options)) : [];
  const expected = glossable(data.pack, data.situations, data.bank.items, heard);
  for (const locale of glossLocales(id)) SETS.push([id, locale, (await loadGlosses(id, locale))!, expected]);
}

describe("which interface languages have glosses", () => {
  test("only languages the site speaks, and never the bridge itself or its dialect", () => {
    const locales = glossLocales(DEFAULT_COURSE.id);
    for (const locale of locales) assert.ok((LOCALES as readonly string[]).includes(locale), `${locale} is not an interface language`);
    for (const none of ["de", "gsw", "rm"]) assert.equal(hasGlosses(DEFAULT_COURSE.id, none), false, none);
    assert.deepEqual([...locales].sort(), ["en", "fr", "it", "ru"]);
  });

  test("a course or a language without a set loads nothing, and no course is listed that does not exist", async () => {
    assert.equal(await loadGlosses(DEFAULT_COURSE.id, "de"), null);
    assert.equal(await loadGlosses("no-such-course", "en"), null);
    assert.deepEqual(glossLocales("no-such-course"), []);
    assert.ok(COURSES.some((c) => glossLocales(c.id).length > 0));
  });
});

for (const [course, locale, set, EXPECTED] of SETS) {
  describe(`the ${locale} glosses of ${course}`, () => {
    test("say which language they are and who wrote them, and claim no review that named nobody", () => {
      assert.equal(set.locale, locale);
      assert.match(set.provenance.date, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(set.provenance.by.trim());
      if (set.provenance.reviewed) {
        assert.doesNotMatch(set.provenance.by, /machine|draft/i, "a reviewed set names the person who reviewed it");
      }
    });

    test("every key is the bridge form of an entry that exists", () => {
      const lost = orphans(set, EXPECTED);
      assert.deepEqual(lost, [], `glosses for entries that are gone or were reworded:\n  ${lost.join("\n  ")}`);
    });

    test("no gloss is empty, padded or the key repeated back", () => {
      for (const section of GLOSS_SECTIONS) {
        for (const [bridge, gloss] of Object.entries(set[section])) {
          assert.ok(gloss.trim(), `${section}: «${bridge}» has an empty gloss`);
          assert.equal(gloss, gloss.trim(), `${section}: «${bridge}» is padded`);
          assert.ok(!/\s{2,}|\n/.test(gloss), `${section}: «${bridge}» has stray whitespace`);
        }
      }
    });

    test("a bridge form glossed in two sections says the same thing in both", () => {
      const seen = new Map<string, string>();
      for (const section of GLOSS_SECTIONS) {
        for (const [bridge, gloss] of Object.entries(set[section])) {
          assert.equal(seen.get(bridge) ?? gloss, gloss, `«${bridge}» has two different glosses`);
          seen.set(bridge, gloss);
        }
      }
    });

    test("every glossed meaning is shown by the rule, and an unglossed one falls back to the bridge form", () => {
      const glossary = glossaryOf(set);
      for (const bridge of Object.keys(glossary)) {
        assert.deepEqual(shownMeaning(meaningOf(bridge, glossary), "none"), { gloss: glossary[bridge] });
      }
      assert.deepEqual(shownMeaning(meaningOf("ein Satz ohne Glosse", glossary), "none"), { bridge: "ein Satz ohne Glosse" });
    });

    test("every word, scene line and hand-written question text has one", () => {
      // HEIDI.md §4 says these exist for all of the course. Seventeen new
      // scenes arrived without theirs (381 lines), and the claim was false
      // until this was a test rather than a sentence.
      for (const { section, glossed, total } of coverageOf(set, EXPECTED)) {
        const missing = [...EXPECTED[section]].filter((bridge) => !Object.hasOwn(set[section], bridge));
        assert.equal(glossed, total, `${section}: no ${locale} gloss for\n  ${missing.slice(0, 10).join("\n  ")}`);
      }
    });

    test("coverage is counted against the course, not against the file", () => {
      for (const { glossed, total } of coverageOf(set, EXPECTED)) {
        assert.ok(glossed <= total);
        assert.ok(total > 0);
      }
    });
  });
}

test("Russian Swiss French number distractors preserve their value", async () => {
  const set = await loadGlosses("fr-ch", "ru");
  assert.ok(set);
  const glossary = glossaryOf(set);
  // These options appear together in the bakery warm-up. A wrong numeral
  // makes a plausible answer incorrect even when all entries have a gloss.
  assert.equal(glossary.fifty, "пятьдесят");
  assert.equal(glossary.sixty, "шестьдесят");
  assert.equal(glossary.seventy, "семьдесят");
  assert.equal(glossary.ninety, "девяносто");
});

test("Russian Swiss French glosses do not repeat a word accidentally", async () => {
  const set = await loadGlosses("fr-ch", "ru");
  assert.ok(set);
  for (const section of GLOSS_SECTIONS) {
    for (const [bridge, gloss] of Object.entries(set[section])) {
      assert.doesNotMatch(gloss, /(?:^|[^\p{L}])([\p{L}]{3,})\s+\1(?=$|[^\p{L}])/iu, `${section}: ${bridge}`);
    }
  }
});
