import { distance } from "../saved/patterns.ts";
import { remembered } from "../../text/memo.ts";
import type { Spelling } from "../../variety/pack.ts";

/**
 * Which words of the pack's line are missing from what the learner typed, and
 * which were typed as a different form rather than a different spelling.
 *
 * NOT A SPELLING CHECK for a variety without a standard spelling, and it must
 * never become one. §6: such a variety has no official orthography, so this
 * product never tells anybody their spelling is wrong — and a word-level
 * comparison is the easiest way to break that promise by accident, because
 * «Ebe» and «Äbe» are different strings. Whether there IS a standard, and
 * which spellings are the same word, is the pack's to say (`Spelling`).
 *
 * So two words count as the same word when they are close: case and
 * diacritics folded away, then within a small edit distance scaled to the
 * word's length. «Ebe» against «Äbe» is one edit — the same word. What is
 * left is what was genuinely not there: the reporter wrote «Ebe, das han ich
 * gmeint» against «Äbe, gnau das han ich gmeint», was told only that spelling
 * is free, and was never shown that «gnau» was missing. That is content, not
 * spelling, and the learner is entitled to see it.
 *
 * Reuses `distance` from `lib/domain/saved/patterns.ts` rather than a second
 * edit-distance function.
 */
/**
 * Letters only: an apostrophe separates words. «D'Chatz» is the article and
 * the noun, and read as one word it made «Chatz» look missing from an answer
 * that had it.
 */
const WORD = /\p{L}+/gu;

function lower(w: string, spelling: Spelling): string {
  return w.toLocaleLowerCase(spelling.locale);
}

/**
 * Case and diacritics away: how near two words are is measured on this.
 * Only a Latin letter's marks: in kana or Cyrillic the mark is part of the
 * letter («が» is not «か», «й» is not «и»), and stripping it made two
 * different words one.
 */
function fold(w: string, spelling: Spelling): string {
  return lower(w.normalize("NFD").replace(/(\p{Script=Latin})\p{M}+/gu, "$1").normalize("NFC"), spelling);
}

function respelled(w: string, spelling: Spelling): string {
  return spelling.respellings.reduce((out, [from, to]) => out.replaceAll(from, to), w);
}

const patternOf = remembered((source) => new RegExp(source, "u"), { longest: 1000 });

/**
 * A lower-case word of the language's other written standard as this course
 * writes it («organise» → «organize»); any other word unchanged. The pack
 * lists them (`Orthography.otherStandard`).
 */
export function inOwnStandard(word: string, spelling: Spelling): string {
  return (spelling.otherStandard ?? []).reduce((out, [pattern, ours]) => out.replace(patternOf(pattern), ours), word);
}

/**
 * The same word written another way collapses to one key.
 *
 * WITHOUT A STANDARD SPELLING that is a wide net, and it has to be: the
 * pack's own respellings («Äbe»/«Ebe», «sch»/«sh»), diacritics, doubled
 * letters («gsii»/«gsi»). What still differs after this is a different vowel
 * or a missing ending — «schlof» against «schlaft» — which is a different
 * FORM, and the learner asked to be shown those.
 *
 * WITH ONE (`standardised`) only case is folded, and the language's other
 * standard where the pack lists one (`inOwnStandard`). A missing diacritic or a
 * doubled letter is then a different spelling of a language that has a right
 * one, and hiding it would hide the thing that learner came to fix.
 *
 * The respellings run before the diacritics go (so «ä» can become «e» and
 * not «a») and again after, for a letter that only appears once they have.
 */
export function spellingKey(w: string, spelling: Spelling): string {
  if (spelling.standardised) return inOwnStandard(lower(w.normalize("NFC"), spelling), spelling);
  return respelled(fold(respelled(lower(w, spelling), spelling), spelling), spelling).replace(/(.)\1+/g, "$1");
}

/** How far apart two words may be and still be one word spelled two ways. */
function tolerance(word: string): number {
  return Math.max(1, Math.floor(word.length / 3));
}

export interface WordComparison {
  /** Words of the pack's line that nothing typed comes near. */
  missing: string[];
  /** Words typed close to one of the pack's but not just respelled: [typed, pack]. */
  differs: [string, string][];
}

