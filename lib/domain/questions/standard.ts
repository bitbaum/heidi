/**
 * THE STANDARD EVERY QUESTION MEETS, OR IT IS NOT ASKED.
 *
 * Owner, 2026-12-03, from a phone, after a situation run: "Do these questions
 * help a person learn something? Understand something? Memorise something?
 * Are they difficult, or ridiculously simple? Imagine a user reading these
 * questions and the answers and answering — and then what?" The two screens
 * behind it: «Was heisst "mir" da?» with «nirgends / wir / nicht /
 * übermorgen», where the one pronoun won by elimination and the real
 * confusion (Zurich «mir» is «wir» before a verb, and also «mir») was not
 * asked; and «Chasch mer schnäll hälfe?» asked as «Was isch gmeint?», a line
 * any German reader reads off its cognates.
 *
 * A question is shown only if ALL of these hold. One rule set, here, read by
 * the situation run (`situations/scene.ts`, `run.ts`) and by practice and
 * play-together (`ASKED_ITEMS`, `practice/published.ts`):
 *
 * 1. IT ASKS ABOUT WHAT A GERMAN READER DOES NOT GET FOR FREE. A line whose
 *    every word is read off the German beside it (`readOff`: the word looks
 *    like a word of the German, or does once the pack's own sound rules are
 *    applied) gets no meaning question (`transparent`). It is asked the
 *    other way round (say it in Zurich German, among look-alikes), about its
 *    one opaque word, or shown to be read.
 *
 * 2. ITS WRONG OPTIONS ARE PLAUSIBLE CONFUSIONS OF THE TESTED THING, NEVER
 *    FILLER. For a word: the other meaning of a homograph the pack declares
 *    (`VarietyPack.homographs`, `homographOther`) or the meaning the pack
 *    says a German reader wrongly reaches for (`mistakenFor`) first; then
 *    meanings of the SAME KIND as the answer (`classOf`: a pronoun among
 *    pronouns, a time among times). For a sentence: near misses that change
 *    the part the line turns on (`near-miss.ts`), never another line.
 *
 * 3. IT IS NOT SOLVABLE WITHOUT THE KNOWLEDGE. Seven readers who know no
 *    Zurich German (`SOLVERS`) try every question: the option most like what
 *    is asked, the least like it, the one with the most cognates of it, the
 *    odd one out by shape, the longest, the shortest, and the one of the
 *    word class the asked word looks like. A question one of them answers
 *    decisively — by a clear margin, not a near tie (`decisive`) — is not
 *    asked; nor is one whose answer is the only option none of them would
 *    pick (`leftOver`), the trick a learner finds the week every solver is
 *    beaten. `scripts/audit/options.ts` reports the rate per kind against
 *    chance; `options.test.ts` holds it.
 *
 * 4. THE FEEDBACK TEACHES SOMETHING USABLE ON THE NEXT SENTENCE. Beside the
 *    reason: the rule in one line, and one or two OTHER course lines where
 *    the same word occurs (`otherLines`) — for a homograph, one line of each
 *    meaning. Nothing is written for it: every line is the course's. And a
 *    later question in the same run asks the same word in a different line
 *    (`run.ts`, transfer), counted as such.
 *
 * 5. DIFFICULTY IS REAL. `hardness()` reads `opacity` and the distractor
 *    quality measured here, so «Harder» brings the genuinely hard ones.
 *
 * Pure. Language data (the bridge's word classes and verb shape) is the
 * pack's (`BridgeGrammar`; German for Zurich in
 * `variety/packs/word-class-de.ts`) and comes in as an argument: a bridge
 * without a grammar gets no class solver and no filler rule.
 */
import type { BridgeGrammar } from "../../variety/pack.ts";
import { remembered } from "../../text/memo.ts";
import { lookAlike, resembles } from "../../text/look-alike.ts";
import { parseRule } from "../saved/patterns.ts";

/** A word this like its German is read off, not learnt: «scho» = «schon» is not worth a question. */
export const COGNATE = 0.7;

// ---------------------------------------------------------------------------
// 1. What a German reader gets for free.
// ---------------------------------------------------------------------------

