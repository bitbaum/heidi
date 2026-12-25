/**
 * THE purity gate — one gate for every line the course prints in the taught
 * variety: a situation line, a reading text, an authored question.
 *
 * `check` is what a chat reply passes: the pack's rules and leaks, because a
 * reply is written once and read once. A line we print is read by somebody
 * who will say it to another person, and is held to the owner's requirement:
 * written properly, no mixture of the standard language and the dialect, no
 * mixture of dialects, one spelling. Everything refused is read out of the
 * pack; this file knows no form of any language.
 *
 *   standard  a standard-language form where the pack gives the variety's:
 *             its leaks; every one-word pair of its correspondences and
 *             vocabulary (minus `register` slang and `sharedWithBridge`);
 *             every row of a paradigm («bin» is «bi»); every headword whose
 *             gloss is the same word (`closenessOf`: «vielleicht» is
 *             «villicht»); a small leak
 *             with a dialect ending («neui»); a word written with «st» where
 *             the course writes «scht» (Fäst, bist); and the pack's
 *             `houseMarks` of kind standard (a final «-en», a kept «ge-»).
 *   dialect   a marked form of another dialect: the pack's regional rules,
 *             each of which names its origin and a source.
 *   spelling  the course's word written another way: the pack's house rules
 *             («het» for «hät»), its `houseMarks` of kind spelling (another
 *             convention's «Schtund», «Bäi», «sy», «dr»), a letter or a
 *             diacritic the course never writes, and a word that folds to one
 *             the course writes and is spelled differently («gsii» beside
 *             «gsi», «staa» beside «staht»).
 *
 * "The course writes" is the pack's own lines plus `published`, the other
 * lines the caller vouches for (the situations, for a reading text). A
 * situation line is checked against the pack alone, so a line cannot attest
 * its own spelling; `spellingClashes` then holds the lines to each other, and
 * `ownClashes` holds the pack to itself.
 *
 * WHAT IT CANNOT CATCH, so nobody reads a green run as a review: a standard
 * word the pack has no entry for («während»), a standard article («der
 * Maa»: «der» is also the dialect's unstressed «dir»), a word the pack has never seen,
 * a compound whose parts are spelled differently, a wrong ending or gender,
 * a word order nobody would use, a bridge that does not say what the line
 * says, and a neighbouring dialect's form nobody listed. It can also refuse a
 * real word that only looks like the course's written longer or shorter
 * («Staat» beside «staht»): that costs a sentence, never a change to one.
 * Those need a speaker of the variety; `reviewed` and `Provenance` say
 * whether one has read the lines.
 *
 * Pure: no I/O, same input, same output.
 */

import { closenessOf, yardstickOf } from "../domain/vocabulary/distance.ts";
import { checkAgainst } from "./check.ts";
import { standardPairs, type VarietyPack, type VarietyRule } from "./pack.ts";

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
  /** The form with the rule's mechanical fix applied (`VarietyRule.fix`). */
  fixed?: string;
};

const WORD = /\p{L}+/gu;
const ONE_WORD = /^\p{L}+$/u;

/** Every text the pack writes in its own variety, and nothing it writes in the bridge. */
export function ownTexts(pack: Pick<VarietyPack, "vocabulary" | "grammar" | "correspondences" | "rules" | "leaks" | "showcase" | "toneExample" | "orthography">): string[] {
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
  // A rule's suggestion is a word only when the rule names a word («nid» →
  // «nöd»); a shape's («-ung» → «-ig») is a piece of one.
  for (const rule of [...pack.rules, ...(pack.leaks ?? [])]) if (typeof rule.match === "string") add(rule.suggest);
  add(pack.showcase?.line);
  add(pack.toneExample?.right);
  // A spelling the pack names as a word of its own beside another («die»
  // beside «di») is one it writes.
  for (const group of pack.orthography.distinct ?? []) texts.push(...group);
  return texts;
}

/**
 * One word with everything that is only a way of WRITING it removed: case,
 * the pack's own respellings, and length marks. With no standard spelling a
 * long vowel is doubled or followed by an h, and consonants are doubled as
 * freely, so «gsii» and «gsi», «staa» and «stah», «mee» and «meh» fold to
 * one string. The h stays after i, where it tells words apart («ihm», «im»).
 */
