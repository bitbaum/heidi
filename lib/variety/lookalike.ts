import { indexByWord, mayStandIn } from "../text/words.ts";
import { check } from "./check.ts";
import { bridgeGrammar, standardPairs, type VarietyPack, type VarietyRule } from "./pack.ts";
import { resembles } from "../text/look-alike.ts";
import { remembered } from "../text/memo.ts";

const NOTHING: ReadonlySet<string> = new Set();

/**
 * A line that LOOKS like the taught variety and is not: the same sentence
 * with one word in the written standard, in a neighbouring dialect, or with
 * an article its noun never takes.
 *
 * WHY. The promise of this product is the right dialect, and the mistake a
 * learner cannot see is a line that is almost it: «Das isch nicht guet» in a
 * Zurich message, or the Bernese «Scheen» for «Schön». Every exercise so far
 * asked what a line MEANS. None asked the learner to tell the variety from
 * its look-alikes, which is the skill they need the day they write a message
 * themselves, and the thing no general chatbot or course trains.
 *
 * NOTHING IS INVENTED, AND EVERY LOOK-ALIKE IS WRONG BY CONSTRUCTION. It is
 * made only from what the course already has:
 *
 *   1. a rule of the pack read backwards — where the pack says «nicht» in a
 *      Zurich line is Standard German and the Zurich word is «nöd», a line
 *      with «nöd» has the look-alike with «nicht»; where it says «scheen»
 *      belongs elsewhere, the look-alike with «scheen». The gate must REFUSE
 *      the result, or it is dropped. House-style rules (`dispreferred`,
 *      `variant`) are never used: they name forms real speakers say;
 *   2. the course's own word pairs (vocabulary and its forms): «mached» is
 *      «machen» in German, so «Was machen Sie beruflich?» — but only where
 *      the course never writes «machen» in a Zurich line itself;
 *   3. an article the noun can never take, by the gender the course gives it.
 *
 * No Zurich form is made here and no sound law is applied: a look-alike is
 * the real line with one word of German, of elsewhere, or a wrong article.
 *
 * One word changed per look-alike, so the three lines differ in exactly the
 * thing being learnt. Pure: a line and a pack in, lines out.
 */
export type Lookalike = {
  line: string;
  /** The word of the real line that was changed, and what it became. */
  from: string;
  to: string;
  /**
   * `standard`: a word of the written standard. `dialect`: a form the pack
   * places elsewhere, or does not write. `article`: an article the noun can
   * never take.
   */
  kind: "standard" | "dialect" | "article";
  /** Where the pack places the form («Bern», «Basel»), when its rule says. */
  origin?: string;
  /** For `article`: the noun that never takes it, so the reason can name it. */
  noun?: string;
  /** Where in the real line the changed word starts. */
  at?: number;
};

/**
 * What a look-alike may lean on beyond the pack's rules.
 *
 * `written`: every word the course writes in the variety (scenes, examples,
 * vocabulary), in lower case. A standard word the course itself writes in a
 * Zurich line («Glas», «Velo», «weiss») is not wrong in one, so it is never
 * offered as the wrong word. Without it, the course's word pairs are not used
 * and only the gate's own leaks make the standard side.
 */
export type LookalikeContext = { written?: ReadonlySet<string> };

const ONE_WORD = /^\p{L}+$/u;

function withCaseOf(original: string, replacement: string): string {
  const first = original.charAt(0);
  return first === first.toUpperCase() && first !== first.toLowerCase() ? replacement.charAt(0).toUpperCase() + replacement.slice(1) : replacement;
}

function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/** What is read off a whole pack, read once per pack: a pack does not change while the app runs. */
function perPack<V>(make: (pack: VarietyPack) => V): (pack: VarietyPack) => V {
  const kept = new WeakMap<VarietyPack, { value: V }>();
  return (pack) => {
    let found = kept.get(pack);
    if (!found) kept.set(pack, (found = { value: make(pack) }));
    return found.value;
  };
}

const wordInPattern = remembered((word) => new RegExp(`(?<![\\p{L}])${word}(?![\\p{L}])`, "iu"));
const wordIn = (word: string, line: string) => (mayStandIn(line, word) ? wordInPattern(word).exec(line) : null);

