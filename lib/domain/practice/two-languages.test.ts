import { test } from "node:test";
import assert from "node:assert/strict";
import { PACK_ITEMS } from "./published.ts";
import { bridgeTextsOf, glossedOnly, isGlossed } from "./glossed.ts";
import { effectiveBridgeLevel, learnerLanguage, meaningOf, shownMeaning, type BridgeLevel } from "../meaning/meaning.ts";
import { glossaryOf } from "../../variety/gloss.ts";
import { glossLocales, loadGlosses } from "../../variety/packs/glosses/index.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";
import { getDictionary } from "../../i18n/index.ts";
import { LOCALES } from "../../i18n/locales.ts";

/**
 * DHE-21: a drill screen has at most two languages — Zurich German and the
 * reader's own. A matrix of (page × the level the reader answered × whether
 * Standard German was asked for), over every vocabulary, article and form
 * question the course asks, measured on what `<Meaning>` would print.
 *
 * It tests the rule (`useMeaning` is `shownMeaning` over `effectiveBridgeLevel`)
 * rather than a rendered page: the pages are client components that need a
 * router, and the rule is one pure function the hook only calls.
 */
const available = glossLocales(ACTIVE_COURSE.id);

type Case = { name: string; page: string; stored: BridgeLevel | null; expects: "gloss" | "bridge" | "both" };
const CASES: Case[] = [
  { name: "en page, nothing answered", page: "en", stored: null, expects: "gloss" },
  { name: "ru page, nothing answered", page: "ru", stored: null, expects: "gloss" },
  { name: "fr page, nothing answered", page: "fr", stored: null, expects: "gloss" },
  { name: "it page, nothing answered", page: "it", stored: null, expects: "gloss" },
  { name: "de page", page: "de", stored: null, expects: "bridge" },
  { name: "gsw page", page: "gsw", stored: null, expects: "bridge" },
  { name: "rm page", page: "rm", stored: null, expects: "bridge" },
  { name: "en page + Standard German asked for", page: "en", stored: "some", expects: "both" },
  { name: "en page, says German is good", page: "en", stored: "good", expects: "bridge" },
  { name: "ru page, says German is none", page: "ru", stored: "none", expects: "gloss" },
];

test("what a drill prints in each page × setting: the reader's language, Standard German only when asked for", async () => {
  for (const c of CASES) {
    const language = learnerLanguage(c.page, available);
    const glossary = language ? glossaryOf((await loadGlosses(ACTIVE_COURSE.id, language))!) : null;
    const level = effectiveBridgeLevel(c.stored, language);
    const items = glossedOnly(PACK_ITEMS, glossary).filter((i) => bridgeTextsOf(i).length > 0);
    assert.ok(items.length > 500, `${c.name}: ${items.length} drill items left`);
    for (const item of items) {
      for (const text of bridgeTextsOf(item)) {
        const shown = shownMeaning(meaningOf(text, glossary), level);
        if (c.expects === "gloss") assert.ok(shown.gloss && shown.bridge === undefined, `${c.name}: ${item.id} «${text}» shows ${JSON.stringify(shown)}`);
        if (c.expects === "bridge") assert.ok(shown.bridge === text && shown.gloss === undefined, `${c.name}: ${item.id}`);
        if (c.expects === "both") assert.ok(shown.bridge === text && shown.gloss, `${c.name}: ${item.id}`);
      }
    }
  }
});

test("the profile's «explain in» language no longer adds a third language: the page decides", () => {
  // Russian chosen on an English page: the language is English.
  assert.equal(learnerLanguage("en", available), "en");
  // And a page the course has no glosses for stays German, whatever was chosen elsewhere.
  assert.equal(learnerLanguage("gsw", available), null);
});

test("an item with a meaning that has no gloss is not asked on a page with glosses, rather than shown in German", () => {
  const item = PACK_ITEMS.find((i) => i.kind === "article")!;
  assert.ok(isGlossed(item, { [item.kind === "article" ? item.bridge : ""]: "x" }));
  assert.ok(!isGlossed(item, {}));
  assert.deepEqual(glossedOnly([item], {}), []);
  assert.deepEqual(glossedOnly([item], null), [item], "no glossary (a German page) filters nothing");
});

test("the drill's own words exist in every interface language and are the language's own, not English", () => {
  const en = getDictionary("en").practice;
  for (const locale of LOCALES) {
    const t = getDictionary(locale).practice;
    for (const key of ["modes", "choose", "tap", "type", "tapAsk", "typeAsk", "typeLabel"] as const) {
      assert.ok(t.conjugate[key].trim(), `${locale}.conjugate.${key}`);
      if (locale !== "en") assert.notEqual(t.conjugate[key], en.conjugate[key], `${locale}.conjugate.${key} is still English`);
    }
    for (const key of ["ask", "label"] as const) {
      assert.ok(t.articleType[key].trim(), `${locale}.articleType.${key}`);
      if (locale !== "en") assert.notEqual(t.articleType[key], en.articleType[key], `${locale}.articleType.${key} is still English`);
    }
    assert.ok(getDictionary(locale).meaning.offer.trim() && getDictionary(locale).meaning.offerOff.trim(), `${locale} meaning offer`);
  }
});

test("the three ways of answering have one name each, the same on every screen, and none is the old «Antippen/Tippen»", () => {
  for (const locale of LOCALES) {
    const t = getDictionary(locale).practice;
    assert.equal(t.conjugate.choose, t.habit.choose, locale);
    assert.equal(t.conjugate.tap, t.habit.tap, locale);
    assert.equal(t.conjugate.type, t.habit.type, locale);
    assert.equal(t.answerHow.tap, t.habit.tap, locale);
    assert.equal(t.answerHow.type, t.habit.type, locale);
    assert.equal(new Set([t.habit.choose, t.habit.tap, t.habit.type]).size, 3, `${locale}: two ways share a name`);
  }
  assert.deepEqual(
    ["choose", "tap", "type"].map((k) => getDictionary("de").practice.habit[k as "choose"]),
    ["Wählen", "Zusammensetzen", "Schreiben"],
  );
  assert.deepEqual(
    ["choose", "tap", "type"].map((k) => getDictionary("en").practice.habit[k as "choose"]),
    ["Choose", "Build it", "Write"],
  );
});

test("the chosen way is remembered: a stored habit reads back, anything else does not", async () => {
  const { decodeHabit } = await import("./habit.ts");
  for (const way of ["choose", "tap", "type"]) assert.equal(decodeHabit(JSON.stringify(way)), way);
  for (const raw of ["", "tipp", "null", "3"]) assert.equal(decodeHabit(raw), null);
});
