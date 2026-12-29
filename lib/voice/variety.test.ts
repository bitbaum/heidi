import { test } from "node:test";
import assert from "node:assert/strict";
import { borrowedVoice, claimFor, NO_VOICE, pickVoice, SPEECH_LANG, weakestClaim, type VoiceLike } from "./variety.ts";
import { ZURICH_GERMAN } from "../variety/packs/gsw-zh.ts";
import { UKRAINIAN } from "../variety/packs/uk.ts";
import { getDictionary, LOCALES } from "../i18n/index.ts";
import { VARIETY } from "../variety/active.ts";

const voice = (name: string, lang: string, localService = false): VoiceLike => ({ name, lang, localService });
const ZURICH = ZURICH_GERMAN.speech.voices;

test("a de-CH voice is Swiss Standard German, never dialect", () => {
  // The claim the whole module exists to refuse to make.
  assert.equal(claimFor(voice("Petra", "de-CH"), ZURICH), "swissStandard");
  assert.equal(claimFor(voice("Sandra", "de-DE"), ZURICH), "german");
  assert.equal(claimFor(voice("Daniel", "en-GB"), ZURICH), NO_VOICE);
});

test("no voice, of any description, is reported as dialect", () => {
  const everything = [
    voice("Züri", "gsw"),
    voice("Schweizerdeutsch", "gsw-CH"),
    voice("Petra (Swiss German)", "de-CH"),
    voice("Zurich", "de-CH-x-zurich"),
  ];
  for (const v of everything) {
    assert.equal(claimFor(v, ZURICH), "swissStandard", `${v.name} was not reported as the standard language`);
  }
  assert.ok(!ZURICH.some((r) => /dialect|target/i.test(r.claim)), "the pack claims a dialect voice exists");
});

test("platforms spell the same tag three ways and mean the same thing", () => {
  for (const lang of ["de-CH", "de_CH", "DE-ch"]) {
    assert.equal(claimFor(voice("x", lang), ZURICH), "swissStandard", lang);
  }
});

test("Swiss beats German, and on-device beats a server voice", () => {
  const voices = [voice("Remote DE", "de-DE"), voice("Remote CH", "de-CH"), voice("Local CH", "de-CH", true)];
  assert.equal(pickVoice(voices, ZURICH)?.name, "Local CH");
  assert.equal(pickVoice([voice("Remote DE", "de-DE"), voice("Anna", "de-AT")], ZURICH)?.name, "Anna");
});

test("a device with no German voice gets nothing, not an English one", () => {
  // Zurich German read by an English voice teaches the wrong sounds.
  assert.equal(pickVoice([voice("Daniel", "en-GB"), voice("Amélie", "fr-FR")], ZURICH), null);
  assert.equal(pickVoice([], ZURICH), null);
});

test("the pick is stable when nothing distinguishes two voices", () => {
  const a = [voice("Zoe", "de-CH"), voice("Ada", "de-CH")];
  assert.equal(pickVoice(a, ZURICH)?.name, "Ada");
  assert.equal(pickVoice([...a].reverse(), ZURICH)?.name, "Ada");
});

test("the claim matches what will actually be heard", () => {
  assert.equal(claimFor(null, ZURICH), NO_VOICE);
  assert.equal(weakestClaim(ZURICH), "german", "server audio is claimed as the least specific voice");
});

test("another pack ranks its own voices: the engine names no language", () => {
  const uk = UKRAINIAN.speech.voices;
  const voices = [voice("Petra", "de-CH"), voice("Lesya", "uk-UA"), voice("Milena", "ru-RU")];
  assert.equal(pickVoice(voices, uk)?.name, "Lesya");
  assert.equal(claimFor(voice("Lesya", "uk-UA"), uk), "target");
  assert.equal(pickVoice([voice("Petra", "de-CH")], uk), null);
});

test("every claim the taught pack can make has its sentence in every language", () => {
  for (const locale of LOCALES) {
    const claims: Record<string, string> = getDictionary(locale).voice.claim;
    for (const claim of [...VARIETY.speech.voices.map((r) => r.claim), NO_VOICE]) {
      assert.ok(claims[claim]?.trim(), `${locale} has no sentence for the voice claim "${claim}"`);
    }
  }
});

test("only a voice borrowed from another language earns the dialect caveat", () => {
  assert.equal(borrowedVoice(claimFor(voice("Daniel", "de-CH"), ZURICH)), true);
  assert.equal(borrowedVoice(weakestClaim(ZURICH)), true);
  // A voice of the course's own language (French reading Swiss French) and no voice at all: nothing to warn about.
  assert.equal(borrowedVoice("target"), false);
  assert.equal(borrowedVoice(NO_VOICE), false);
});

test("speech is requested as de-CH, because no synthesiser implements gsw", () => {
  assert.equal(SPEECH_LANG, "de-CH");
});