/** The words of some texts, lower case: what the course writes in the variety. */
export function writtenWords(texts: Iterable<string>): Set<string> {
  const out = new Set<string>();
  for (const text of texts) for (const w of text.toLowerCase().match(/\p{L}+/gu) ?? []) out.add(w);
  return out;
}

/**
 * The course's own word pairs, variety → standard: each vocabulary entry and
 * each of its forms, where both halves are one word and differ. A homograph
 * (`si`, `mir`) is left out: which word it is depends on the line.
 */

const lexicon = perPack(makeLexicon);
function makeLexicon(pack: VarietyPack): (readonly [string, string])[] {
  const homographs = new Set(Object.keys(pack.homographs ?? {}).map((w) => w.toLowerCase()));
  const saidToo = bridgeGrammar(pack)?.saidToo ?? NOTHING;
  const out = new Map<string, readonly [string, string]>();
  const add = (target: string, bridge: string) => {
    const t = target.trim();
    const b = bridge.trim();
    if (!ONE_WORD.test(t) || !ONE_WORD.test(b) || t.toLowerCase() === b.toLowerCase() || homographs.has(t.toLowerCase()) || saidToo.has(b.toLowerCase())) return;
    out.set(`${t.toLowerCase()}>${b.toLowerCase()}`, [t, b]);
  };
  for (const entry of pack.vocabulary ?? []) {
    add(entry.target, entry.bridge);
    for (const form of entry.forms ?? []) add(form.target, form.bridge);
  }
  return [...out.values()];
}

/**
 * The pairs a look-alike may be made from, whatever the line: decided once per
 * pack. It was decided again for every line of the course, a third of the time
 * the first visitor after a release waited (2026-12-24).
 */
const usablePairs = perPack((pack: VarietyPack) => {
  const shared = new Set((pack.sharedWithBridge ?? []).map((w) => w.toLowerCase()));
  const twoWords = ambiguous(pack);
  return lexicon(pack).filter(
    ([target, bridge]) => bridge.length >= 3 && !shared.has(bridge.toLowerCase()) && !twoWords.has(target.toLowerCase()) && (resembles(target, bridge) >= COGNATE || /en$/i.test(bridge)),
  );
});

/**
 * Variety words that stand for two DIFFERENT standard words: «bi» is «bin»
 * and «bei», «wänn» is «wann» and «wenn», «dänn» «dann» and «denn». Putting
 * one of the two back would say the wrong thing about which word the line
 * has, so neither is used. Inflections of one word («bstelle»: «bestelle»,
 * «bestellen») are one word, not two.
 */
const ambiguous = perPack(makeAmbiguous);
function makeAmbiguous(pack: VarietyPack): ReadonlySet<string> {
  const means = new Map<string, Set<string>>();
  const note = (variety: string, standard: string) => {
    if (!ONE_WORD.test(variety) || !ONE_WORD.test(standard)) return;
    const key = variety.toLowerCase();
    means.set(key, (means.get(key) ?? new Set()).add(standard.toLowerCase()));
  };
  for (const rule of pack.leaks ?? []) if (typeof rule.match === "string" && rule.suggest) note(rule.suggest, rule.match);
  for (const entry of pack.vocabulary ?? []) {
    note(entry.target, entry.bridge);
    for (const form of entry.forms ?? []) note(form.target, form.bridge);
  }
  const out = new Set<string>();
  for (const [word, set] of means) {
    const all = [...set];
    if (all.some((a) => all.some((b) => a !== b && !a.startsWith(b) && !b.startsWith(a)))) out.add(word);
  }
  return out;
}

/**
 * A course pair says the two words MEAN the same; it does not say the
 * standard one is never said in the variety («Danke» beside «Merci»). It is
 * used only where the standard word is the same word in its standard shape
 * (a cognate, `resembles`), or ends in the «-en» the variety drops.
 */
const COGNATE = 0.4;

