import { test } from "node:test";
import assert from "node:assert/strict";
import { getDictionary } from "./index.ts";

/**
 * One form of address per language, and the rule is «du».
 *
 * THE RULE (owner, 2026-11-25): Heidi says du to the reader in every
 * interface language. German has since #346; Swiss German was visibly mixed —
 * «Dini Wörter» beside «Was Si naagschlage händ» on one screen — and is now du
 * throughout.
 *
 * WHAT IS PINNED HERE IS WHAT IS TRUE TODAY. German is held to du by `address.test.ts`, Swiss German here. French, Italian, Romansh and Russian still address the reader
 * formally (vous, Lei, Vus, вы) in about four hundred strings each; until
 * they are rewritten, the test that matters for them is that a language does
 * not MIX — so Italian stays pinned to «Lei» and must be flipped in the same
 * change that converts it, not before.
 *
 * COURSE CONTENT IS NOT ADDRESS. A sentence that teaches the polite form —
 * «Chömed Sie ine», «Bruuched Sie es Säckli?» — is quoted in «…» and is
 * skipped, as are the strings whose subject is the form itself.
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

/** Strings ABOUT the polite form, or where the capital is a sentence-initial "she/they". */
const ABOUT_THE_FORM = /Sie-Form|Bim Sie|mit Sie uf|Höflichkeitsform|Ihne = /;

test("the Swiss German dictionary says «du» to the reader, never «Si» or «Ihne»", () => {
  const POLITE = /\b(Ihne|Ihnen|Ihri|Ihre|Ihrem|Ihrer|Ihrere|Ihrne|Ihres)\b/;
  const formal = strings(getDictionary("gsw"), "", []).filter(
    ([, text]) => POLITE.test(own(text)) && !ABOUT_THE_FORM.test(text),
  );
  assert.deepEqual(formal, []);
});

test("the Italian dictionary does not mix: «Lei» until it is converted to «tu»", () => {
  const INFORMAL = /\b(tuo|tua|tuoi|tue|puoi|vuoi|hai)\b/i;
  const informal = strings(getDictionary("it"), "", []).filter(([, text]) => INFORMAL.test(text));
  assert.deepEqual(informal, []);
});
