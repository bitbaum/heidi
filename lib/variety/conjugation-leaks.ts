import type { VarietyPack, VarietyRule } from "./pack.ts";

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
  const { persons, origin } = pack.conjugationLeaks;
  const entries = (pack.vocabulary ?? []).filter((entry) => entry.forms?.length);
  // Every form the pack prints as the variety's: a bridge form that is also one of these is not a leak.
  const own = new Set<string>();
  for (const entry of pack.vocabulary ?? []) {
    for (const word of entry.target.toLocaleLowerCase().split(/\s+/)) own.add(word);
    for (const form of entry.forms ?? []) for (const word of form.target.toLocaleLowerCase().split(/\s+/)) own.add(word);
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
  const out = [...rules.values()];
  cache.set(pack, out);
  return out;
}
