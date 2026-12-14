import { test } from "node:test";
import assert from "node:assert/strict";
import { PACK_ITEMS } from "./published.ts";
import { glossedOnly } from "./glossed.ts";
import type { PracticeItem } from "./types.ts";
import { explanationFor, wholeLineOf } from "./explanation.ts";
import {
  bridgeOnScreen,
  learnerLanguage,
  meaningOf,
  shownBridgeLevel,
  shownLine,
  shownMeaning,
  type BridgeLevel,
  type Glossary,
  type ShownMeaning,
} from "../meaning/meaning.ts";
import { exampleLineOf } from "../vocabulary/example.ts";
import { glossaryOf } from "../../variety/gloss.ts";
import { glossLocales, loadGlosses } from "../../variety/packs/glosses/index.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";
import { DISPLAY } from "../../variety/display.ts";
import { linesSayingWord } from "../../situations/display.ts";

/**
 * QA on 9f8de40, signed in on `/en`: the panel after an answer read
 * «S Tram fahrt hüt nöd.» Das Tram fährt heute nicht., and the «müesse» page
 * «Ich ha hüt lang müesse schaffe.» Ich habe heute lange arbeiten müssen. —
 * Zurich German, Standard German and the English page around them. G: «Why
 * are there so many languages on one screen?»
 *
 * Every feedback panel (the line under the answer, `chrome.tsx`, and the
 * explanation, `explanation.tsx`) and every word page (`vocabulary/[word]`,
 * whose body is the list's `WordDetail`) is reduced here to the meanings it
 * prints and the rule each one goes through — `shownMeaning` for a meaning
 * that must be there, `shownLine` for one that may go (`<Meaning optional>`),
 * `bridgeOnScreen` for an aid in German (`<ForBridgeReaders>`). The views are
 * client components that need a router; what they print is these strings
 * under these rules, the way `two-languages.test.ts` holds the drills.
 *
 * For en, ru, fr and it at the default setting: no Standard German anywhere,
 * and every meaning that must be there is in the reader's language. For de
 * with the bridge: Standard German and no gloss, so again two languages.
 */
const AVAILABLE = glossLocales(ACTIVE_COURSE.id);
const CYRILLIC = /\p{Script=Cyrillic}/u;

/**
 * `must`: drawn through `shownMeaning` (never empty). Otherwise through
 * `shownLine`; `empty` marks the one line allowed to come back with nothing on a
 * page with glosses (a verb form beside its person), every other must still
 * show its gloss.
 */
type Printed = { where: string; text: string; must: boolean; empty?: boolean };
type Screen = { name: string; printed: Printed[]; germanAids: string[] };

function feedbackPanels(items: readonly PracticeItem[] = PACK_ITEMS): Screen[] {
  return items.map((item) => {
    const e = explanationFor(item);
    const printed: Printed[] = [];
    const must = (where: string, text: string | undefined) => text?.trim() && printed.push({ where, text, must: true });
    const may = (where: string, text: string | undefined) => text?.trim() && printed.push({ where, text, must: false });
    // chrome.tsx, under the answer
    may("whole line", wholeLineOf(item, e)?.bridge);
    if (item.kind === "form" || item.kind === "article") must("answer line", item.bridge);
    // explanation.tsx
    must("listen", e.listen?.means);
    for (const [slot, value] of Object.entries(e.lesson?.slots ?? {})) if (slot === "means" || slot === "trap") must(`lesson ${slot}`, value);
    for (const line of [...(e.also?.same ?? []), ...(e.also?.other ?? [])]) may("also", line.bridge);
    must("word", e.word?.bridge);
    may("example", e.word?.example?.bridge);
    for (const phrase of [e.scene?.before, e.scene?.phrase, e.scene?.after]) may("scene", phrase?.bridge);
    return { name: item.id, printed, germanAids: e.word?.mistakenFor ? [e.word.mistakenFor] : [] };
  });
}

function wordPages(): Screen[] {
  return DISPLAY.vocabulary.map((word) => {
    const printed: Printed[] = [{ where: "headline", text: word.bridge, must: true }];
    const example = exampleLineOf(word, linesSayingWord(word.target));
    if (example) printed.push({ where: "example", text: example.bridge, must: false });
    for (const form of word.forms ?? []) printed.push({ where: `form ${form.label}`, text: form.bridge, must: false, empty: true });
    return { name: `vocabulary/${word.target}`, printed, germanAids: word.mistakenFor ? [word.mistakenFor] : [] };
  });
}

/**
 * The headline on the word page is drawn on the server from the gloss, with
 * the German beside it inside `<ForBridgeReaders>`; with no gloss (a German
 * page) it is the German. That is `shownMeaning` plus the bridge gate.
 */
function shown(p: Printed, glossary: Glossary | null, level: BridgeLevel, language: string | null): ShownMeaning | null {
  const meaning = meaningOf(p.text, glossary);
  if (p.where === "headline") {
    const s = shownMeaning(meaning, level);
    if (s.gloss === undefined) return s;
    return bridgeOnScreen(level, language) ? { bridge: p.text, gloss: s.gloss } : { gloss: s.gloss };
  }
  return p.must ? shownMeaning(meaning, level) : shownLine(meaning, level, language);
}

