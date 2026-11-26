/**
 * The purity gate — for text WE publish in the taught variety.
 *
 * `check` is the gate a chat reply passes: the pack's rules and leaks, and
 * nothing else, because a reply is written once and read once. A line we
 * print in a scene is read by somebody who will say it to another person, and
 * three more things can be wrong with it that no rule list names:
 *
 *   standard   a bridge word where the pack itself gives the target form.
 *              Read out of the pack: its leaks, its correspondences and every
 *              one-word pair of its vocabulary. No second list beside it.
 *   dialect    a marked form of a neighbouring dialect — the pack's regional
 *              rules, each of which names where the form is described.
 *   spelling   the same word written another way than the pack writes it.
 *              With no standard orthography that is not an error in a
 *              learner's hand; in our own copy it breaks the one promise the
 *              orthography note makes («you meet the same word the same way
 *              twice»).
 *
 * The pack is held to the same promise (`ownClashes`): a word the pack itself
 * writes two ways has no house spelling to hold anything else to.
 *
 * WHAT IT CANNOT CATCH, so nobody reads a green run as a review: a word the
 * pack has never seen (it is neither attested nor refused), a compound whose
 * parts are spelled differently («Uus-» inside a longer noun), a wrong ending
 * or gender, word order, a bridge that does not say what the line says, and a
 * sentence that is pure and still not what anybody says. Those need a speaker
 * of the variety. `Provenance` says whether one has read the lines.
 *
 * Pure: no I/O, same input, same output. One entry point:
 * `purityProblems(text, pack)`.
 */

import { checkAgainst } from "./check.ts";
import type { VarietyPack } from "./pack.ts";

export type ProblemKind = "standard" | "dialect" | "spelling";

export type Problem = {
  kind: ProblemKind;
  /** The form as it stands in the text. */
  form: string;
  /** Character offset in the text. */
  index: number;
  /** Why, in English, for whoever maintains the lines. */
  reason: string;
  /** The variety the form belongs to, when the pack names one. */
  origin?: string;
  /** What the pack writes instead. */
  suggest?: string;
};

const WORD = /\p{L}+/gu;
const ONE_WORD = /^\p{L}+$/u;

type Lexicon = {
  /** Every word the pack itself writes in the target, lower-cased. */
  attested: ReadonlySet<string>;
  /** Folded spelling → the pack's own spellings of it. */
  byFold: ReadonlyMap<string, readonly string[]>;
  /** Bridge word → the target form the pack gives for it. */
  standard: ReadonlyMap<string, string>;
  /** Words that fold alike and are different words, each mapped to its group. */
  distinct: ReadonlyMap<string, ReadonlySet<string>>;
};

const LEXICONS = new WeakMap<VarietyPack, Lexicon>();

/**
 * One word, with everything that is only a way of WRITING it removed: case,
 * length marks and the pack's own respellings. An unstandardised spelling has
 * two ways to mark a long vowel — double it or put an h after it — and writers
 * double consonants as freely, so «gschlaafe» and «gschlafe», «staa» and
 * «stah», «laufed» and «lauffed» fold to one string. The h is dropped after a,
 * o, u, ä, ö and ü before the respellings run (one of which turns ä into e),
 * and never after e and i, where it tells words apart («ihm» and «im»).
 */
export function foldSpelling(word: string, pack: Pick<VarietyPack, "orthography">): string {
  let out = word.toLocaleLowerCase(pack.orthography.locale).replace(/([aouäöü])h/gu, "$1");
  for (const [from, to] of pack.orthography.respellings ?? []) out = out.replaceAll(from, to);
  return out.replace(/(\p{L})\1+/gu, "$1");
}

function wordsOf(text: string): string[] {
  return text.match(WORD) ?? [];
}

/** Every text the pack writes in its own variety, and nothing it writes in the bridge. */
export function ownTexts(pack: VarietyPack): string[] {
  const texts: string[] = [];
  const add = (text?: string) => {
    if (text) texts.push(text);
  };
  for (const entry of pack.vocabulary ?? []) {
    add(entry.target);
    add(entry.example?.target);
    for (const form of entry.forms ?? []) add(form.target);
  }
  for (const topic of pack.grammar ?? []) for (const example of topic.examples) add(example.target);
  for (const pair of pack.correspondences) add(pair.target);
  for (const rule of [...pack.rules, ...(pack.leaks ?? [])]) add(rule.suggest);
  add(pack.showcase?.line);
  return texts;
}

