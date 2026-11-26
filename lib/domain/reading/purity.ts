import { checkAgainst } from "../../variety/check.ts";
import type { VarietyPack, VarietyRule } from "../../variety/pack.ts";
import { readingFor } from "../../variety/reading.ts";
import { closenessOf, yardstickOf } from "../vocabulary/distance.ts";

/**
 * The purity gate for a text a learner is given to READ.
 *
 * THE REQUIREMENT, in the owner's words: written properly, no mixture of the
 * standard language and the dialect, and no mixture of dialects. No speaker
 * of the variety has read these texts, so the requirement is held by this
 * function and by a test that runs it over every text on the shelf.
 *
 * ONE ENTRY POINT, `purityProblems(text, pack)`, with the three kinds the
 * gate for the course's own published lines uses, so that the two can become
 * one gate. Everything it refuses is read out of the pack:
 *
 *   standard  a standard-language form where the pack gives the variety's:
 *             its leaks, its correspondences, its article mapping, every row
 *             of a paradigm («bin» is «bi») and every headword whose gloss is
 *             the same word (`closenessOf`: «vielleicht» is «villicht»). A
 *             form the course writes itself («sind», «die») is never one.
 *   dialect   a marked form of another dialect: the pack's regional rules,
 *             and the reading marks (`variety/reading.ts`), each of which
 *             names where the form is described.
 *   spelling  the course's word written another way: the pack's house rules
 *             («het» for «hät»), the shapes of another convention (reading
 *             marks), a letter the course never writes, and a word that folds
 *             to one the course writes and is spelled differently («gsii»
 *             beside «gsi», «staat» beside «staht»). One spelling: a learner
 *             meets a word the same way twice.
 *
 * WHAT IT CANNOT CATCH. A standard word the pack has no entry for
 * («während»), a wrong ending or gender, a word order nobody would use, and
 * a neighbouring dialect's form nobody listed all pass. It can also refuse a
 * real word that only looks like the course's written longer or shorter
 * («Staat» beside «staht»): that costs a sentence, never a change to one. It
 * is a net with a known mesh, which is why every text also says who wrote it
 * and that nobody has read it for this course.
 *
 * Pure: no I/O, same input → same output.
 */

export type ProblemKind = "standard" | "dialect" | "spelling";

export type Problem = {
  kind: ProblemKind;
  /** The form as it stands in the text. */
  form: string;
  /** Character offset in the text. */
  index: number;
  /** Why, in English, for whoever chooses the texts. */
  reason: string;
  /** The variety the form belongs to, when the rule names one. */
  origin?: string;
  /** What the course writes instead. */
  suggest?: string;
};

const WORD = /\p{L}+/gu;
const ONE_WORD = /^\p{L}+$/u;

/** The pack's own lines in the variety: vocabulary, paradigms, examples, grammar examples, correspondences, its showcase and the right half of its tone example. */
export function packLines(pack: Pick<VarietyPack, "vocabulary" | "grammar" | "correspondences" | "showcase" | "toneExample">): string[] {
  const out: string[] = [...(pack.showcase ? [pack.showcase.line] : []), ...(pack.toneExample ? [pack.toneExample.right] : [])];
  for (const word of pack.vocabulary ?? []) {
    out.push(word.target);
    for (const form of word.forms ?? []) out.push(form.target);
    if (word.example) out.push(word.example.target);
  }
  for (const topic of pack.grammar ?? []) for (const example of topic.examples) out.push(example.target);
  for (const pair of pack.correspondences) out.push(pair.target);
  return out;
}

/**
 * One word with everything that is only a way of WRITING it removed: case,
 * the pack's own respellings, and length marks. With no standard spelling a
 * long vowel is doubled or followed by an h, and consonants are doubled as
 * freely, so «gsii» and «gsi», «staat» and «staht», «seer» and «sehr» fold
 * to one string. The h stays after i, where it tells words apart («ihm» and
 * «im»).
 */
export function foldSpelling(word: string, pack: Pick<VarietyPack, "orthography">): string {
  let out = word.toLocaleLowerCase(pack.orthography.locale);
  for (const [from, to] of pack.orthography.respellings ?? []) out = out.replaceAll(from, to);
  return out.replace(/([aeouäöü])h/gu, "$1").replace(/(\p{L})\1+/gu, "$1");
}

/**
 * Below this many letters a fold is not enough to call two spellings one
 * word: in the shortest words the vowel's length is what tells words apart
 * («us» and «uus», «is» and «Iis»). There, two spellings are one word only
 * when both mark the vowel long or neither does («meh» and «mee»).
 */
export const FOLD_MIN = 3;

const LONG = /([aeiouäöü])\1|[aeiouäöü]h/u;