export function foldSpelling(word: string, pack: Pick<VarietyPack, "orthography">): string {
  let out = word.toLocaleLowerCase(pack.orthography.locale);
  for (const [from, to] of pack.orthography.respellings ?? []) out = out.replaceAll(from, to);
  // The length marks are the pack's (`Orthography.folds`); a variety with none folds only case and respellings.
  const folds = pack.orthography.folds;
  return folds ? out.replace(new RegExp(folds.lengthMark.source, "gu"), "$1").replace(/(\p{L})\1+/gu, "$1") : out;
}

/**
 * Below this many letters a fold is not enough to call two spellings one
 * word: in the shortest words the vowel's length tells words apart («us» and
 * «uus», «is» and «Iis»). There, two spellings are one word only when both
 * mark the vowel long or neither does («meh» and «mee»).
 */
export const FOLD_MIN = 3;

function sameWord(word: string, fold: string, written: readonly string[], long: RegExp | undefined): string[] {
  if ([...fold].length >= FOLD_MIN) return [...written];
  return long ? written.filter((other) => long.test(other) === long.test(word)) : written.filter((other) => other === word);
}

type Lexicon = {
  /** Every word the course writes, lower-cased. */
  attested: ReadonlySet<string>;
  /** Folded spelling → the course's own spellings of it. */
  byFold: ReadonlyMap<string, readonly string[]>;
  /** Standard form → the variety's. */
  standard: ReadonlyMap<string, string>;
  /** Every letter the course writes. */
  letters: ReadonlySet<string>;
};

/** Words the pack names as two words though they fold alike («de», «dä»). */
function distinctOf(pack: VarietyPack): (a: string, b: string) => boolean {
  const lower = (word: string) => word.toLocaleLowerCase(pack.orthography.locale);
  const groups = (pack.orthography.distinct ?? []).map((group) => new Set(group.map(lower)));
  return (a, b) => groups.some((group) => group.has(a) && group.has(b));
}

/** The adjective endings a small standard word takes in a dialect sentence (en neue, e neui, es neus). */
const INFLECTIONS = ["e", "i", "s"] as const;

/**
 * The standard forms the pack gives the variety's form for: bridge form →
 * the variety's. A form the course writes itself is never one, for the reason
 * the leak list leaves out «und» and «sind»: it is said in the variety too.
 */
export function standardForms(pack: VarietyPack, attested: ReadonlySet<string>): ReadonlyMap<string, string> {
  const by = yardstickOf(pack);
  const lower = (word: string) => word.trim().toLocaleLowerCase(pack.orthography.locale);
  // An article is never a pair: its dialect form depends on what it is doing
  // («die» is also the dialect's demonstrative, «der» its unstressed «dir»).
  const shared = new Set([...(pack.sharedWithBridge ?? []), ...Object.keys(pack.articles?.fromBridge ?? {})].map(lower));
  const out = new Map<string, string>();
  const pair = (bridge: string, target: string) => {
    const word = lower(bridge);
    if (!ONE_WORD.test(word) || !ONE_WORD.test(target.trim()) || word === lower(target)) return;
    if (attested.has(word) || shared.has(word) || out.has(word)) return;
    out.set(word, target.trim());
  };
  const glosses = (bridge: string) => bridge.split(/[,;/]/u).map((part) => part.trim());
  // A gloss bridge's meanings are another language, never a standard form of this one (`standardPairs`).
  const pairs = standardPairs(pack);
  for (const entry of pairs ? (pack.vocabulary ?? []) : []) {
    // A paradigm row is the same word by definition, slang or not.
    for (const form of entry.forms ?? []) pair(form.bridge, form.target);
    for (const gloss of glosses(entry.bridge)) {
      // A `register` entry is a casual or rude equivalent, not THE form, so
      // its gloss counts only when it is the same word (a cognate).
      const closeness = closenessOf({ target: entry.target, bridge: gloss }, by);
      if (!entry.register || closeness === "close" || closeness === "rule") pair(gloss, entry.target);
    }
  }
  for (const { bridge, target } of pairs ? pack.correspondences : []) for (const gloss of glosses(bridge)) pair(gloss, target);
  for (const rule of pack.leaks ?? []) {
    if (typeof rule.match !== "string" || !rule.suggest || rule.match !== lower(rule.match)) continue;
    for (const ending of INFLECTIONS) pair(rule.match + ending, rule.suggest);
  }
  return out;
}

const NONE: readonly string[] = [];
const LEXICONS = new WeakMap<VarietyPack, WeakMap<readonly string[], Lexicon>>();