const WORD = /[\p{L}\p{M}'’-]+/gu;
const wordsOf = (text: string) => text.match(WORD) ?? [];
const fold = (text: string) => text.normalize("NFC").trim().toLocaleLowerCase("de");

/** What the pack lends the measure: its sound rules, its false friends and its homographs. */
export type Lens = {
  /** The pack's correspondences, «k → ch» and the like (`VarietyPack.correspondences`). */
  rules?: readonly { rule: string }[];
  /** Words a German reader is sure of and wrong about: homographs and `mistakenFor` entries. Never read off. */
  traps?: ReadonlySet<string>;
  /**
   * The German the course writes (every word of every bridge line, as
   * written): a Zurich word that looks like one of these closely is read
   * off it even where the line's own German says it otherwise — «schnäll»
   * is «schnell» to any reader, beside «kurz».
   */
  lexicon?: ReadonlySet<string>;
  /**
   * The words the course teaches (its vocabulary and their forms, lower
   * case). These are judged by their own meaning only, never by the
   * lexicon: «luege» looks like «lügen» and means «schauen».
   */
  taught?: ReadonlySet<string>;
};

/** How alike a Zurich word and a word of the line's German must be for the word to be read off. */
export const READ_OFF = 0.55;

/** How alike a Zurich word and some German word of the course must be to be read off that one. */
export const LOOKS_GERMAN = 0.8;

/** Every spelling a German word takes once the pack's sound rules are applied to it, itself included. Kept per set of rules. */
const SPELLED = new WeakMap<NonNullable<Lens["rules"]>, (german: string) => string[]>();
function spellings(german: string, rules: Lens["rules"]): string[] {
  if (!rules) return [german];
  let of = SPELLED.get(rules);
  if (!of) SPELLED.set(rules, (of = remembered((word) => spelled(word, rules))));
  return of(german);
}
function spelled(german: string, rules: Lens["rules"]): string[] {
  let out = [german];
  for (const sub of (rules ?? []).map((r) => parseRule(r.rule)).filter((s) => s !== null)) {
    out = out.flatMap((s) => (s.includes(sub.from) ? [s, s.replaceAll(sub.from, sub.to)] : [s]));
  }
  return out;
}

/**
 * Whether a Zurich word of a line is read off the German beside it: it looks
 * like one of the German words (`resembles`, which sees consonant skeletons:
 * «hälfe» and «helfen»), or does once the pack's sound rules are applied
 * («Chasch» and «kannst» by k → ch and st → sch). A trap is never read off:
 * a reader who reads «mir» as «mir» is sure, and wrong.
 */
export function readOff(word: string, german: string, lens: Lens = {}, first = false): boolean {
  const w = fold(word);
  if (lens.traps?.has(w)) return false;
  // One or two letters («e», «s», «d») are articles and clitics: nothing to ask.
  if (w.replace(/[^\p{L}]/gu, "").length <= 2) return true;
  if (wordsOf(german).some((g) => spellings(fold(g), lens.rules).some((s) => resembles(w, s) >= READ_OFF))) return true;
  if (lens.taught?.has(w) || !lens.lexicon) return false;
  // A word that is not the course's to teach and looks like a German word of
  // the same case — a noun like a noun; the first word of a line either — is
  // read as that word.
  return looksGerman(w, first ? null : /^\p{Lu}/u.test(word.trim()), lens.lexicon);
}

const looked = new WeakMap<ReadonlySet<string>, Map<string, boolean>>();
function looksGerman(w: string, noun: boolean | null, lexicon: ReadonlySet<string>): boolean {
  const memo = looked.get(lexicon) ?? new Map<string, boolean>();
  looked.set(lexicon, memo);
  const key = `${w}:${noun}`;
  let hit = memo.get(key);
  if (hit === undefined) {
    hit = false;
    for (const g of lexicon) {
      if (noun !== null && /^\p{Lu}/u.test(g) !== noun) continue;
      if (resembles(w, g) >= LOOKS_GERMAN) {
        hit = true;
        break;
      }
    }
    memo.set(key, hit);
  }
  return hit;
}

/** The words of a line a German reader does not get from its German, in order. */
export function opaqueWords(target: string, german: string, lens: Lens = {}): string[] {
  return wordsOf(target).filter((w, i) => !readOff(w, german, lens, i === 0));
}

/**
 * Whether a wrong meaning that is ALMOST the right one (`near-miss.ts`)
 * turns on an opaque part of the line: every German word it changes is one
 * no word of the Zurich line looks like. «Ich bi morn nöd im Büro» against
 * «Ich bin morgen im Büro» turns on «nöd» — nothing in the line looks like
 * «nicht» — and is a question; «Das isch bis Friitig pressant» against
 * «… bis Samstag …» turns on «Friitig», which any reader reads as «Freitag»,
 * and is not.
 */
export function turnsOnOpaque(said: string, truth: string, miss: string, lens: Lens = {}): boolean {
  const left = wordsOf(miss).map(fold);
  const changed: string[] = [];
  for (const w of wordsOf(truth).map(fold)) {
    const at = left.indexOf(w);
    if (at === -1) changed.push(w);
    else left.splice(at, 1);
  }
  // Nothing taken out: a word was only added («nicht» put in), and the added
  // word is the one to check.
  const turned = changed.length > 0 ? changed : left;
  if (turned.length === 0) return false;
  // Each Zurich word is read as the German word of the right meaning it looks
  // most like («ich» as «Ich», not as «nicht», which it also half resembles).
  const german = wordsOf(truth).map(fold);
  const look = (z: string, g: string) => Math.max(...spellings(g, lens.rules).map((s) => resembles(z, s)));
  const readAs = wordsOf(said)
    .map(fold)
    .map((z) => {
      let best = { g: "", like: 0 };
      for (const g of german) {
        const like = look(z, g);
        if (like > best.like) best = { g, like };
      }
      return best;
    })
    .filter((b) => b.like >= READ_OFF);
  return turned.every((g) => !readAs.some((b) => b.g === g));
}

/** A line read off its German cognates: no word of it is opaque. It gets no meaning question. */
export function transparent(target: string, german: string, lens: Lens = {}): boolean {
  return opaqueWords(target, german, lens).length === 0;
}

/** How much of a line is opaque, 0 (all of it read off) to 1 (none of it). */
export function opacity(target: string, german: string, lens: Lens = {}): number {
  const all = wordsOf(target);
  return all.length === 0 ? 0 : opaqueWords(target, german, lens).length / all.length;
}

// ---------------------------------------------------------------------------
// 2. Same kind of meaning.
// ---------------------------------------------------------------------------

/** A closed class the bridge names (`BridgeGrammar.wordClasses`), or `noun`, `verb`, `other`. */
export type WordClass = string;

const CLASS_MAPS = new WeakMap<BridgeGrammar, ReadonlyMap<string, WordClass>>();

function classMap(grammar: BridgeGrammar): ReadonlyMap<string, WordClass> {
  const known = CLASS_MAPS.get(grammar);
  if (known) return known;
  const made = new Map<string, WordClass>(Object.entries(grammar.wordClasses).flatMap(([cls, list]) => list.map((w) => [w, cls] as const)));
  CLASS_MAPS.set(grammar, made);
  return made;
}

/**
 * What kind of meaning a German gloss is: a pronoun, a negation, a time, a
 * place, an amount, a particle, a conjunction, a question word, a
 * preposition (`WORD_CLASSES`), a noun (its capital), a verb (its
 * infinitive), or `other`. The first sense that is one decides; a note in
 * brackets is not a sense.
 */
export function classOf(gloss: string, grammar: BridgeGrammar | undefined): WordClass {
  // A bridge the engine knows no grammar of: every gloss is one kind, so nothing is filler.
  if (!grammar) return "other";
  const classes = classMap(grammar);
  const bare = gloss.replace(/\([^)]*\)/g, "");
  const senses = bare.split(/[,;/]/).map((s) => s.trim()).filter(Boolean);
  for (const sense of senses) {
    const found = classes.get(fold(sense));
    if (found) return found;
  }
  const first = senses[0] ?? "";
  if (/^\p{Lu}/u.test(first)) return "noun";
  if (grammar.infinitive.test(first)) return "verb";
  return "other";
}

