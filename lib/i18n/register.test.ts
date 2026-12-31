import { test } from "node:test";
import assert from "node:assert/strict";
import { MOMENTS } from "../situations/moments/index.ts";
import { getDictionary } from "./index.ts";

/**
 * One form of address per language, and the rule is «du».
 *
 * THE RULE (owner, 2026-11-25): Heidi says du to the reader in every
 * interface language: du, tu, tu, ti, ты. German is held to it by
 * `address.test.ts`; Swiss German, French, Italian, Romansh and Russian here.
 * English has no distinction to keep.
 *
 * A FILE MUST NOT MIX. Italian addressed the reader as «Lei» in one string,
 * as «voi» in the next and as «tu» on the buttons, and nothing read all of
 * them. So each language has a pattern for the forms that used to be there,
 * and a single string that matches fails the file.
 *
 * NO GUESSED GENDER. Russian past tenses and short adjectives agree with the
 * reader's gender, so «ты сказал» is as wrong as «вы сказали» was distant;
 * those strings are written around it (present tense, impersonal, a noun),
 * and the test refuses a «(а)» patch.
 *
 * COURSE CONTENT IS NOT ADDRESS. A sentence that teaches the polite form —
 * «Chömed Sie ine», «Bruuched Sie es Säckli?» — is quoted in «…» and is
 * skipped, as are the few strings whose subject is the form itself or the
 * plural "you" of a verb table. Each of those is named below and was read.
 */

function strings(value: unknown, path: string, out: [string, string][]) {
  if (typeof value === "string") out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => strings(v, `${path}[${i}]`, out));
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) strings(v, path ? `${path}.${k}` : k, out);
  return out;
}

/** The text outside «…»: what Heidi says, not what she quotes. */
const own = (text: string) => text.replace(/«[^»]*»/g, "");

type Register = {
  /** A form that addresses the reader formally, or in the plural. */
  formal: RegExp;
  /** A form that addresses the reader informally: the file must have many. */
  informal: RegExp;
  /** A sentence in the old register, which the pattern has to catch. */
  sample: string;
  /** Paths where the form is the SUBJECT, or is the plural person of a table. */
  notTheReader: readonly string[];
};

/** «wir / ihr / sie» as a verb table, and the rule that names the three persons. */
const PLURAL_PERSONS = ["practice.persons.mir", "practice.persons.ihr", "practice.persons.sie", "grammar.topics.unified-plural.rule"];

const REGISTERS: Record<string, Register> = {
  gsw: {
    formal: /\b(Ihne|Ihnen|Ihri|Ihre|Ihrem|Ihrer|Ihrere|Ihrne|Ihres)\b/,
    // The edges are spelled out: «diräkt» is not «dir».
    informal: /(?<!\p{L})(du|dini?|dis|dir|dich)(?!\p{L})/iu,
    sample: "Was Si naagschlage händ, isch i Ihrere Lischte.",
    notTheReader: ["practice.lessons.person", "grammar.topics.imperative.rule", "grammar.topics.imperative.title"],
  },
  fr: {
    // «chez» and «rendez-vous» end like a verb and are not one.
    formal: /\b(?<!rendez-)(vous|votre|vos|vôtres?)\b|\b(?!chez\b|rendez\b)[a-zàâçéèêëîïôûù]{3,}ez\b/i,
    informal: /\b(tu|ton|ta|tes|toi)\b/i,
    sample: "Collez ce que vous avez reçu.",
    notTheReader: [...PLURAL_PERSONS, "research.facts[5].source[0]"],
  },
  it: {
    formal:
      /\b(Lei|Suo|Sua|Suoi|Sue|voi|vostr[oaie]|potete|volete|avete|siete|sapete|dovete|Acceda|Scelga|Scriva|Riprovi|Riprovate|Ascolti|Incolli|Incollate|Legga|Apra|Attenda|Chieda|Dica|Ditelo|Scrivete|Scriveteci)\b/,
    informal: /\b(tu|tuo|tua|tuoi|tue|puoi|vuoi|hai|ti)\b/i,
    sample: "Incolli quello che ha ricevuto, oppure scrivete quello che volete dire.",
    notTheReader: [...PLURAL_PERSONS, "grammar.topics.imperative.rule"],
  },
  rm: {
    // «As» is the polite object pronoun; capitalised, it is nothing else.
    formal: /\b(Vus|vus|Voss|Vossa|Vossas|voss|vossa|vossas|As)\b/,
    informal: /\b(ti|tes|tia|tias|tai|ta)\b/i,
    sample: "Encollai quai che Vus avais retschavì.",
    notTheReader: [...PLURAL_PERSONS, "grammar.topics.imperative.rule"],
  },
  ru: {
    // \b does not know Cyrillic, so the word edges are spelled out.
    formal:
      /(?<![а-яё])(вы|вас|вам|вами|ваш[а-яё]*)(?![а-яё])|(?<![а-яё])[а-яё]{3,}(йте|ьте)(сь)?(?![а-яё])|\((а|ла)\)/iu,
    informal: /(?<![а-яё])(ты|тебя|тебе|тобой|тво[йяёи][а-яё]*)(?![а-яё])/iu,
    sample: "Вставьте то, что вам написали.",
    notTheReader: PLURAL_PERSONS,
  },
};