function lexiconOf(pack: VarietyPack, published: readonly string[]): Lexicon {
  const known = LEXICONS.get(pack)?.get(published);
  if (known) return known;
  const lower = (word: string) => word.toLocaleLowerCase(pack.orthography.locale);
  const lines = [...ownTexts(pack), ...published];
  const attested = new Set<string>();
  for (const line of lines) for (const m of line.matchAll(WORD)) attested.add(lower(m[0]));
  const byFold = new Map<string, string[]>();
  for (const word of attested) {
    const fold = foldSpelling(word, pack);
    byFold.set(fold, [...(byFold.get(fold) ?? []), word]);
  }
  const lexicon: Lexicon = {
    attested,
    byFold,
    standard: standardForms(pack, attested),
    letters: new Set([...lower(lines.join(""))].filter((c) => /\p{L}/u.test(c))),
  };
  const perPack = LEXICONS.get(pack) ?? new WeakMap<readonly string[], Lexicon>();
  perPack.set(published, lexicon);
  LEXICONS.set(pack, perPack);
  return lexicon;
}

const PAIRS = new WeakMap<VarietyPack, ReadonlySet<string>>();

/** Every two words the course writes next to each other, lower-cased. */
function pairsOf(pack: VarietyPack): ReadonlySet<string> {
  const known = PAIRS.get(pack);
  if (known) return known;
  const pairs = new Set<string>();
  for (const line of ownTexts(pack)) {
    const words = [...line.matchAll(WORD)].map((m) => m[0].toLocaleLowerCase(pack.orthography.locale));
    for (let i = 1; i < words.length; i++) pairs.add(`${words[i - 1]} ${words[i]}`);
  }
  PAIRS.set(pack, pairs);
  return pairs;
}

/** «chume» and «chum»: one word, one last letter more or less. Not «ha» and «bi», nor «en» and «e», where the change IS the correction. */
function oneEndingApart(a: string, b: string): boolean {
  const [short, long] = [...a].length < [...b].length ? [a, b] : [b, a];
  return [...short].length > FOLD_MIN && [...long].length === [...short].length + 1 && long.startsWith(short);
}

/**
 * A corrected line with the learner's own words put back where they were not
 * wrong: only spelled another way, or written by the course itself after the
 * same word. «Ich chume mit» was corrected to «Ich chum mit» and filed into
 * the learner's review, against the course's own table (live 2026-12-25).
 *
 * Only for a variety with no standard spelling (`Orthography.folds`): where
 * there is one, another spelling IS a mistake. A line with words added or
 * taken away is left as it is.
 */
export function keepRightWords(said: string, better: string, pack: VarietyPack): string {
  if (!pack.orthography.folds) return better;
  const mine = [...said.matchAll(WORD)].map((m) => m[0]);
  const theirs = [...better.matchAll(WORD)];
  if (mine.length !== theirs.length) return better;
  const lower = (word: string) => word.toLocaleLowerCase(pack.orthography.locale);
  const pairs = pairsOf(pack);
  let out = "";
  let from = 0;
  theirs.forEach((m, i) => {
    const word = mine[i]!;
    const fold = foldSpelling(word, pack);
    const spelling = lower(word) === lower(m[0]) || ([...fold].length >= FOLD_MIN && fold === foldSpelling(m[0], pack));
    // The word before must be one both lines have, or the pair says nothing about this line.
    const taught = i > 0 && oneEndingApart(lower(word), lower(m[0])) && lower(mine[i - 1]!) === lower(theirs[i - 1]![0]) && pairs.has(`${lower(mine[i - 1]!)} ${lower(word)}`);
    out += better.slice(from, m.index) + (spelling || taught ? word : m[0]);
    from = m.index + m[0].length;
  });
  return out + better.slice(from);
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
      ...(f.fixed ? { fixed: f.fixed } : {}),
    }));
}

/** The word as the dialect says its «st» after the first letter: «scht» (Fäscht), and at the end of a verb «sch» (bisch). */
function withScht(word: string, pack: Pick<VarietyPack, "orthography">): string[] {
  if (!pack.orthography.folds?.scht || !/(?<=\p{L})st/u.test(word)) return [];
  return [word.replace(/(?<=\p{L})s?st/gu, "scht"), word.replace(/st$/u, "sch")].filter((variant) => variant !== word);
}

/**
 * Everything wrong with a text that claims to be the pack's variety, in text
 * order, one problem per place. Empty means it may be printed.
 */