/** The course's spellings of the word `word` folds to, when `word` is one of them written another way. */
function sameWord(word: string, fold: string, written: readonly string[]): string[] {
  return [...fold].length >= FOLD_MIN ? [...written] : written.filter((other) => LONG.test(other) === LONG.test(word));
}

/** Whether the reading pack names two spellings as two words («de», «dä»). */
function twoWords(pack: VarietyPack, a: string, b: string): boolean {
  return readingFor(pack).distinct.some((group) => group.includes(a) && group.includes(b));
}

/**
 * The word as the dialect says its «st» after the first letter: «scht»
 * (Fäscht, gröscht, letscht), and at the end of a verb «sch» (bisch). The
 * pack's own correspondence says so («ist» is «isch»); a variant counts only
 * where the course writes it, so «Ortsteil» and «verstah» are left alone.
 */
function withScht(word: string): string[] {
  if (!/(?<=\p{L})st/u.test(word)) return [];
  return [word.replace(/(?<=\p{L})s?st/gu, "scht"), word.replace(/st$/u, "sch")].filter((variant) => variant !== word);
}

/**
 * The standard forms the pack gives the variety's form for: bridge form →
 * the variety's. Five places in the pack state one, and all five are read:
 *
 *   a paradigm row (`VocabularyEntry.forms`) — «bin» is «bi», by definition;
 *   a headword whose gloss is the SAME WORD in the standard language, which
 *   the course's own distance measure calls close or by-rule (`closenessOf`):
 *   «vielleicht» is «villicht». A gloss that is another word is not one —
 *   «immer» glosses a dialect word and is itself said in the dialect;
 *   a correspondence («Kind» is «Chind»);
 *   the article mapping («der» is «de»);
 *   a small word of the leak list with a dialect ending («neui» is «neu»).
 *
 * A form the course writes itself is left out, for the reason the pack's own
 * leak list leaves out «und» and «sind»: it is said in the variety too.
 */
export function standardForms(pack: Pick<VarietyPack, "vocabulary" | "correspondences" | "orthography" | "articles" | "leaks">, attested: ReadonlySet<string>): ReadonlyMap<string, string> {
  const by = yardstickOf(pack);
  const lower = (word: string) => word.trim().toLocaleLowerCase(pack.orthography.locale);
  const out = new Map<string, string>();
  const pair = (bridge: string, target: string) => {
    const word = lower(bridge);
    if (!ONE_WORD.test(word) || !ONE_WORD.test(target.trim()) || word === lower(target)) return;
    if (attested.has(word) || out.has(word)) return;
    out.set(word, target.trim());
  };
  for (const entry of pack.vocabulary ?? []) {
    for (const form of entry.forms ?? []) pair(form.bridge, form.target);
    for (const gloss of entry.bridge.split(/[,;/]/)) {
      const closeness = closenessOf({ target: entry.target, bridge: gloss }, by);
      if (closeness === "close" || closeness === "rule") pair(gloss, entry.target);
    }
  }
  for (const { bridge, target } of pack.correspondences) pair(bridge, target);
  for (const [bridge, target] of Object.entries(pack.articles?.fromBridge ?? {})) pair(bridge, target);
  // A small word of the leak list with an ending on it is the same standard
  // word: «neui» is «neu» with the dialect's ending, and the course says «nöi».
  for (const rule of pack.leaks ?? []) {
    if (typeof rule.match !== "string" || !rule.suggest || rule.match !== lower(rule.match)) continue;
    for (const ending of INFLECTIONS) pair(rule.match + ending, rule.suggest);
  }
  return out;
}

/** The adjective endings a small standard word takes in a dialect sentence (en neue, e neui, es neus). */
const INFLECTIONS = ["e", "i", "s"] as const;

type Gate = {
  attested: ReadonlySet<string>;
  /** Folded spelling → the course's own spellings of it. */
  byFold: ReadonlyMap<string, readonly string[]>;
  standard: ReadonlyMap<string, string>;
  letters: ReadonlySet<string>;
};

const NONE: readonly string[] = [];
const GATES = new WeakMap<VarietyPack, WeakMap<readonly string[], Gate>>();

/**
 * What the course demonstrably writes: the pack's lines and `published`, the
 * other lines the course prints in the variety (its situations). Built once
 * per pack and list.
 */
function gateOf(pack: VarietyPack, published: readonly string[]): Gate {
  const known = GATES.get(pack)?.get(published);
  if (known) return known;
  const lower = (word: string) => word.toLocaleLowerCase(pack.orthography.locale);
  const lines = [...packLines(pack), ...published];
  const attested = new Set<string>();
  for (const line of lines) for (const m of line.matchAll(WORD)) attested.add(lower(m[0]));
  const byFold = new Map<string, string[]>();
  for (const word of attested) {
    const fold = foldSpelling(word, pack);
    byFold.set(fold, [...(byFold.get(fold) ?? []), word]);
  }
  const gate: Gate = {
    attested,
    byFold,
    standard: standardForms(pack, attested),
    letters: new Set([...lower(lines.join(""))].filter((c) => /\p{L}/u.test(c))),
  };
  const perPack = GATES.get(pack) ?? new WeakMap<readonly string[], Gate>();
  perPack.set(published, gate);
  GATES.set(pack, perPack);
  return gate;
}

