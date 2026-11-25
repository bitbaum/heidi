/**
 * Does a gloss pair a verb form with its equivalent in ANOTHER person?
 *
 * Observed in the chat: a vocabulary card that read «isch gsi = ich bin
 * gewesen». `isch` is third person; the first person is `bi gsi`. Both halves
 * are real words and the gate passes them, so the card taught a wrong
 * equivalence to somebody who cannot detect it — the failure the whole
 * `lib/variety` discipline exists to prevent, one level up from spelling.
 *
 * The pack already knows the answer. Its verb entries carry their paradigms
 * (`{ label: "ich", target: "bi", bridge: "bin" }`), so both sides of a gloss
 * can be read for the persons their verb forms can be, and a pair whose two
 * sides share no person at all is refused.
 *
 * DELIBERATELY NARROW. It speaks only when BOTH sides contain a verb form the
 * pack lists, and it reads every such form on each side as a possibility, not
 * a parse:
 *
 *   - a form that is also the dictionary entry («ha» = «haben») may be the
 *     infinitive, so it never disagrees with another infinitive;
 *   - a target PLURAL never disagrees: a variety may use one plural form where
 *     its bridge has three, the paradigms list only the first of them, and the
 *     bridge's second plural can look like its third singular («Chömed er?» is
 *     «Kommt ihr?», and `kommt` is listed under `er`);
 *   - a target word the pack ALSO knows as something that is not a verb
 *     («bi» is `bin` and `bei`) is no evidence at all, and silences the check.
 *
 *   - only a WORD OR A SHORT PHRASE is judged. A whole sentence may change its
 *     subject in translation and be right: «Hät s da Nüss drin?» is «Sind da
 *     Nüsse drin?», third singular against plural, and both are what is said.
 *
 * So a miss is possible and a false refusal is rare. That is the right way
 * round: a refused gloss costs one card; a wrong one is believed.
 *
 * Pure: no I/O, no model, same input -> same output. Nothing here names a
 * language — the forms, the labels and the ambiguities all come from the pack.
 */

import type { FormLabel, GrammaticalPerson, VarietyPack } from "./pack.ts";

type Person = GrammaticalPerson | "infinitive";

/**
 * The person a form label stands for. Which pronoun is which person is the
 * pack's to say (`personOf`); the one thing known here is the contract's own
 * `past` category, the third-person perfect with its auxiliary, where the
 * auxiliary is the finite word: «isch gsi», «hät gmacht».
 */
function personOf(pack: VarietyPack, label: FormLabel): Person | undefined {
  return label === "past" ? "third" : pack.personOf?.[label];
}

type Index = {
  target: Map<string, Set<Person>>;
  bridge: Map<string, Set<Person>>;
  /** Target words that are also something other than a verb form. */
  ambiguous: Set<string>;
};

const words = (text: string): string[] => text.toLowerCase().match(/\p{L}+/gu) ?? [];

function add(map: Map<string, Set<Person>>, word: string | undefined, person: Person) {
  if (!word) return;
  const set = map.get(word) ?? new Set<Person>();
  set.add(person);
  map.set(word, set);
}

/** Longer than this is a sentence, and a sentence is not judged. */
const MAX_WORDS = 4;

const cache = new WeakMap<VarietyPack, Index>();

function indexOf(pack: VarietyPack): Index {
  const cached = cache.get(pack);
  if (cached) return cached;

  const index: Index = { target: new Map(), bridge: new Map(), ambiguous: new Set() };
  const vocabulary = pack.vocabulary ?? [];

  for (const entry of vocabulary) {
    if (entry.group !== "verbs" || !entry.forms) continue;
    // The entry itself is the infinitive, on both sides — every word of it,
    // because a reflexive is cited as two («sich beschweren») and it is the
    // second that turns up in a sentence.
    for (const word of words(entry.target)) add(index.target, word, "infinitive");
    for (const word of words(entry.bridge)) add(index.bridge, word, "infinitive");
    for (const form of entry.forms) {
      const person = personOf(pack, form.label);
      if (!person) continue;
      // The first word is the finite one: «isch gsi», «kaufe ein».
      add(index.target, words(form.target)[0], person);
      add(index.bridge, words(form.bridge)[0], person);
    }
  }

  // A target verb form the pack also lists as another kind of word…
  for (const entry of vocabulary) {
    if (entry.group === "verbs") continue;
    for (const word of words(entry.target)) if (index.target.has(word)) index.ambiguous.add(word);
  }
  // …or as the local form of a bridge word that is not a verb form.
  for (const rule of pack.leaks ?? []) {
    if (typeof rule.match !== "string" || !rule.suggest) continue;
    const local = words(rule.suggest);
    if (local.length !== 1 || !index.target.has(local[0]!)) continue;
    if (!index.bridge.has(rule.match.toLowerCase())) index.ambiguous.add(local[0]!);
  }

  cache.set(pack, index);
  return index;
}

/** Every person the listed verb forms in `text` could be. Null: one of them is ambiguous. */
function persons(text: string, forms: Map<string, Set<Person>>, ambiguous?: Set<string>): Set<Person> | null {
  const found = new Set<Person>();
  for (const word of words(text)) {
    const of = forms.get(word);
    if (!of) continue;
    if (ambiguous?.has(word)) return null;
    for (const person of of) found.add(person);
  }
  return found;
}

/**
 * True when `form` (target variety) and `standard` (bridge) each contain a
 * verb form from the pack's paradigms and no person fits both.
 */
export function personsDisagree(form: string, standard: string, pack: VarietyPack): boolean {
  if (words(form).length > MAX_WORDS || words(standard).length > MAX_WORDS) return false;
  const index = indexOf(pack);
  const target = persons(form, index.target, index.ambiguous);
  if (!target || target.size === 0 || target.has("plural")) return false;
  const bridge = persons(standard, index.bridge);
  if (!bridge || bridge.size === 0) return false;
  for (const person of target) if (bridge.has(person)) return false;
  return true;
}