/**
 * The class a reader who knows no Zurich German would GUESS for a Zurich
 * word: a capital is a noun; otherwise the class of the German closed-class
 * word it looks most like («mir» looks like «mir», a pronoun). Null when it
 * looks like none of them.
 */
export function guessedClass(word: string, grammar: BridgeGrammar | undefined): WordClass | null {
  if (!grammar) return null;
  const classes = classMap(grammar);
  if (/^\p{Lu}/u.test(word.trim()) && !classes.has(fold(word))) return "noun";
  let best: { cls: WordClass; like: number } | null = null;
  for (const [german, cls] of classes) {
    const like = resembles(word, german);
    if (like >= 0.6 && (!best || like > best.like)) best = { cls, like };
  }
  return best?.cls ?? null;
}

/** Wrong options that are not the kind of meaning the answer is: filler, which a question may not carry. */
export function fillerOptions(options: readonly string[], answer: number, allowed: readonly string[] = [], grammar?: BridgeGrammar): string[] {
  if (!grammar) return [];
  const cls = classOf(options[answer] ?? "", grammar);
  return options.filter((o, i) => i !== answer && !allowed.includes(o) && classOf(o, grammar) !== cls);
}

// ---------------------------------------------------------------------------
// 3. Not solvable without the knowledge.
// ---------------------------------------------------------------------------