function lexiconOf(pack: VarietyPack): Lexicon {
  const known = LEXICONS.get(pack);
  if (known) return known;

  const lower = (word: string) => word.toLocaleLowerCase(pack.orthography.locale);
  const attested = new Set<string>();
  for (const text of ownTexts(pack)) for (const word of wordsOf(text)) attested.add(lower(word));

  const byFold = new Map<string, string[]>();
  for (const word of attested) {
    const fold = foldSpelling(word, pack);
    byFold.set(fold, [...(byFold.get(fold) ?? []), word]);
  }

  /**
   * The bridge words the pack gives a target form for. A pair counts only
   * when both halves are one word, the bridge word is not also something the
   * pack writes in the target, the pack does not list it as shared, and it is
   * not an article (whose target form depends on what it is doing). An entry
   * with a `register` is a casual or rude equivalent, not THE form, so «sehr»
   * is not refused because slang has another word for it.
   */
  const shared = new Set([...(pack.sharedWithBridge ?? []), ...Object.keys(pack.articles?.fromBridge ?? {})].map(lower));
  const standard = new Map<string, string>();
  const pair = (bridge: string, target: string) => {
    if (!ONE_WORD.test(target)) return;
    for (const alternative of bridge.split(/[,;/]/u).map((part) => part.trim())) {
      const word = lower(alternative);
      if (!ONE_WORD.test(alternative) || attested.has(word) || shared.has(word) || word === lower(target)) continue;
      if (!standard.has(word)) standard.set(word, target);
    }
  };
  for (const { bridge, target } of pack.correspondences) pair(bridge, target);
  for (const entry of pack.vocabulary ?? []) {
    if (entry.register) continue;
    pair(entry.bridge, entry.target);
    for (const form of entry.forms ?? []) pair(form.bridge, form.target);
  }

  const distinct = new Map<string, Set<string>>();
  for (const group of pack.orthography.distinct ?? []) {
    const members = new Set(group.map(lower));
    for (const member of members) distinct.set(member, new Set([...(distinct.get(member) ?? []), ...members]));
  }

  const lexicon: Lexicon = { attested, byFold, standard, distinct };
  LEXICONS.set(pack, lexicon);
  return lexicon;
}

/** The pack's own spellings of a word written another way, minus the words declared distinct from it. */
function writtenAs(word: string, pack: VarietyPack, lexicon: Lexicon): string[] {
  const fold = foldSpelling(word, pack);
  if ([...fold].length < 2) return [];
  return (lexicon.byFold.get(fold) ?? []).filter((other) => other !== word && !lexicon.distinct.get(word)?.has(other));
}

/** Everything wrong with a text that claims to be the pack's variety, in text order. */
export function purityProblems(text: string, pack: VarietyPack): Problem[] {
  const lexicon = lexiconOf(pack);
  const problems: Problem[] = [];
  const lower = (word: string) => word.toLocaleLowerCase(pack.orthography.locale);

  // The pack's own rules: a rule that names an origin places the form in
  // another dialect; one that does not is the house form or the alphabet.
  for (const finding of checkAgainst(text, pack.rules, "variant").findings) {
    if (finding.severity === "variant") continue;
    problems.push({
      kind: finding.origin ? "dialect" : "spelling",
      form: finding.form,
      index: finding.index,
      reason: finding.reason,
      ...(finding.origin ? { origin: finding.origin } : {}),
      ...(finding.suggest ? { suggest: finding.suggest } : {}),
    });
  }

  const leaked = new Set<number>();
  for (const finding of checkAgainst(text, pack.leaks ?? [], "variant").findings) {
    leaked.add(finding.index);
    problems.push({
      kind: "standard",
      form: finding.form,
      index: finding.index,
      reason: finding.reason,
      ...(finding.origin ? { origin: finding.origin } : {}),
      ...(finding.suggest ? { suggest: finding.suggest } : {}),
    });
  }

  for (const match of text.matchAll(WORD)) {
    const form = match[0];
    const index = match.index ?? 0;
    const word = lower(form);
    if (leaked.has(index)) continue;
    // A word the pack writes, spelled another way: the spelling is what is
    // wrong, even when the same letters are also a bridge word (Zurich «wil»
    // written «will» is not the verb).
    const written = pack.orthography.standardised || lexicon.attested.has(word) ? [] : writtenAs(word, pack, lexicon);
    if (written.length > 0) {
      problems.push({ kind: "spelling", form, index, reason: `The pack writes this word «${written.join("» / «")}».`, suggest: written[0] });
      continue;
    }
    const target = lexicon.standard.get(word);
    if (target) problems.push({ kind: "standard", form, index, reason: `The pack gives «${target}» for this bridge word.`, suggest: target });
  }

  return problems.sort((a, b) => a.index - b.index);
}

/**
 * Words written two ways ACROSS a set of texts, where the pack is silent.
 *
 * `purityProblems` holds one line to the pack. This holds the lines to each
 * other: a word the pack never writes may be spelled either way, but not both
 * ways in one product. Each clash is the spellings found, sorted.
 */
export function spellingClashes(texts: readonly string[], pack: VarietyPack): string[][] {
  if (pack.orthography.standardised) return [];
  const lexicon = lexiconOf(pack);
  const byFold = new Map<string, Set<string>>();
  for (const text of texts) {
    for (const form of wordsOf(text)) {
      const word = form.toLocaleLowerCase(pack.orthography.locale);
      const fold = foldSpelling(word, pack);
      if ([...fold].length < 2) continue;
      byFold.set(fold, (byFold.get(fold) ?? new Set()).add(word));
    }
  }
  const clashes: string[][] = [];
  for (const spellings of byFold.values()) {
    const list = [...spellings].sort();
    const clash = list.filter((word) => list.some((other) => other !== word && !lexicon.distinct.get(word)?.has(other)));
    if (clash.length > 1) clashes.push(clash);
  }
  return clashes;
}

/**
 * Words the PACK writes two ways — the house spelling disagreeing with itself.
 *
 * Every other check here measures a line against what the pack writes, so a
 * pack that writes «nüt» in its word list and «nüüt» in a grammar example has
 * two house spellings and the gate passes both. Empty for a standardised
 * pack, whose spelling is not ours to keep.
 */
export function ownClashes(pack: VarietyPack): string[][] {
  return spellingClashes(ownTexts(pack), pack);
}
