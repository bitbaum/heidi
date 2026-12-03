import { check } from "./check.ts";
import type { VarietyPack, VarietyRule } from "./pack.ts";
import { resembles } from "../text/look-alike.ts";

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

const wordIn = (word: string, line: string) => new RegExp(`(?<![\\p{L}])${word}(?![\\p{L}])`, "iu").exec(line);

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
/**
 * Standard words a speaker of the variety may well say too, so they are never
 * offered as "certainly wrong". Leaving one out can only lose a wrong option,
 * never claim something false. «Tschüss» beside «Tschau»: flagged in review
 * on 2026-12-03, nothing in the pack says it is never said in Zurich.
 */
const SAID_TOO: ReadonlySet<string> = new Set(["tschüss"]);

function lexicon(pack: VarietyPack): (readonly [string, string])[] {
  const homographs = new Set(Object.keys(pack.homographs ?? {}).map((w) => w.toLowerCase()));
  const out = new Map<string, readonly [string, string]>();
  const add = (target: string, bridge: string) => {
    const t = target.trim();
    const b = bridge.trim();
    if (!ONE_WORD.test(t) || !ONE_WORD.test(b) || t.toLowerCase() === b.toLowerCase() || homographs.has(t.toLowerCase()) || SAID_TOO.has(b.toLowerCase())) return;
    out.set(`${t.toLowerCase()}>${b.toLowerCase()}`, [t, b]);
  };
  for (const entry of pack.vocabulary ?? []) {
    add(entry.target, entry.bridge);
    for (const form of entry.forms ?? []) add(form.target, form.bridge);
  }
  return [...out.values()];
}

/**
 * Variety words that stand for two DIFFERENT standard words: «bi» is «bin»
 * and «bei», «wänn» is «wann» and «wenn», «dänn» «dann» and «denn». Putting
 * one of the two back would say the wrong thing about which word the line
 * has, so neither is used. Inflections of one word («bstelle»: «bestelle»,
 * «bestellen») are one word, not two.
 */
function ambiguous(pack: VarietyPack): Set<string> {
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

/** Every look-alike of a line the course can make, each certainly wrong. */
export function lookalikes(line: string, pack: VarietyPack, context: LookalikeContext = {}): Lookalike[] {
  // Only a line the gate itself accepts has look-alikes: the right answer must be right.
  if (check(line, pack, "dispreferred").findings.length > 0) return [];
  const out: Lookalike[] = [];
  const seen = new Set<string>();
  const twoWords = ambiguous(pack);
  const push = (at: RegExpExecArray, to: string, kind: Lookalike["kind"], origin?: string) => {
    const made = line.slice(0, at.index) + to + line.slice(at.index + at[0].length);
    if (made === line || seen.has(made)) return;
    seen.add(made);
    out.push({ line: made, from: at[0].trim(), to: to.trim(), kind, ...(origin ? { origin } : {}) });
  };

  // 1. The pack's rules, read backwards, each refused by the gate.
  const rules: (readonly [VarietyRule, "standard" | "dialect"])[] = [
    ...(pack.leaks ?? []).map((rule) => [rule, "standard"] as const),
    ...pack.rules.filter((rule) => rule.severity !== "dispreferred" && rule.severity !== "variant").map((rule) => [rule, "dialect"] as const),
  ];
  for (const [rule, kind] of rules) {
    if (typeof rule.match !== "string" || !rule.suggest || !ONE_WORD.test(rule.suggest) || !ONE_WORD.test(rule.match)) continue;
    if (twoWords.has(rule.suggest.toLowerCase())) continue;
    const at = wordIn(rule.suggest, line);
    if (!at) continue;
    const to = withCaseOf(at[0], rule.match);
    const made = line.slice(0, at.index) + to + line.slice(at.index + at[0].length);
    // The gate must refuse it, or it is not a look-alike.
    if (check(made, pack, "dispreferred").findings.length === 0) continue;
    push(at, to, kind, rule.origin && kind === "dialect" ? rule.origin : undefined);
  }

  // 2. The course's own word pairs: one Zurich word in its standard form,
  //    where the course never writes that standard word in the variety.
  const written = context.written;
  if (written) {
    const shared = new Set((pack.sharedWithBridge ?? []).map((w) => w.toLowerCase()));
    for (const [target, bridge] of lexicon(pack)) {
      const lower = bridge.toLowerCase();
      if (bridge.length < 3 || written.has(lower) || shared.has(lower) || twoWords.has(target.toLowerCase())) continue;
      if (resembles(target, bridge) < COGNATE && !/en$/i.test(bridge)) continue;
      const at = wordIn(target, line);
      if (!at) continue;
      push(at, withCaseOf(at[0], bridge), "standard");
    }
  }

  // 3. An article the noun never takes (`NEVER`), right before a noun whose
  //    article the course declares.
  for (const entry of pack.vocabulary ?? []) {
    const wrong = entry.article ? NEVER[entry.article] : undefined;
    if (!wrong || !ONE_WORD.test(entry.target)) continue;
    const at = new RegExp(`(?<![\\p{L}])${entry.article} (?=${entry.target}(?![\\p{L}]))`, "iu").exec(line);
    if (!at) continue;
    push(at, `${withCaseOf(at[0], wrong)} `, "article");
  }
  return out;
}

/**
 * Two look-alikes to set beside the real line, of DIFFERENT kinds where the
 * line allows it, and on different words where it can.
 *
 * WHY DIFFERENT KINDS. Two wrong lines that each carry one word of German
 * make the real line the one that looks LEAST like the German — and a reader
 * who knows no Zurich German finds that out by the third question. A form
 * from elsewhere («Scheen») or a wrong article does not look more German, so
 * with one of those beside a standard word, neither "most like the German"
 * nor "least like it" finds the answer. Measured in `scripts/audit/options.ts`.
 *
 * Null when the line has fewer than two. Deterministic in `key`.
 */
export function lookalikePair(line: string, pack: VarietyPack, key: string, context: LookalikeContext = {}): [Lookalike, Lookalike] | null {
  const all = lookalikes(line, pack, context).sort((a, b) => hash(`${key}:${a.line}`) - hash(`${key}:${b.line}`));
  if (all.length < 2) return null;
  const first = all.find((l) => l.kind === "dialect") ?? all.find((l) => l.kind === "article") ?? all[0]!;
  const rest = all.filter((l) => l !== first);
  const second =
    rest.find((l) => l.kind !== first.kind && l.from.toLowerCase() !== first.from.toLowerCase()) ??
    rest.find((l) => l.kind !== first.kind) ??
    rest.find((l) => l.from.toLowerCase() !== first.from.toLowerCase()) ??
    rest[0]!;
  return [first, second];
}