const SCREENS = { "feedback panel": feedbackPanels(), "word page": wordPages() };

test("there is something to check: every published item and every word", () => {
  assert.ok(SCREENS["feedback panel"].length > 1000, `${SCREENS["feedback panel"].length} panels`);
  assert.equal(SCREENS["word page"].length, DISPLAY.vocabulary.length);
  // The two lines QA quoted are among them.
  const all = Object.values(SCREENS).flat().flatMap((s) => s.printed.map((p) => p.text));
  assert.ok(all.includes("Das Tram fährt heute nicht."));
  assert.ok(all.includes("Ich habe heute lange arbeiten müssen."));
});

for (const page of ["en", "ru", "fr", "it"]) {
  test(`/${page}, Standard German not asked for: every feedback panel and every word page is Zurich German and ${page} only`, async () => {
    const language = learnerLanguage(page, AVAILABLE);
    assert.equal(language, page);
    const glossary = glossaryOf((await loadGlosses(ACTIVE_COURSE.id, page))!);
    const level = shownBridgeLevel(null, null, language);
    assert.equal(level, "none");
    const leaks: string[] = [];
    // The panels this page can show: the session deals only what its reader
    // has a gloss for (`glossedOnly`), so a question whose answer is Standard
    // German (the polite register) never reaches it.
    const onPage = { ...SCREENS, "feedback panel": feedbackPanels(glossedOnly(PACK_ITEMS, glossary)) };
    assert.ok(onPage["feedback panel"].length > 1000, `${onPage["feedback panel"].length} panels on /${page}`);
    for (const [kind, screens] of Object.entries(onPage)) {
      for (const screen of screens) {
        for (const p of screen.printed) {
          const s = shown(p, glossary, level, language);
          if (s === null) {
            if (!p.empty) leaks.push(`${kind} ${screen.name}: ${p.where} «${p.text}» has no ${page} gloss`);
            continue;
          }
          if (s.bridge !== undefined) leaks.push(`${kind} ${screen.name}: ${p.where} shows the German «${s.bridge}»`);
          else if (page === "ru" && !CYRILLIC.test(s.gloss)) leaks.push(`${kind} ${screen.name}: ${p.where} «${s.gloss}» is not Russian`);
          else if (/\s/.test(p.text) && s.gloss === p.text) leaks.push(`${kind} ${screen.name}: ${p.where} «${s.gloss}» is the German repeated`);
        }
        if (screen.germanAids.length > 0 && bridgeOnScreen(level, language)) {
          leaks.push(`${kind} ${screen.name}: shows the German aid «${screen.germanAids[0]}»`);
        }
      }
    }
    assert.deepEqual([...new Set(leaks)].slice(0, 20), [], `${leaks.length} third-language lines`);
  });
}

test("the two lines QA saw on /en now read in English", async () => {
  const glossary = glossaryOf((await loadGlosses(ACTIVE_COURSE.id, "en"))!);
  assert.deepEqual(shownLine(meaningOf("Das Tram fährt heute nicht.", glossary), "none", "en"), { gloss: "The tram isn’t running today." });
  assert.deepEqual(shownLine(meaningOf("Ich habe heute lange arbeiten müssen.", glossary), "none", "en"), { gloss: "I had to work late today." });
});

test("/de with the bridge: Standard German and no gloss, so Zurich German and German only", () => {
  const language = learnerLanguage("de", AVAILABLE);
  assert.equal(language, null);
  for (const stored of [null, "good", "some", "none"] as const) {
    const level = shownBridgeLevel(stored, null, language);
    for (const [kind, screens] of Object.entries(SCREENS)) {
      for (const screen of screens) {
        for (const p of screen.printed) {
          const s = shown(p, null, level, language);
          assert.ok(s, `${kind} ${screen.name}: ${p.where} is gone on a German page`);
          assert.equal(s.gloss, undefined, `${kind} ${screen.name}: ${p.where} has a gloss on a German page`);
          assert.equal(s.bridge, p.text);
        }
      }
    }
    assert.ok(bridgeOnScreen(level, language), "a German reader keeps the false-friend aid");
  }
});

test("/en with the bridge turned on: German comes back, beside English, as the reader asked", async () => {
  const glossary = glossaryOf((await loadGlosses(ACTIVE_COURSE.id, "en"))!);
  const level = shownBridgeLevel("some", true, "en");
  assert.equal(level, "some");
  assert.deepEqual(shownLine(meaningOf("Das Tram fährt heute nicht.", glossary), level, "en"), {
    bridge: "Das Tram fährt heute nicht.",
    gloss: "The tram isn’t running today.",
  });
  assert.ok(bridgeOnScreen(level, "en"));
});

test("while the glosses load, a line shows nothing rather than flashing German", () => {
  assert.equal(shownLine(meaningOf("Das Tram fährt heute nicht.", null), "none", "en"), null);
  // A meaning that must be there keeps the old fallback: a word is never shown without one.
  assert.deepEqual(shownMeaning(meaningOf("Strassenbahn", null), "none"), { bridge: "Strassenbahn" });
});
