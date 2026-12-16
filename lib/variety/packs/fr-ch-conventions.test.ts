import { test } from "node:test";
import assert from "node:assert/strict";
import { check } from "../check.ts";
import { SWISS_FRENCH } from "./fr-ch.ts";
import { FR_CH_CONVENTIONS, FR_CH_SOURCES, FR_CH_WORDS } from "./fr-ch-conventions.ts";
import { FR_CH_SITUATIONS } from "../../situations/packs/fr-ch.ts";

const findings = (text: string) => check(text, SWISS_FRENCH, "dispreferred").findings;
const flagged = (text: string) => !check(text, SWISS_FRENCH, "dispreferred").ok;

test("France's seventies and nineties are tips with Romandie's form, every compound included", () => {
  for (const form of ["soixante-dix", "soixante-et-onze", "soixante-douze", "soixante-dix-neuf"]) {
    const f = findings(`Il a ${form} ans.`);
    assert.equal(f[0]?.suggest, "septante", form);
    assert.equal(f[0]?.severity, "dispreferred", form);
  }
  for (const form of ["quatre-vingt-dix", "quatre-vingt-onze", "quatre-vingt-dix-sept"]) {
    assert.equal(findings(`Il a ${form} ans.`)[0]?.suggest, "nonante", form);
  }
  for (const ok of ["Il a septante ans.", "Il a septante-deux ans.", "Le bus nonante-deux.", "soixante ans", "soixante-cinq", "quatre-vingt-cinq"]) {
    assert.equal(flagged(ok), false, ok);
  }
});

test("quatre-vingts is information, never a tip: huitante is three cantons' word", () => {
  const all = check("Il a quatre-vingts ans.", SWISS_FRENCH).findings;
  assert.equal(all.length, 1);
  assert.equal(all[0]!.severity, "variant");
  assert.equal(flagged("Il a quatre-vingts ans."), false);
});

test("the morning meal and the floor cloth are tips; the hairdryer and the phone are not", () => {
  assert.equal(findings("Le petit déjeuner est prêt.")[0]?.suggest, "déjeuner");
  assert.equal(findings("Prends la serpillière.")[0]?.suggest, "panosse");
  for (const ok of ["Le sèche-cheveux est cassé.", "Mon téléphone portable sonne.", "Je déjeune à sept heures."]) assert.equal(flagged(ok), false, ok);
});

test("an apostrophe in a big number is a tip for official texts; a space and a four-digit number pass", () => {
  assert.equal(findings("Le loyer annuel est de 24'000 francs.")[0]?.suggest, "55 000");
  for (const ok of ["Le loyer annuel est de 24 000 francs.", "En 2026.", "1700 personnes", "C'est l'heure."]) assert.equal(flagged(ok), false, ok);
});

test("every convention's right forms pass; every source is listed with its section and its words", () => {
  for (const c of FR_CH_CONVENTIONS) {
    for (const right of c.right) assert.equal(flagged(right), false, `${c.id}: «${right}»`);
    assert.ok(FR_CH_SOURCES[c.source], c.id);
    assert.ok(c.at && c.quote.length > 20, c.id);
  }
  for (const w of FR_CH_WORDS) {
    assert.ok(FR_CH_SOURCES[w.source], w.swiss);
    assert.equal(flagged(`C'est ${w.swiss}.`), false, `${w.swiss} was flagged`);
  }
});

test("every line the course teaches passes Romandie's tips", () => {
  const bad: string[] = [];
  for (const pack of FR_CH_SITUATIONS)
    for (const s of pack.situations)
      for (const [i, p] of s.phrases.entries()) if (flagged(p.target)) bad.push(`${s.id}:${i} «${p.target}»`);
  assert.deepEqual(bad, []);
});