/**
 * The article a noun can never take, whatever its case or number, keyed by
 * the article the course gives it. A feminine noun (`d`) never takes «s»; a
 * masculine one (`de`) never takes «s». «de» before a feminine noun is the
 * dative and «d» before a masculine one the plural, so neither is certain;
 * a neuter noun has no certainly-wrong article at all, for the same reason.
 */
const NEVER: Readonly<Record<string, string>> = { d: "s", de: "s" };

/** The pack's one-word rules, each found by the word it suggests: read backwards, that is the word of the line. */
const backwards = perPack((pack: VarietyPack) => {
  const of = (rule: VarietyRule, kind: "standard" | "dialect") => (typeof rule.match === "string" && rule.suggest && ONE_WORD.test(rule.suggest) && ONE_WORD.test(rule.match) ? [{ rule, kind, match: rule.match, suggest: rule.suggest }] : []);
  const rules = [
    ...(pack.leaks ?? []).flatMap((rule) => of(rule, "standard")),
    ...pack.rules.filter((rule) => rule.severity !== "dispreferred" && rule.severity !== "variant").flatMap((rule) => of(rule, "dialect")),
  ];
  return indexByWord(rules, (rule) => rule.suggest);
});
const pairsIn = perPack((pack: VarietyPack) => indexByWord(usablePairs(pack), ([target]) => target));

/** Every look-alike of a line the course can make, each certainly wrong. */
export function lookalikes(line: string, pack: VarietyPack, context: LookalikeContext = {}): Lookalike[] {
  // Only a line the gate itself accepts has look-alikes: the right answer must be right.
  if (check(line, pack, "dispreferred").findings.length > 0) return [];
  const out: Lookalike[] = [];
  const seen = new Set<string>();
  const twoWords = ambiguous(pack);
  const push = (at: RegExpExecArray, to: string, kind: Lookalike["kind"], origin?: string, noun?: string) => {
    const made = line.slice(0, at.index) + to + line.slice(at.index + at[0].length);
    if (made === line || seen.has(made)) return;
    seen.add(made);
    out.push({ line: made, from: at[0].trim(), to: to.trim(), kind, ...(origin ? { origin } : {}), ...(noun ? { noun } : {}), at: at.index });
  };

  // 1. The pack's rules, read backwards, each refused by the gate.
  for (const { rule, kind, match, suggest } of backwards(pack)(line)) {
    if (twoWords.has(suggest.toLowerCase())) continue;
    const at = wordIn(suggest, line);
    if (!at) continue;
    const to = withCaseOf(at[0], match);
    const made = line.slice(0, at.index) + to + line.slice(at.index + at[0].length);
    // The gate must refuse it, or it is not a look-alike.
    if (check(made, pack, "dispreferred").findings.length === 0) continue;
    push(at, to, kind, rule.origin && kind === "dialect" ? rule.origin : undefined);
  }

  // 2. The course's own word pairs: one Zurich word in its standard form,
  //    where the course never writes that standard word in the variety.
  //    Only where the pairs' other half IS a standard of the language: a
  //    course from zero glosses in English, and «Jau hai fever.» planted an
  //    English word for the learner to find (77 such questions, 2026-12-16).
  const written = standardPairs(pack) ? context.written : undefined;
  if (written) {
    for (const [target, bridge] of pairsIn(pack)(line)) {
      if (written.has(bridge.toLowerCase())) continue;
      const at = wordIn(target, line);
      if (!at) continue;
      push(at, withCaseOf(at[0], bridge), "standard");
    }
  }

  // 3. An article the noun never takes (`NEVER`), right before a noun whose
  //    article the course declares.
  for (const entry of pack.vocabulary ?? []) {
    const wrong = entry.article ? NEVER[entry.article] : undefined;
    if (!wrong || !ONE_WORD.test(entry.target) || !mayStandIn(line, entry.target)) continue;
    const at = new RegExp(`(?<![\\p{L}])${entry.article} (?=${entry.target}(?![\\p{L}]))`, "iu").exec(line);
    if (!at) continue;
    push(at, `${withCaseOf(at[0], wrong)} `, "article", undefined, entry.target);
  }
  return out;
}