function fromRules(text: string, rules: readonly VarietyRule[], kind: (rule: { origin?: string }) => ProblemKind): Problem[] {
  return checkAgainst(text, rules, "variant")
    .findings.filter((f) => f.severity !== "variant")
    .map((f) => ({
      kind: kind(f),
      form: f.form,
      index: f.index,
      reason: f.reason,
      ...(f.origin ? { origin: f.origin } : {}),
      ...(f.suggest ? { suggest: f.suggest } : {}),
    }));
}

/**
 * Everything in a text the gate refuses, in text order, one problem per
 * place. Empty means the text may be shown.
 */
export function purityProblems(text: string, pack: VarietyPack, published: readonly string[] = NONE): Problem[] {
  const gate = gateOf(pack, published);
  const lower = (word: string) => word.toLocaleLowerCase(pack.orthography.locale);
  const problems: Problem[] = [
    // A rule that names an origin places the form in another dialect; one that does not is the house form.
    ...fromRules(text, pack.rules, (f) => (f.origin ? "dialect" : "spelling")),
    ...fromRules(text, pack.leaks ?? [], () => "standard"),
    ...readingFor(pack).marks.flatMap((mark) => fromRules(text, [mark], () => mark.kind)),
  ];

  // A diacritic on its own (Dieth's «ö̀») is no letter at all, so the words below never see it.
  for (const m of text.normalize("NFC").matchAll(/\p{M}/gu)) {
    problems.push({ kind: "spelling", form: m[0], index: m.index ?? 0, reason: "A diacritic the course never writes." });
  }

  for (const m of text.matchAll(WORD)) {
    const form = m[0];
    const index = m.index ?? 0;
    const word = lower(form);
    const target = gate.standard.get(word);
    if (target) {
      problems.push({ kind: "standard", form, index, reason: `The pack gives «${target}» for this standard form.`, suggest: target });
      continue;
    }
    const letter = [...word].find((c) => !gate.letters.has(c));
    if (letter) {
      problems.push({ kind: "spelling", form, index, reason: `«${letter}» is a letter the course never writes.` });
      continue;
    }
    if (pack.orthography.standardised || gate.attested.has(word)) continue;
    const fold = foldSpelling(word, pack);
    const written = sameWord(word, fold, gate.byFold.get(fold) ?? []).filter((other) => !twoWords(pack, word, other));
    if (written.length > 0) {
      problems.push({ kind: "spelling", form, index, reason: `The course writes this word «${written.join("» / «")}».`, suggest: written[0] });
      continue;
    }
    const scht = withScht(word).flatMap((variant) => gate.byFold.get(foldSpelling(variant, pack)) ?? []);
    if (scht.length > 0) problems.push({ kind: "standard", form, index, reason: `The standard «st»; the course writes «${scht.join("» / «")}».`, suggest: scht[0] });
  }

  // One place, one problem: a form two rules name is still one form on the page.
  const unique = new Map<number, Problem>();
  for (const p of problems.sort((a, b) => a.index - b.index)) if (!unique.has(p.index)) unique.set(p.index, p);
  return [...unique.values()];
}

export function isPure(text: string, pack: VarietyPack, published: readonly string[] = NONE): boolean {
  return purityProblems(text, pack, published).length === 0;
}

/**
 * Words written two ways ACROSS a set of texts: `purityProblems` holds one
 * text to the course, this holds the texts to each other, which is what "one
 * spelling" means on a shelf. Spellings the reading pack names as two words
 * («de» and «dä») are not a clash. Each clash is the spellings found, sorted.
 */
export function spellingClashes(texts: readonly string[], pack: VarietyPack): string[][] {
  if (pack.orthography.standardised) return [];
  const byFold = new Map<string, Set<string>>();
  for (const text of texts) {
    for (const m of text.matchAll(WORD)) {
      const word = m[0].toLocaleLowerCase(pack.orthography.locale);
      const fold = foldSpelling(word, pack);
      byFold.set(fold, (byFold.get(fold) ?? new Set()).add(word));
    }
  }
  return [...byFold.entries()]
    .map(([fold, found]) => {
      const spellings = [...found];
      return spellings.filter((word) => spellings.some((other) => other !== word && !twoWords(pack, word, other) && sameWord(word, fold, [other]).length > 0)).sort();
    })
    .filter((spellings) => spellings.length > 1);
}