export function compareWords(typed: string, target: string, spelling: Spelling): WordComparison {
  const mine = typed.match(WORD) ?? [];
  if (mine.length === 0) return { missing: [], differs: [] };
  const key = (w: string) => spellingKey(w, spelling);
  const keys = mine.map(key);
  const folded = mine.map((w) => fold(w, spelling));
  const out: WordComparison = { missing: [], differs: [] };
  const words = target.match(WORD) ?? [];
  // A typed word that IS one of the pack's words is spoken for. Without this,
  // «Das Billett gilt nid für drü Zone» against «… gilt nur für zwei Zone»
  // offered «für – nur»: the «für» that matched «für» was reused as the near
  // partner of «nur», and the learner was shown a difference that is not one.
  const targetKeys = new Set(words.map(key));
  const claimed = new Set<number>();
  const seen = new Set<string>();
  for (const word of words) {
    const f = fold(word, spelling);
    if (f.length < 2 || seen.has(f)) continue;
    seen.add(f);
    if (keys.includes(key(word))) continue;
    const near = folded.findIndex(
      (m, i) => !claimed.has(i) && !targetKeys.has(keys[i]) && distance(m, f) <= tolerance(f),
    );
    if (near < 0) out.missing.push(word);
    else {
      claimed.add(near);
      out.differs.push([mine[near], word]);
    }
  }
  return out;
}

export function missingWords(typed: string, target: string, spelling: Spelling): string[] {
  return compareWords(typed, target, spelling).missing;
}

/**
 * WHAT A TYPED ANSWER IS, next to the line it is compared with — so the
 * screen can say whether it counts instead of leaving two strings side by
 * side. The owner, 2026-11-25: after «Gärn, s'wär schön» against «Gern, das
 * wär schön.» "it was unclear whether it was right".
 *
 *   `none`      nothing was typed;
 *   `same`      the same words, letter for letter (case and punctuation aside);
 *   `spelling`  every word is there and only the spelling differs — which
 *               this variety allows (§6), so it COUNTS, and the screen says so;
 *   `differs`   a word is missing or is a different form. The learner
 *               decides; the screen marks which words.
 *
 * Never "wrong": nothing here can prove a typed dialect answer wrong.
 */
export type SelfVerdict = "none" | "same" | "spelling" | "differs";

export function selfVerdict(typed: string, target: string, spelling: Spelling): SelfVerdict {
  const mine = typed.match(WORD) ?? [];
  if (mine.length === 0) return "none";
  const words = target.match(WORD) ?? [];
  const plain = (list: readonly string[]) => list.map((w) => lower(w.normalize("NFC"), spelling)).join(" ");
  if (plain(mine) === plain(words)) return "same";
  const { missing, differs } = compareWords(typed, target, spelling);
  return missing.length === 0 && differs.length === 0 ? "spelling" : "differs";
}

/**
 * THE COURSE'S VERDICT ON A TYPED LINE, for a question asked on Hard
 * (`courseJudges`). G, 2026-12-05: "the difficult ones should actually be
 * difficult." On Hard a near miss was set beside the answer and the learner
 * marked it themselves (QA on 9f8de40: «Compare the marked words and decide
 * for yourself», I had it / Not yet), so a wrong verb form could be waved
 * through by the person who got it wrong.
 *
 * Right: the same words in the same order, where «the same» is the variety's
 * own listed variants (`spellingKey`: the pack's respellings, diacritics,
 * doubled letters, case) and punctuation. Anything else — a missing word, an
 * extra one, another form («schlof» for «schlaft»), another order — is wrong,
 * and the screen shows the course's line. `selfVerdict` is unchanged for the
 * lower levels, where the learner still decides.
 */
export function matchingTypedAnswer(typed: string, answers: readonly string[], spelling: Spelling): string | undefined {
  const keys = (line: string) => (line.match(WORD) ?? []).map((w) => spellingKey(w, spelling)).join(" ");
  const mine = keys(typed);
  return mine ? answers.find((answer) => mine === keys(answer)) : undefined;
}

export function typedVerdict(typed: string, target: string, spelling: Spelling): "right" | "wrong" {
  return matchingTypedAnswer(typed, [target], spelling) ? "right" : "wrong";
}

/**
 * The target line cut into pieces, each saying whether it is one of the words
 * the typed answer lacks or has in another form — so only what differs is
 * marked, and the rest of the line stays quiet.
 */
export function markDiffering(target: string, comparison: WordComparison): { text: string; marked: boolean }[] {
  const off = new Set([...comparison.missing, ...comparison.differs.map(([, word]) => word)]);
  const out: { text: string; marked: boolean }[] = [];
  let last = 0;
  for (const match of target.matchAll(WORD)) {
    const at = match.index;
    if (at > last) out.push({ text: target.slice(last, at), marked: false });
    out.push({ text: match[0], marked: off.has(match[0]) });
    last = at + match[0].length;
  }
  if (last < target.length) out.push({ text: target.slice(last), marked: false });
  return out;
}
