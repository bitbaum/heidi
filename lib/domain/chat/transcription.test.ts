import { test } from "node:test";
import assert from "node:assert/strict";
import { confidenceOf, dictationLanguage, looksLikeSilence, machineUnsure } from "./transcription.ts";

// Both of these came out of this project's own endpoint, not a list found
// online: a pure tone transcribed as "Amen.", and silence from a synthetic
// microphone as "Untertitelung des ZDF, 2020".
test("the model's silence artefacts are not treated as speech", () => {
  for (const artefact of [
    "Untertitelung des ZDF, 2020",
    " Untertitel im Auftrag des ZDF ",
    "Vielen Dank.",
    "Thank you.",
    "Thanks for watching!",
    " Amen.",
    "Musik",
    "Applaus",
    "",
    "   ",
    "...",
  ]) {
    assert.equal(looksLikeSilence(artefact), true, JSON.stringify(artefact));
  }
});

test("anything a person would actually dictate passes through", () => {
  for (const said of [
    "Chunnsch au no verbi hüt Abig?",
    "Vielen Dank für Ihre Hilfe, können Sie mir das übersetzen?",
    "Thank you for the quick reply, I will come by tomorrow.",
    "Sag ihnen, dass ich zehn Minuten später komme.",
    "Musik hören ist mein Hobby",
    "you know what I mean",
  ]) {
    assert.equal(looksLikeSilence(said), false, said);
  }
});

// A substring rule would have eaten the two sentences above that BEGIN with an
// artefact. Only a whole transcript that is nothing but the artefact counts.
test("an artefact at the start of a real sentence is still a real sentence", () => {
  assert.equal(looksLikeSilence("Vielen Dank, und wie geht es weiter?"), false);
  assert.equal(looksLikeSilence("Thank you, could you repeat that?"), false);
});

test("the recogniser's confidence: segments weighted by their length, the most doubtful stretch's no-speech estimate", () => {
  const raw = {
    segments: [
      { start: 0, end: 3, avg_logprob: -0.1, no_speech_prob: 0.01 },
      { start: 3, end: 4, avg_logprob: -0.9, no_speech_prob: 0.4 },
    ],
  };
  const c = confidenceOf(raw)!;
  assert.ok(Math.abs(c.logprob - -0.3) < 1e-9, String(c.logprob));
  assert.equal(c.noSpeech, 0.4);
  // Asked for text alone, or by a vendor that sends none: nothing is known, and nothing is claimed.
  assert.equal(confidenceOf({ text: "x" }), null);
  assert.equal(confidenceOf({ segments: null }), null);
  assert.equal(confidenceOf(null), null);
  assert.equal(machineUnsure(null), false, "no confidence reported is not doubt");
});

test("a take names its language as a bare subtag, or the reader's locale is used", () => {
  assert.equal(dictationLanguage("fr"), "fr");
  assert.equal(dictationLanguage(" DE "), "de");
  for (const bad of ["fr-CH", "", "french", 3, null, undefined, "de;rm -rf"]) assert.equal(dictationLanguage(bad), undefined, String(bad));
});

// Values the recognisers actually reported on 2026-12-17 (see the thresholds' note).
test("unsure: wrong-language and soundless answers are, read speech is not", () => {
  const unsure = (logprob: number, noSpeech: number) => machineUnsure({ logprob, noSpeech });
  // French sent with a German hint, and noise the denylist does not know.
  for (const [lp, ns] of [[-0.863, 0.005], [-0.726, 0.009], [-0.539, 0], [-0.65, 0], [-0.343, 0.701], [-0.381, 0.944]]) assert.equal(unsure(lp!, ns!), true, `${lp}/${ns}`);
  // Read speech: the lowest log-probability seen, and real sentences with a pause the larger model called likely silence.
  for (const [lp, ns] of [[-0.355, 0], [-0.279, 0.002], [-0.025, 0.76], [-0.175, 0.635], [-0.168, 0.606]]) assert.equal(unsure(lp!, ns!), false, `${lp}/${ns}`);
});