export function purityProblems(text: string, pack: VarietyPack, published: readonly string[] = NONE): Problem[] {
  const lexicon = lexiconOf(pack, published);
  const twoWords = distinctOf(pack);
  const lower = (word: string) => word.toLocaleLowerCase(pack.orthography.locale);
  const problems: Problem[] = [
    // A rule that names an origin places the form in another dialect; one that does not is the house form.
    ...fromRules(text, pack.rules, (f) => (f.origin ? "dialect" : "spelling")),
    ...fromRules(text, pack.leaks ?? [], () => "standard"),
    ...(pack.houseMarks ?? []).flatMap((mark) => fromRules(text, [mark], () => mark.kind)),
  ];

  // A diacritic on its own (Dieth's «ö̀») is no letter at all, so the words below never see it.
  for (const m of text.normalize("NFC").matchAll(/\p{M}/gu)) {
    problems.push({ kind: "spelling", form: m[0], index: m.index ?? 0, reason: "A diacritic the course never writes." });
  }

  const taken = new Set(problems.map((p) => p.index));
  for (const m of text.matchAll(WORD)) {
    const form = m[0];
    const index = m.index ?? 0;
    const word = lower(form);
    if (taken.has(index)) continue;
    // A plain Latin letter is never the problem (a loanword keeps its q); a
    // marked one the course never writes is (Dieth's «è», «ë»).
    const letter = [...word].find((c) => !lexicon.letters.has(c) && !/[a-z]/u.test(c));
    if (letter) {
      problems.push({ kind: "spelling", form, index, reason: `«${letter}» is a letter the course never writes.` });
      continue;
    }
    if (lexicon.attested.has(word)) continue;
    // A word the course writes, spelled another way: the spelling is what is
    // wrong, even when the same letters are also a bridge word (Zurich «wil»
    // written «will» is not the verb).
    if (!pack.orthography.standardised) {
      const fold = foldSpelling(word, pack);
      const written = sameWord(word, fold, lexicon.byFold.get(fold) ?? [], pack.orthography.folds?.long).filter((other) => !twoWords(word, other));
      if (written.length > 0) {
        problems.push({ kind: "spelling", form, index, reason: `The course writes this word «${written.join("» / «")}».`, suggest: written[0] });
        continue;
      }
    }
    const target = lexicon.standard.get(word);
    if (target) {
      problems.push({ kind: "standard", form, index, reason: `The pack gives «${target}» for this standard form.`, suggest: target });
      continue;
    }
    if (pack.orthography.standardised) continue;
    const scht = withScht(word, pack).flatMap((variant) => lexicon.byFold.get(foldSpelling(variant, pack)) ?? []);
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
 * line to the course, this holds the lines to each other — a word the pack
 * never writes may be spelled either way, but not both ways in one product.
 * Each clash is the spellings found, sorted. Empty for a standardised pack.
 */
export function spellingClashes(texts: readonly string[], pack: VarietyPack): string[][] {
  if (pack.orthography.standardised) return [];
  const twoWords = distinctOf(pack);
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
      return spellings.filter((word) => spellings.some((other) => other !== word && !twoWords(word, other) && sameWord(word, fold, [other], pack.orthography.folds?.long).length > 0)).sort();
    })
    .filter((spellings) => spellings.length > 1);
}

/**
 * Words the PACK writes two ways — the house spelling disagreeing with
 * itself, which would leave the gate two house spellings to pass.
 */
export function ownClashes(pack: VarietyPack): string[][] {
  return spellingClashes(ownTexts(pack), pack);
}

/**
 * The words of a text the course has never written, in any spelling of
 * them (`foldSpelling`): not a judgement that they are wrong, only that
 * nothing here vouches for them. A chat line full of them is a line no rule
 * could check («Wii isch d Idee …», 2026-12-01, passed every rule). Names
 * and numbers are left out: a capital inside a sentence, digits.
 */
export function unattestedWords(text: string, pack: VarietyPack, published: readonly string[] = NONE): string[] {
  const lexicon = lexiconOf(pack, published);
  const lower = (word: string) => word.toLocaleLowerCase(pack.orthography.locale);
  const out: string[] = [];
  for (const m of text.matchAll(WORD)) {
    const word = m[0];
    const before = text.slice(0, m.index).trimEnd();
    const startsSentence = before === "" || /[.!?:«"„“(]$/u.test(before);
    if (!startsSentence && word.charAt(0) !== lower(word.charAt(0))) continue;
    const w = lower(word);
    if (lexicon.attested.has(w) || lexicon.byFold.has(foldSpelling(w, pack))) continue;
    out.push(word);
  }
  return out;
}
