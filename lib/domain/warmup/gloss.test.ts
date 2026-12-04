import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PACK_ITEMS } from "../practice/published.ts";
import { LADDER, OPENER } from "./ladder.ts";
import { glossaryOf } from "../../variety/gloss.ts";
import { glossLocales, loadGlosses } from "../../variety/packs/glosses/index.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";
import { getDictionary } from "../../i18n/index.ts";
import { LOCALES } from "../../i18n/locales.ts";
import { meaningOf, shownMeaning, shownText } from "../meaning/meaning.ts";

/**
 * An English reader on `/en/warmup/session` got a Zurich line and four German
 * readings with nothing in English. The warm-up now offers the gloss in one
 * tap (`GlossOffer`), which only helps if every reading it can show HAS one.
 */
const WARMUP = new Set([OPENER, ...LADDER.flat()]);
const items = PACK_ITEMS.filter((item) => WARMUP.has(item.id));

test("every warm-up reading has a gloss in every language that offers them", async () => {
  assert.ok(items.length >= WARMUP.size, "a warm-up id names no question");
  for (const locale of glossLocales(ACTIVE_COURSE.id)) {
    const set = await loadGlosses(ACTIVE_COURSE.id, locale);
    assert.ok(set, locale);
    const glossary = glossaryOf(set);
    for (const item of items) {
      assert.ok("optionsIn" in item && item.optionsIn === "bridge", `${item.id}'s readings are not German meanings`);
      for (const option of item.options) {
        assert.ok(meaningOf(option, glossary).gloss, `${locale} has no gloss for «${option}» (${item.id})`);
      }
    }
  }
});

test("the offer answers «some»: the German stays and the reader's language is added", async () => {
  const glossary = glossaryOf((await loadGlosses(ACTIVE_COURSE.id, "en"))!);
  const opener = items.find((item) => item.id === OPENER)!;
  assert.ok("options" in opener);
  const option = opener.options[opener.answer as number]!;
  const shown = shownMeaning(meaningOf(option, glossary), "some");
  assert.equal(shown.bridge, option);
  assert.ok(shown.gloss && shown.gloss !== option);
  assert.match(shownText(shown), / · /);
});

test("every interface language says the offer, and the warm-up shows it under the line", () => {
  for (const locale of LOCALES) assert.ok(getDictionary(locale).meaning.offer.trim(), `${locale} has no gloss offer`);
  assert.match(getDictionary("en").meaning.offer, /English/);

  const meaning = readFileSync(fileURLToPath(new URL("../../../app/[locale]/_components/shared/meaning.tsx", import.meta.url)), "utf8");
  assert.match(meaning, /export function GlossOffer/);
  assert.match(meaning, /set\(on \? DEFAULT_BRIDGE_LEVEL : "some"\)/, "the offer must answer «some», never replace the German");

  const session = readFileSync(fileURLToPath(new URL("../../../app/[locale]/_components/warmup/warmup-session.tsx", import.meta.url)), "utf8");
  assert.match(session, /<QuestionCard key=\{item\.id\}.*\/>\s*<GlossOffer label=\{meaningT\.offer\} labelIn=\{meaningT\.offerIn\} offLabel=\{meaningT\.offerOff\} \/>/);
  // A learner whose meanings are in another language than the page is offered THAT language by name.
  for (const locale of LOCALES) assert.match(getDictionary(locale).meaning.offerIn, /\{language\}/, `${locale}: the offer cannot name the chosen language`);
});

test("the offer switches both ways: with the gloss on it says so and turns it off", () => {
  for (const locale of LOCALES) assert.ok(getDictionary(locale).meaning.offerOff.trim(), `${locale} has no switch-off label`);
  const meaning = readFileSync(fileURLToPath(new URL("../../../app/[locale]/_components/shared/meaning.tsx", import.meta.url)), "utf8");
  const offer = meaning.slice(meaning.indexOf("export function GlossOffer"));
  assert.doesNotMatch(offer, /answered\) return null/, "the offer must not disappear once the gloss is on");
  assert.match(offer, /set\(on \? DEFAULT_BRIDGE_LEVEL : "some"\)/);
  assert.match(offer, /on \? offLabel : offer/);
});

test("the opener asks in «du», as the line it plays does", () => {
  const opener = items.find((item) => item.id === OPENER)!;
  assert.ok("options" in opener);
  for (const option of opener.options) assert.doesNotMatch(option, /\bSie\b/, option);
  assert.match(opener.options[opener.answer as number]!, /^Ob du schon etwas Zürichdeutsch verstehst$/);
});