/**
 * A chosen-answer question as a solver sees it: what is asked, the options,
 * which is right. `word` is the one Zurich word asked about, for a word
 * question; `of` says what the options are.
 */
export type Choice = { prompt: string | null; options: readonly string[]; answer: number; word?: string };

const solverWords = (text: string) => text.split(/[\s,.!?;:«»"„“()]+/).filter(Boolean);

/** How much an option looks like what is asked: a single word against the prompt's most alike word. */
export function resemblance(prompt: string, option: string): number {
  const one = solverWords(option).length <= 1;
  const many = solverWords(prompt).length > 1;
  if (one && many) return Math.max(0, ...solverWords(prompt).map((w) => resembles(option, w)));
  if (one) return resembles(option, prompt);
  return lookAlike(prompt, option);
}

/** How many words of the prompt have a cognate in the option. */
function cognates(prompt: string, option: string): number {
  const said = solverWords(option);
  return solverWords(prompt).filter((p) => said.some((o) => resembles(o, p) >= COGNATE)).length;
}

function shapeOf(option: string) {
  const t = option.trim();
  return { len: t.length, wc: solverWords(t).length, end: /[.!?]$/.test(t) ? t.at(-1)! : "", cap: /^\p{Lu}/u.test(t) };
}

function oddness(options: readonly string[]): number[] {
  const shapes = options.map(shapeOf);
  return shapes.map((a, i) =>
    shapes.reduce((sum, b, j) => {
      if (i === j) return sum;
      return sum + Math.abs(a.len - b.len) / Math.max(a.len, b.len, 1) + Math.abs(a.wc - b.wc) / Math.max(a.wc, b.wc, 1) + (a.end !== b.end ? 1 : 0) + (a.cap !== b.cap ? 1 : 0);
    }, 0),
  );
}

/**
 * Per option, how many words it shares with the other options, or null when
 * an option is a single word.
 *
 * THE HUB. Measured on 2026-12-16: when every wrong option changes one other
 * word of the right sentence, the right one is the only one with all its
 * words intact, so it shares the most with the rest. A reader who knows no
 * Zurich German found it in 93 % of «which one is Zurich German?» questions
 * (chance 33 %) and in 80 % of the transform questions (chance 25 %).
 * `unhub` is the reader who guesses the other way.
 */
function shared(options: readonly string[]): number[] | null {
  const words = options.map((o) => solverWords(o.toLocaleLowerCase("de")));
  if (words.some((w) => w.length < 2)) return null;
  // Only over VERSIONS of one sentence, each sharing at least half its words
  // with another option. Over different sentences one shared «ich» or «es»
  // decided alone, and the hub says nothing about them.
  const common = (a: readonly string[], b: readonly string[]) => a.filter((w) => b.includes(w)).length;
  if (!words.every((a, i) => words.some((b, j) => i !== j && common(a, b) * 2 >= a.length))) return null;
  return words.map((a, i) => words.reduce((sum, b, j) => (i === j ? sum : sum + common(a, b)), 0));
}

/** Per option, how strongly the class solver goes for it: 1 for the options of the guessed (or odd) class, 0 for the rest. */
function classScores(q: Choice, grammar: BridgeGrammar): number[] | null {
  const single = q.options.every((o) => solverWords(o).length <= 3);
  if (!single) return null;
  const classes = q.options.map((o) => classOf(o, grammar));
  const guess = q.word ? guessedClass(q.word, grammar) : null;
  if (guess && classes.includes(guess)) return classes.map((c) => (c === guess ? 1 : 0));
  // The odd one out by class: one option of a kind, all the others of another.
  const counts = new Map<WordClass, number>();
  for (const c of classes) counts.set(c, (counts.get(c) ?? 0) + 1);
  if (counts.size === 2) {
    const lone = classes.findIndex((c) => counts.get(c) === 1);
    if (lone !== -1 && q.options.length > 2) return classes.map((_, i) => (i === lone ? 1 : 0));
  }
  return classes.map(() => 1);
}

/**
 * A reader who knows no Zurich German: a score per option (higher is the
 * one it picks), and how far ahead the winner must be to count as decisive.
 * Null when the solver has nothing to go by.
 */
export type Solver = { id: string; scores: (q: Choice) => number[] | null; margin: number | ((q: Choice) => number) };

/**
 * How far ahead by looks counts as decisive: less between sentences, whose
 * letter-pair scores sit close together, than between single words.
 */
const lookMargin = (q: Choice) => (q.options.some((o) => solverWords(o).length > 1) ? SENTENCE_MARGIN : WORD_MARGIN);
export const WORD_MARGIN = 0.12;
export const SENTENCE_MARGIN = 0.04;

/** The solvers that need no grammar of the bridge. */
export const SOLVERS: readonly Solver[] = [
  { id: "like", scores: (q) => (q.prompt === null ? null : q.options.map((o) => resemblance(q.prompt!, o))), margin: lookMargin },
  { id: "unlike", scores: (q) => (q.prompt === null ? null : q.options.map((o) => -resemblance(q.prompt!, o))), margin: lookMargin },
  { id: "cognate", scores: (q) => (q.prompt === null ? null : q.options.map((o) => cognates(q.prompt!, o))), margin: 1 },
  { id: "odd", scores: (q) => oddness(q.options), margin: 0.6 },
  { id: "hub", scores: (q) => shared(q.options), margin: 1 },
  { id: "unhub", scores: (q) => shared(q.options)?.map((n) => -n) ?? null, margin: 1 },
  { id: "longest", scores: (q) => q.options.map((o) => o.trim().length), margin: 4 },
  { id: "shortest", scores: (q) => q.options.map((o) => -o.trim().length), margin: 4 },
];

const WITH_CLASS = new WeakMap<BridgeGrammar, readonly Solver[]>();

/**
 * The solvers for a bridge: every one in `SOLVERS`, and the class solver
 * («the pronoun among a place, a day and a negation») when the bridge has a
 * grammar to tell the classes by.
 */
export function solversFor(grammar: BridgeGrammar | undefined): readonly Solver[] {
  if (!grammar) return SOLVERS;
  const known = WITH_CLASS.get(grammar);
  if (known) return known;
  const made = [...SOLVERS, { id: "class", scores: (q: Choice) => classScores(q, grammar), margin: 1 }];
  WITH_CLASS.set(grammar, made);
  return made;
}

/** The share of a point a solver earns: 1/k when the answer is one of k tied bests. */
export function credit(scores: readonly number[], answer: number): number {
  const best = Math.max(...scores);
  const tied = scores.map((s, i) => (Math.abs(s - best) < 1e-9 ? i : -1)).filter((i) => i >= 0);
  return tied.includes(answer) ? 1 / tied.length : 0;
}

/** The option a solver picks decisively — ahead of every other by its margin — or -1. */
export function decisivePick(solver: Solver, q: Choice): number {
  const scores = solver.scores(q);
  if (!scores || scores.length < 2) return -1;
  const order = scores.map((s, i) => ({ s, i })).sort((a, b) => b.s - a.s);
  const margin = typeof solver.margin === "number" ? solver.margin : solver.margin(q);
  return order[0]!.s - order[1]!.s >= margin - 1e-9 ? order[0]!.i : -1;
}

/**
 * Why a question fails the standard, or an empty list when it meets it:
 * the solvers that answer it decisively, `left-over` when the answer is the
 * one option no solver would pick, and `filler` when a wrong option is not
 * the kind of meaning the answer is (word questions only; `allowed` names
 * the declared confusions, which may be another kind).
 */
export function failures(
  q: Choice,
  { filler = false, allowed = [], grammar, solvers = solversFor(grammar) }: { filler?: boolean; allowed?: readonly string[]; grammar?: BridgeGrammar; solvers?: readonly Solver[] } = {},
): string[] {
  const out: string[] = [];
  const picked = new Set<number>();
  for (const solver of solvers) {
    const at = decisivePick(solver, q);
    if (at === -1) continue;
    picked.add(at);
    if (at === q.answer) out.push(solver.id);
  }
  // Every option but the answer named by some solver: the answer is what is left.
  if (q.options.length > 2 && picked.size === q.options.length - 1 && !picked.has(q.answer)) out.push("left-over");
  if (filler && fillerOptions(q.options, q.answer, allowed, grammar).length > 0) out.push("filler");
  return out;
}

/** Whether a question meets the standard's third rule (and the second, for a word question). */
export function fair(q: Choice, options: { filler?: boolean; allowed?: readonly string[]; grammar?: BridgeGrammar } = {}): boolean {
  return failures(q, options).length === 0;
}

/** The standard's bound: no reader who knows no Zurich German beats chance by more than this, for any kind. */
export const BEATS_CHANCE_AT_MOST = 0.15;

/**
 * What `balance` aims for: below the bound, with room for a course that
 * grows between two runs of the audit.
 */
export const BALANCE_AIM = 0.1;

/**
 * The fewest questions of a kind the balancer leaves where it may: below
 * this, one question moves the kind's average by more than twice the aim, so
 * the average says which questions happened to be written, not that the kind
 * gives answers away. A small course (five word questions in its runs) lost
 * every one to it. Each question kept still meets the standard on its own
 * (`failures` held it before it reached the balance).
 */
export const BALANCE_FLOOR = Math.round(1 / (2 * BALANCE_AIM));

/** A question as the balancer keeps it: every solver's scores, computed once. */
export type Scored = { answer: number; options: number; scores: readonly (readonly number[] | null)[] };

export function scoredOf(q: Choice, solvers = SOLVERS): Scored {
  return { answer: q.answer, options: q.options.length, scores: solvers.map((s) => s.scores(q)) };
}

/**
 * ONE KIND AT A TIME: the questions to keep so that no solver beats chance
 * by more than `aim` over the kind.
 *
 * A single question can be answered by looks without being a giveaway — one
 * option has to be the longest — and dropping every question some solver
 * gets right leaves a bank whose answer is never the longest, which is a
 * giveaway of its own. So the decisive cases go first (`failures`), and then,
 * while a solver still beats chance over the whole kind, the question it
 * wins by the widest lead is dropped, one at a time. What is left holds every
 * solver near chance together. Deterministic: ties go by the order given.
 *
 * `scored` gives a question's scores, or null for one that is not a choice
 * (it is kept).
 *
 * `group`, when given, names what a question asks about (a line), and
 * `elsewhere` how many other ways that line is still asked outside this
 * kind. A question that is the last way its line is asked is dropped only
 * when no other question the solver wins is left: the bound is the same,
 * and fewer lines are left with nothing to ask.
 *
 * `floor`, when given, is how few questions dropping stops at
 * (`BALANCE_FLOOR`): the balance is a measure over many questions.
 */
export function balance<T>(
  items: readonly T[],
  scored: (item: T) => Scored | null,
  aim = BALANCE_AIM,
  { group, elsewhere, floor = 0 }: { group?: (item: T) => string; elsewhere?: (key: string) => number; floor?: number } = {},
): T[] {
  const all = items.map((item) => ({ item, s: scored(item) }));
  const live = all.filter((x) => x.s !== null) as { item: T; s: Scored }[];
  const keep = new Set(live.map((_, i) => i));
  const groups = group ? live.map(({ item }) => group(item)) : [];
  const solvers = live[0]?.s.scores.length ?? 0;
  /** Per question and solver: its credit, and how far the answer leads the best wrong option. */
  const credits = live.map(({ s }) => s.scores.map((sc) => (sc ? credit(sc, s.answer) : null)));
  const leads = live.map(({ s }) =>
    s.scores.map((sc) => {
      if (!sc) return 0;
      const wrong = Math.max(...sc.filter((_, i) => i !== s.answer));
      return sc[s.answer]! - wrong;
    }),
  );
  for (;;) {
    let worst = -1;
    let over = aim;
    const chance = [...keep].reduce((sum, i) => sum + 1 / live[i]!.s.options, 0) / Math.max(1, keep.size);
    for (let k = 0; k < solvers; k++) {
      let sum = 0;
      let n = 0;
      for (const i of keep) {
        const c = credits[i]![k];
        if (c === null || c === undefined) continue;
        sum += c;
        n += 1;
      }
      if (n === 0) continue;
      const beat = sum / n - chance;
      if (beat > over + 1e-9) {
        over = beat;
        worst = k;
      }
    }
    if (worst === -1 || keep.size <= floor) break;
    // How many questions of this kind are still kept per group.
    const left = new Map<string, number>();
    if (group) for (const i of keep) left.set(groups[i]!, (left.get(groups[i]!) ?? 0) + 1);
    const last = (i: number) => group !== undefined && (left.get(groups[i]!) ?? 0) <= 1 && (elsewhere?.(groups[i]!) ?? 0) === 0;
    let drop = -1;
    for (const i of keep) {
      if ((credits[i]![worst] ?? 0) <= 0) continue;
      if (drop === -1) {
        drop = i;
        continue;
      }
      const a = last(i);
      const b = last(drop);
      if (a !== b ? b : leads[i]![worst]! > leads[drop]![worst]!) drop = i;
    }
    if (drop === -1) break;
    keep.delete(drop);
  }
  const kept = new Set([...keep].map((i) => live[i]!.item));
  return all.filter((x) => x.s === null || kept.has(x.item)).map((x) => x.item);
}

/**
 * How good the wrong options are, 0 to 1: how close the answer's resemblance
 * to the prompt is to the wrong options' (the like/unlike readers get no
 * purchase), and whether they are the answer's kind of meaning. Read by
 * `hardness`.
 */
export function distractorQuality(q: Choice, grammar?: BridgeGrammar): number {
  const scores = q.prompt === null ? null : q.options.map((o) => resemblance(q.prompt!, o));
  const right = scores ? scores[q.answer]! : 0;
  const wrong = scores ? scores.filter((_, i) => i !== q.answer) : [];
  const even = scores && wrong.length > 0 ? 1 - Math.min(1, wrong.reduce((sum, s) => sum + Math.abs(s - right), 0) / wrong.length / 0.5) : 0.5;
  const kind = q.options.every((o) => solverWords(o).length <= 3) ? 1 - fillerOptions(q.options, q.answer, [], grammar).length / Math.max(1, q.options.length - 1) : 1;
  return Math.max(0, Math.min(1, 0.6 * even + 0.4 * kind));
}

// ---------------------------------------------------------------------------
// 4. Feedback that carries to the next sentence.
// ---------------------------------------------------------------------------

/** One course line, as the feedback quotes it. */
export type CourseLine = { target: string; bridge: string };

const wholeWord = (word: string) => new RegExp(`(?<![\\p{L}])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "iu");

/**
 * Whether a line's German shows a meaning: one of its cues as a whole word,
 * or, for a cue with a comma («, der»), as written.
 */
export function showsMeaning(bridge: string, cues: readonly string[]): boolean {
  const german = ` ${bridge.toLowerCase()} `;
  // A cue with a comma (", der": a relative clause) is matched as written, up to a word's end: ", wo" is not ", wohin".
  return cues.some((cue) => (cue.includes(",") ? new RegExp(`${cue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\p{L})`, "u").test(german) : wholeWord(cue).test(german)));
}

/**
 * Whether a line's German PROVES the meaning a word with two meanings is
 * taught in: it shows the taught meaning (`cues`) and not the other one
 * (`otherCues`). The one check every surface asks a homograph through — a
 * practice question's sentence, a run's word in its line, the feedback's
 * other lines.
 *
 * Reported live, 2026-12-03: «Ah, wo dänn?» was asked as «wo» = «der, die,
 * das (im Relativsatz)», because its German «Ah, wo denn?» has a comma
 * before «wo». The German says «wo», the other meaning; such a line is not
 * asked. The other meaning is matched as written mid-sentence, so the polite
 * «Sie» of «Könnten Sie … leiser sein?» is not taken for «sie» (she) — at
 * the start of a sentence, where German capitalises every word, in any case.
 */
export function provesMeaning(bridge: string, cues: readonly string[], otherCues: readonly string[] = []): boolean {
  if (!showsMeaning(bridge, cues)) return false;
  return !otherCues.some((cue) => {
    const escaped = cue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const inside = new RegExp(`(?<![\\p{L}])${escaped}(?![\\p{L}])`, "u");
    const first = new RegExp(`(?:^|[.!?]\\s+)${escaped}(?![\\p{L}])`, "iu");
    return inside.test(bridge) || first.test(bridge.trim());
  });
}

/**
 * The rule line a question's feedback shows, or none. A rule is shown only
 * where there is one: a sound rule, a false friend, a homograph and how its
 * line tells the two senses apart. A word that nothing in German leads to
 * (`word`) has no rule — «remember it in its sentence» was printed under
 * every such word, and teaches nothing (owner, 2026-12-03). Its feedback is
 * the meaning and the course's other lines with the word.
 */
export function ruleOf<L extends string>(lesson: { id: L; slots: Readonly<Record<string, string>> } | undefined): { id: L; slots: Readonly<Record<string, string>> } | undefined {
  return lesson && lesson.id !== "word" ? lesson : undefined;
}

// ---------------------------------------------------------------------------
// 5. The verdict: right, close, or wrong — with the reason.
// ---------------------------------------------------------------------------

/**
 * Why a look-alike option is not the line (`variety/lookalike.ts`): the word
 * changed, the word the line has, and what kind of change it is. `close` is
 * set where the changed word is Swiss German of another region (the pack's
 * `swissOrigins`): not a mistake in the dialect, only not the Zurich form.
 */
export type LookalikeNote = { wrong: string; right: string; kind: "standard" | "dialect" | "article"; origin?: string; noun?: string; close?: true };

export type Verdict = "right" | "close" | "wrong";

/**
 * The verdict on a chosen look-alike, the same in every place one is asked.
 *
 * Owner, 2026-12-03: «Häsch ghört? De Marco goht.» was marked plainly wrong.
 * Swiss German has no fixed spelling, and a form said in Bern is not a
 * mistake: choosing it is «close» — scheduled as a hard right, not a miss
 * (`scheduleAnswer`), and the note says where it is said and what Zurich
 * says. A word of the written standard («gehört» for «ghört») stays wrong.
 * House-style variants (`dispreferred`, `variant`) are never offered at all.
 */
export function lookalikeVerdict(
  q: { options: readonly string[]; answer: number; notes: readonly LookalikeNote[] },
  chose: number,
): { verdict: Verdict; note?: LookalikeNote } {
  if (chose === q.answer) return { verdict: "right" };
  const option = q.options[chose] ?? "";
  const line = q.options[q.answer] ?? "";
  const note = q.notes.find((n) => wholeWord(n.wrong).test(option) && !wholeWord(n.wrong).test(line));
  if (!note) return { verdict: "wrong" };
  return { verdict: note.close ? "close" : "wrong", note };
}

/**
 * Up to two OTHER course lines that say the word, for the feedback.
 *
 * For a homograph, one line where it means what it meant here (`cues`) and
 * one where it means the other thing (`otherCues`), so the learner sees the
 * two side by side: «Mir warted scho zäh Minute.» (wir) beside «Das isch mir
 * ächli z bünzlig.» (mir). Otherwise the two shortest other lines with the
 * word, the ones a learner reads at a glance. Never the line just asked.
 */
export function otherLines(
  word: string,
  lines: readonly CourseLine[],
  { not, cues, otherCues }: { not?: string; cues?: readonly string[]; otherCues?: readonly string[] } = {},
): { same: CourseLine[]; other: CourseLine[] } {
  const pattern = wholeWord(word);
  const seen = new Set<string>();
  const candidates = lines
    .filter((l) => pattern.test(l.target) && fold(l.target) !== fold(not ?? ""))
    .filter((l) => (seen.has(fold(l.target)) ? false : (seen.add(fold(l.target)), true)))
    .sort((a, b) => a.target.length - b.target.length || a.target.localeCompare(b.target));
  if (cues && otherCues) {
    const same = candidates.filter((l) => provesMeaning(l.bridge, cues, otherCues)).slice(0, 1);
    const other = candidates.filter((l) => provesMeaning(l.bridge, otherCues, cues)).slice(0, 1);
    return { same, other };
  }
  return { same: candidates.slice(0, 2), other: [] };
}