/** What a shared situation is about: «Où avez-vous mal ?», «Sie will ihr Erspartes anlegen». Somebody in it is speaking or spoken of, never the reader (`situations/moments`). */
const MOMENT_IDS = new Set(MOMENTS.map((moment) => moment.id));
const inMoment = (path: string) => path.startsWith("situations.scenes.") && MOMENT_IDS.has(path.split(".")[2]!);

/** The employers' pages speak to somebody who decides for a team, formally, in every language (`address.test.ts` says why). */
const ORGANISATIONS = "organisations.";

for (const [locale, register] of Object.entries(REGISTERS)) {
  const all = strings(getDictionary(locale as Parameters<typeof getDictionary>[0]), "", []);
  const skip = new Set(register.notTheReader);

  test(`${locale}: no string addresses the reader formally, so the file cannot be mixed`, () => {
    const formal = all
      .filter(([path, text]) => !skip.has(path) && !path.startsWith(ORGANISATIONS) && !inMoment(path) && register.formal.test(own(text)))
      .map(([path, text]) => `${path}: ${text.slice(0, 90)}`);
    assert.deepEqual(formal, []);
  });

  test(`${locale}: the employers' pages address their reader formally, and only so`, () => {
    const block = all.filter(([path]) => path.startsWith(ORGANISATIONS));
    assert.ok(block.some(([, text]) => register.formal.test(own(text))));
    assert.deepEqual(block.filter(([, text]) => register.informal.test(own(text))).map(([path, text]) => `${path}: ${text.slice(0, 90)}`), []);
  });

  test(`${locale}: the reader is addressed informally, throughout`, () => {
    const informal = all.filter(([, text]) => register.informal.test(own(text))).length;
    assert.ok(informal >= 150, `${locale} addresses the reader informally in only ${informal} strings`);
  });

  test(`${locale}: the pattern still catches the register it replaced`, () => {
    assert.match(register.sample, register.formal);
  });

  test(`${locale}: every exception still exists, so the list cannot rot into a blanket`, () => {
    const paths = new Set(all.map(([path]) => path));
    for (const path of register.notTheReader) assert.ok(paths.has(path), `${path} is no longer in the dictionary`);
  });
}

/**
 * «ты сказал», «пока ты не вошёл», «где ты остановился»: a past tense right
 * after «ты» names the reader's gender. Found on a newcomer's practice page
 * and progress page (walked 2026-12-16); the pattern holds the plain form of
 * the mistake, the one that comes back with every new string.
 */
test("ru: no past tense right after «ты», which would guess the reader's gender", () => {
  const pastAfterTy = /(?<![а-яё])ты (не )?[а-яё]+(л|лся|ёл|ёлся)(?![а-яё])/iu;
  assert.match("Сохранённое остаётся здесь, пока ты не вошёл.", pastAfterTy);
  const found = strings(getDictionary("ru"), "", [])
    .filter(([, text]) => pastAfterTy.test(own(text)))
    .map(([path, text]) => `${path}: ${text.slice(0, 90)}`);
  assert.deepEqual(found, []);
});

