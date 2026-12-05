import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PACK_ITEMS } from "./published.ts";
import { drillRedirect, effectiveBridgeLevel, learnerLanguage, meaningOf, shownMeaning } from "../meaning/meaning.ts";
import { glossaryOf } from "../../variety/gloss.ts";
import { glossLocales, loadGlosses } from "../../variety/packs/glosses/index.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";
import { ZURICH_GERMAN as PACK } from "../../variety/packs/gsw-zh.ts";
import { getDictionary } from "../../i18n/index.ts";
import { modeMatters } from "./habit.ts";

/**
 * G's screenshot, 2026-12-05: vocab drill 6/8, «Velo». Route `/en`, profile
 * language Russian, known languages French. It showed English buttons, each
 * option as «Fahrrad · велосипед» (three languages in one button), the word
 * with no article, «Velo — Fahrrad · велосипед» on the card and «Like «vélo»
 * (French)». Reproduced here as the data every part of that screen is made of
 * (the views are client components and the tests run without a DOM; what they
 * print is these strings and these rules).
 */
const AVAILABLE = glossLocales(ACTIVE_COURSE.id);
const CYRILLIC = /\p{Script=Cyrillic}/u;
const LATIN = /[A-Za-zÄÖÜäöüéèàç]/;

test("the profile says Russian on the English route: the drill moves to the Russian route, one language for buttons and meanings", () => {
  assert.equal(drillRedirect("en", "ru", AVAILABLE), "ru");
  assert.equal(drillRedirect("ru", "ru", AVAILABLE), null, "already there: no loop");
  assert.equal(drillRedirect("en", null, AVAILABLE), null);
  assert.equal(drillRedirect("en", "pl", AVAILABLE), null, "a language the course has no glosses in cannot be served");
  assert.equal(learnerLanguage("ru", AVAILABLE), "ru");
});

test("«Velo»: prompt «s Velo», options in Russian ONLY, the card «s Velo — велосипед», no German, no English, no French", async () => {
  const item = PACK_ITEMS.find((i) => i.id === "meaning:velo");
  assert.ok(item && item.kind === "meaning" && item.optionsIn === "bridge", "the Velo meaning question exists");
  const glossary = glossaryOf((await loadGlosses(ACTIVE_COURSE.id, "ru"))!);
  // A stored level «some» (once written by choosing the language) does not bring the German back: only the switch does.
  const level = effectiveBridgeLevel(null, "ru");
  assert.equal(level, "none");

  // The prompt: the word with its article.
  assert.equal(`${item.focusArticle} ${item.said}`, "s Velo");

  // The options: the Russian gloss alone, never «Standard German · Russian».
  for (const option of item.options) {
    const shown = shownMeaning(meaningOf(option, glossary), level);
    assert.equal(shown.bridge, undefined, `«${option}» still shows its German`);
    assert.ok(shown.gloss && CYRILLIC.test(shown.gloss) && !LATIN.test(shown.gloss), `«${option}» is not Russian alone: ${shown.gloss}`);
  }
  const right = shownMeaning(meaningOf(item.options[item.answer]!, glossary), level);
  assert.equal(right.gloss, "велосипед");

  // The card under the answer: the word with its article, and its Russian meaning.
  const entry = PACK.vocabulary!.find((e) => e.target === "Velo")!;
  assert.equal(`${entry.article} ${entry.target}`, "s Velo");
  assert.equal(shownMeaning(meaningOf(entry.bridge, glossary), level).gloss, "велосипед");
  assert.equal(shownMeaning(meaningOf(entry.bridge, glossary), level).bridge, undefined);
});

test("the chrome of that screen is Russian: every word a drill screen prints comes from the Russian dictionary", () => {
  const ru = getDictionary("ru").practice;
  const en = getDictionary("en").practice;
  for (const text of [ru.ask.meaning, ru.next, ru.check, ru.skip, ru.habit.choose, ru.habit.tap, ru.habit.type, ru.conjugate.modes]) {
    assert.ok(CYRILLIC.test(text), text);
  }
  assert.notEqual(ru.ask.meaning, en.ask.meaning);
});

test("no French kin line and no side language on a drill screen; the writing hint is not on the question", () => {
  const dir = fileURLToPath(new URL("../../../app/[locale]/_components/exercises/", import.meta.url));
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".tsx"))) {
    const source = readFileSync(dir + file, "utf8");
    assert.doesNotMatch(source, /KnownLine|known-line|SideLine|side-line/, `${file} draws a third language`);
  }
  const session = readFileSync(fileURLToPath(new URL("../../../app/[locale]/_components/practice/practice-session.tsx", import.meta.url)), "utf8");
  assert.doesNotMatch(session, /\{t\.typeHint\}/, "the hint belongs in settings, not on every question");
  assert.match(session, /modeMatters\(item\)/);
  // The word-meaning question is one where the way of answering changes the task, so it keeps its switch.
  assert.equal(modeMatters({ id: "meaning:velo", kind: "meaning" }), true);
});
