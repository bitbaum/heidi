import type { VarietyPack, VarietyRule } from "./pack.ts";
import { tokensOf } from "../text/words.ts";

type Agreement = NonNullable<NonNullable<VarietyPack["conjugationLeaks"]>["agreement"]>;

/**
 * Standard German verb forms after «ich» and «du», derived from the pack's
 * own verb tables.
 *
 * WHY. Seen live on 2026-11-29: a reply the chat suggested put the Standard
 * German first person of a verb after «ich», and the check said «no foreign
 * dialect forms found». The pack already knew the answer: its table for that
 * verb gives the variety's first person beside the Standard German one. The word
 * lists (`leaks`) only hold words that never occur in the variety, and
 * «nehme» was not one of them, so nothing connected the table to the check.
 *
 * WHAT IT FLAGS. For every verb the pack conjugates, the bridge form of a
 * person the pack names (`VarietyPack.conjugationLeaks`), when that
 * form differs from the variety's and is not itself a form anywhere in the
 * pack, and only right after the pronoun, never the verb alone,
 * which may be part of another word or sentence. A pack with no tables
 * gets no rules, so this holds no fact about any variety.
 */
const cache = new WeakMap<VarietyPack, VarietyRule[]>();

export function conjugationLeaks(pack: VarietyPack): VarietyRule[] {
  const known = cache.get(pack);
  if (known) return known;
  if (!pack.conjugationLeaks) return [];
  const { persons, origin, agreement } = pack.conjugationLeaks;
  const entries = (pack.vocabulary ?? []).filter((entry) => entry.forms?.length);
  // Every form the pack prints as the variety's: a bridge form that is also one of these is not a leak.
  const own = new Set<string>();
  for (const entry of pack.vocabulary ?? []) {
    for (const word of tokensOf(entry.target.toLocaleLowerCase())) own.add(word);
    for (const form of entry.forms ?? []) for (const word of tokensOf(form.target.toLocaleLowerCase())) own.add(word);
  }
  const rules = new Map<string, VarietyRule>();
  for (const entry of entries) {
    for (const person of persons) {
      const form = entry.forms!.find((f) => f.label === person);
      if (!form) continue;
      const bridge = form.bridge.trim().toLocaleLowerCase();
      const target = form.target.trim();
      // One plain word on the bridge side: «rufe an» or «habe gemacht» say nothing a word rule can hold.
      if (!/^\p{L}+$/u.test(bridge) || bridge === target.toLocaleLowerCase() || own.has(bridge)) continue;
      const key = `${person} ${bridge}`;
      if (rules.has(key)) continue;
      rules.set(key, {
        // The verb alone is the finding, found only after the pronoun: a
        // one-word form and a one-word suggestion are what the repair
        // (`repair.ts`) can swap in place, keeping the case.
        match: new RegExp(`(?<=(?<!\\p{L})${person}\\s+)${bridge}(?!\\p{L})`, "giu"),
        display: key,
        severity: "foreign",
        origin,
        reason: `${origin}. ${pack.name} says «${person} ${target}».`,
        // A form of more than one word («lüte aa») is reported, not swapped.
        suggest: target,
      });
    }
  }
  if (agreement) for (const rule of personAgreement(pack, agreement)) if (rule.display && !rules.has(rule.display)) rules.set(rule.display, rule);
  const out = [...rules.values()];
  cache.set(pack, out);
  return out;
}

/**
 * The variety's own form of ANOTHER person right after the pronoun.
 *
 * WHY. Seen live on 2026-11-30: asked to decline an invitation, the chat wrote
 * «Ich chunnsch leider nöd», the second person after «ich», and the check said
 * «no foreign dialect forms found». Nothing in it was Standard German or
 * another dialect, so neither the word lists nor the bridge forms above could
 * see it; the pack's own table could (ich chume, du chunnsch).
 *
 * WHAT IT FLAGS, AND WHY SO LITTLE. Only the pairs the pack names
 * (`conjugationLeaks.agreement.pairs`: after this pronoun, that person's
 * forms), only one-word forms, and only a pronoun used as one: lower case, or
 * capitalised where a sentence starts. A wider rule was tried and was wrong on
 * Heidi's own texts: an «er» form is often also a participle («wo du verpasst
 * häsch»), a first-person form can be a preposition («was du bi de Heidi
 * lernsch»), and «Bim Du staht de blossi Stamm» is about the word «Du». A
 * form that is also the pronoun's own form of some verb, or a headword, is
 * never flagged.
 */
const cap = (word: string) => word.charAt(0).toLocaleUpperCase() + word.slice(1);

function personAgreement(pack: VarietyPack, agreement: Agreement): VarietyRule[] {
  const entries = (pack.vocabulary ?? []).filter((entry) => entry.forms?.length);
  const headwords = new Set<string>();
  for (const entry of pack.vocabulary ?? []) for (const word of tokensOf(entry.target.toLocaleLowerCase())) headwords.add(word);
  const out = new Map<string, VarietyRule>();
  for (const [person, other] of agreement.pairs) {
    // Every form the pack gives this person, of any verb: such a word after the pronoun is never wrong here.
    const ownForms = new Set<string>();
    for (const entry of entries) {
      const form = entry.forms!.find((f) => f.label === person);
      if (form) for (const word of tokensOf(form.target.toLocaleLowerCase())) ownForms.add(word);
    }
    for (const entry of entries) {
      const mine = entry.forms!.find((f) => f.label === person)?.target.trim();
      const wrong = entry.forms!.find((f) => f.label === other)?.target.trim().toLocaleLowerCase();
      if (!mine || !wrong || !/^\p{L}+$/u.test(mine) || !/^\p{L}+$/u.test(wrong)) continue;
      if (wrong === mine.toLocaleLowerCase() || ownForms.has(wrong) || headwords.has(wrong)) continue;
      const key = `${person} ${wrong}`;
      if (out.has(key)) continue;
      out.set(key, {
        match: new RegExp(`(?<=(?:(?:^|[.!?:;«»"„“(]\\s*)${cap(person)}|(?<!\\p{L})${person})\\s+)(?:${wrong}|${cap(wrong)})(?!\\p{L})`, "gu"),
        display: key,
        severity: "foreign",
        origin: agreement.origin,
        reason: `${agreement.origin}. ${pack.name} says «${person} ${mine}».`,
        suggest: mine,
      });
    }
  }
  return [...out.values()];
}
