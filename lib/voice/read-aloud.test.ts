import { test } from "node:test";
import assert from "node:assert/strict";
import { courseVoice, readAloud, sayable, type CourseVoice } from "./read-aloud.ts";
import { SHIPPED_PACKS } from "../variety/active.ts";
import { situationsFor } from "../situations/active.ts";
import { ZURICH_GERMAN } from "../variety/packs/gsw-zh.ts";
import { SWISS_STANDARD_GERMAN } from "../variety/packs/de-ch.ts";
import { SWISS_FRENCH } from "../variety/packs/fr-ch.ts";
import { SWISS_ITALIAN } from "../variety/packs/it-ch.ts";
import { ROMANSH } from "../variety/packs/rm.ts";
import { LIECHTENSTEIN_GERMAN } from "../variety/packs/gsw-li.ts";
import { UKRAINIAN } from "../variety/packs/uk.ts";
import type { VarietyPack } from "../variety/pack.ts";

const linesOf = (pack: VarietyPack) => situationsFor(pack).flatMap((p) => p.situations.flatMap((s) => s.phrases));

test("each course's voice reads what its pack allows", () => {
  assert.equal(courseVoice(ZURICH_GERMAN).reads, "meaning", "Zurich German: its Standard German meaning, never the dialect line");
  assert.equal(courseVoice(SWISS_STANDARD_GERMAN).reads, "target");
  assert.equal(courseVoice(SWISS_FRENCH).reads, "target");
  assert.equal(courseVoice(SWISS_ITALIAN).reads, "target");
  // A Romansh voice is listed, but the pack says nothing may be synthesised: silence.
  assert.equal(courseVoice(ROMANSH).reads, "none");
  assert.equal(courseVoice(UKRAINIAN).reads, "target");
  // No voice listed at all.
  assert.equal(courseVoice(LIECHTENSTEIN_GERMAN).reads, "none");
});

test("a line is read where the voice speaks the course, its meaning only from a standard of the language", () => {
  const target: CourseVoice = { reads: "target", readAs: [] };
  const meaning: CourseVoice = { reads: "meaning", readAs: [] };
  const none: CourseVoice = { reads: "none", readAs: [] };
  const line = { target: "Bonjour, je voudrais une baguette.", bridge: "Hello, I'd like a baguette." };
  assert.deepEqual(readAloud(line, target), { text: line.target, reads: "target" });
  assert.deepEqual(readAloud(line, meaning), { text: line.bridge, reads: "meaning" });
  assert.equal(readAloud(line, none), null);
  // A question that does not send the meaning has nothing to read in the meaning.
  assert.equal(readAloud({ target: line.target }, meaning), null);
  assert.equal(readAloud({ target: " ", bridge: "x" }, target), null);
});

test("a gloss bridge is never what a voice reads", () => {
  for (const pack of [...SHIPPED_PACKS, UKRAINIAN, LIECHTENSTEIN_GERMAN]) {
    const voice = courseVoice(pack);
    const meanings = pack.bridges.find((b) => b.relation === "sibling") ?? pack.bridges[0];
    for (const phrase of linesOf(pack)) {
      const reading = readAloud(phrase, voice);
      if (reading?.reads === "meaning") assert.notEqual(meanings?.relation, "gloss", `${pack.tag} read the gloss of «${phrase.target}»`);
      if (reading?.reads === "target") assert.equal(reading.text, sayable(phrase.target, voice.readAs));
    }
  }
});

test("Zurich German reads exactly the meaning it read before, and Romansh reads nothing", () => {
  const zurich = courseVoice(ZURICH_GERMAN);
  for (const phrase of linesOf(ZURICH_GERMAN)) assert.deepEqual(readAloud(phrase, zurich), { text: phrase.bridge, reads: "meaning" });
  const romansh = courseVoice(ROMANSH);
  for (const phrase of linesOf(ROMANSH)) assert.equal(readAloud(phrase, romansh), null);
});

test("Swiss prices, times and phone numbers are handed to the voice as they are said", () => {
  const { readAs } = courseVoice(SWISS_STANDARD_GERMAN);
  const said = (text: string) => sayable(text, readAs);
  assert.equal(said("Ein Kilo kostet Fr. 3.20."), "Ein Kilo kostet 3 Franken 20.");
  assert.equal(said("Das Konto mit Karte kostet Fr. 4.– im Monat."), "Das Konto mit Karte kostet 4 Franken im Monat.");
  assert.equal(said("Ihre Franchise bleibt bei Fr. 300.–."), "Ihre Franchise bleibt bei 300 Franken.");
  assert.equal(said("Die Miete beträgt Fr. 1850.– plus Fr. 180.– Nebenkosten."), "Die Miete beträgt 1850 Franken plus 180 Franken Nebenkosten.");
  assert.equal(said("Das kostet CHF 5.00 und Fr. 2.05."), "Das kostet 5 Franken und 2 Franken 5.");
  assert.equal(said("Der nächste Zug fährt um 10.02 Uhr auf Gleis 7."), "Der nächste Zug fährt um 10 Uhr 2 auf Gleis 7.");
  assert.equal(said("Wir beginnen um 7.30 Uhr. Die Pause ist um 9.30 Uhr."), "Wir beginnen um 7 Uhr 30. Die Pause ist um 9 Uhr 30.");
  assert.equal(said("Um 14.00 Uhr, ab 22 Uhr Ruhe."), "Um 14 Uhr, ab 22 Uhr Ruhe.");
  assert.equal(said("Sie erreichen mich unter der Nummer 079 123 45 67."), "Sie erreichen mich unter der Nummer 079, 123, 45, 67.");
  // A day of the month is said as the ordinal, as eSpeak NG reads «1. Januar» as «eins. Januar».
  assert.equal(said("Ab dem 1. Januar 2027."), "Ab dem ersten Januar 2027.");
  assert.equal(said("Ich möchte gern vom 13. bis 24. Juli Ferien nehmen."), "Ich möchte gern vom dreizehnten bis vierundzwanzigsten Juli Ferien nehmen.");
  assert.equal(said("Der Lohn kommt immer am 25. des Monats."), "Der Lohn kommt immer am fünfundzwanzigsten des Monats.");
  assert.equal(said("Seit dem 31. März."), "Seit dem einunddreissigsten März.");
  // What is left alone: a decimal, a grouped number, «Fr.» for «Frau», a number ending a sentence, a 32nd.
  for (const plain of ["Heute Morgen waren es 38,5 Grad.", "Es sind 22 333 Personen.", "Fr. Meier ist da.", "Es ist Gleis 7. Der Zug kommt.", "Am 32. Januar."]) assert.equal(said(plain), plain);
});

test("no Swiss Standard German line reaches the voice with a price or a time it would misread", () => {
  const voice = courseVoice(SWISS_STANDARD_GERMAN);
  const misread = /(?:Fr\.|CHF)\s?\d|\d\.\d{2} Uhr|\d\.–/u;
  const lines = linesOf(SWISS_STANDARD_GERMAN);
  assert.ok(lines.some((l) => misread.test(l.target)), "the course has no such line any more: this test proves nothing");
  for (const phrase of lines) assert.doesNotMatch(readAloud(phrase, voice)!.text, misread, phrase.target);
});