/**
 * Two look-alikes to set beside the real line.
 *
 * ON THE SAME WORD WHERE THE LINE ALLOWS IT. Measured on 2026-12-16: when
 * each look-alike changed a DIFFERENT word, the real line was the one that
 * shared the most words with the other two (it is the only one with both
 * words intact), and a reader who knows no Zurich German found it 192 times
 * in 205 by that alone (the `hub` solver, `questions/standard.ts`). Two
 * wrong forms of the same word leave every option sharing the same words
 * with the others, so only knowing the word tells them apart.
 *
 * Of different kinds where it can, as before: a form from elsewhere
 * («Scheen») or a wrong article does not look more German, so neither "most
 * like the German" nor "least like it" finds the answer.
 *
 * Where no word has two look-alikes, the second option carries BOTH changes
 * (the first one's, and its own on another word). Then the option that
 * shares the most with the others is the first look-alike, not the line,
 * and the line and the doubly changed one tie on the rest.
 *
 * Null when the line has fewer than two. Deterministic in `key`.
 */
export function lookalikePair(line: string, pack: VarietyPack, key: string, context: LookalikeContext = {}): [Lookalike, Lookalike] | null {
  return lookalikePairs(line, pack, key, context)[0] ?? null;
}

/**
 * Every set of look-alikes a question could offer beside the line, best
 * first. Two forms of the same word (of different kinds first). Then, where
 * the changes fall on different words, FOUR options: the line, one change,
 * the other, and both. Each option then shares exactly as many words with
 * the other three, so counting shared words finds nothing (the hub, above),
 * and every word must be known to choose. A line, one change and both
 * changes alone would leave the line and the double change tied for the
 * fewest, one in two, too far above one in three (`BALANCE_AIM`).
 * The caller takes the first that meets the standard. Deterministic in `key`.
 */
export function lookalikeSets(line: string, pack: VarietyPack, key: string, context: LookalikeContext = {}): Lookalike[][] {
  const all = lookalikes(line, pack, context).sort((a, b) => hash(`${key}:${a.line}`) - hash(`${key}:${b.line}`));
  if (all.length < 2) return [];
  const same: [Lookalike, Lookalike][] = [];
  for (const a of all) for (const b of all) if (a !== b && a.at === b.at && a.to.toLowerCase() !== b.to.toLowerCase()) same.push([a, b]);
  same.sort(([a, b], [c, d]) => Number(c.kind !== d.kind) - Number(a.kind !== b.kind));
  const four: Lookalike[][] = [];
  all.forEach((first, i) =>
    all.forEach((other, j) => {
      if (j <= i || first.at === undefined || other.at === undefined || first.at === other.at || overlaps(first, other)) return;
      four.push([first, other, { ...other, line: both(line, first, other) }]);
    }),
  );
  four.sort((x, y) => Number(y[0]!.kind !== y[1]!.kind) - Number(x[0]!.kind !== x[1]!.kind));
  return [...same, ...four];
}

/** The first two of `lookalikeSets` that are two forms of one word, or of two words, as a pair. */
export function lookalikePairs(line: string, pack: VarietyPack, key: string, context: LookalikeContext = {}): [Lookalike, Lookalike][] {
  return lookalikeSets(line, pack, key, context).map((set) => [set[0]!, set[1]!] as [Lookalike, Lookalike]);
}

/** Whether two changes touch the same letters of the line. */
function overlaps(a: Lookalike, b: Lookalike): boolean {
  const end = (l: Lookalike) => l.at! + l.from.length;
  return a.at! < end(b) && b.at! < end(a);
}

/** The line with both changes made, the later one first so the earlier index still holds. */
function both(line: string, a: Lookalike, b: Lookalike): string {
  const [late, early] = a.at! > b.at! ? [a, b] : [b, a];
  const once = line.slice(0, late.at!) + withCaseOf(line.slice(late.at!, late.at! + late.from.length), late.to) + line.slice(late.at! + late.from.length);
  return once.slice(0, early.at!) + withCaseOf(once.slice(early.at!, early.at! + early.from.length), early.to) + once.slice(early.at! + early.from.length);
}
