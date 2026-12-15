import type { Concept } from "../lexicon/forms.ts";
import { spoken } from "./grid.ts";
import type { Foreign } from "./purity.ts";

/**
 * The purity guard for an area the Swiss atlas does not cover, where the
 * sources give PLACES instead of counts (Liechtenstein: Mauren, Schaan,
 * Triesenberg in the Wikipedia table and its recordings).
 *
 * Same rule as `purity.ts`, one level down: a course taught at one reference
 * place must not put another place's form into a learner's mouth. A form is
 * FOREIGN to it when a source gives it for another place of the area, for a
 * meaning whose reference place is recorded with a different form, and the
 * reference place never says it. A meaning the reference place is silent on
 * says nothing either way: «nicht belegt» is not «not said there».
 *
 * The result has the shape `purity.scan` reads, so the same scan runs over a
 * pack's target sentences. `map` names the concept and `area` the place, so a
 * hit says where the form comes from.
 */
export function foreignPlaceForms(concepts: readonly Concept[], area: string, reference: string): Map<string, Foreign[]> {
  const out = new Map<string, Foreign[]>();
  const homeSays = new Set<string>();
  for (const concept of concepts) {
    for (const form of concept.forms) if (form.area === area && form.place === reference) homeSays.add(spoken(form.text));
  }
  for (const concept of concepts) {
    const here = concept.forms.filter((f) => f.area === area);
    if (!here.some((f) => f.place === reference)) continue;
    for (const form of here) {
      if (form.place === reference || !form.place) continue;
      const k = spoken(form.text);
      if (k.length < 2 || homeSays.has(k)) continue;
      const list = out.get(k) ?? [];
      if (!list.some((f) => f.map === concept.id && f.area === form.place)) list.push({ area: form.place, map: concept.id, title: concept.meaning });
      out.set(k, list);
    }
  }
  return out;
}
