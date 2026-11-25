import { distance } from "../saved/patterns.ts";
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

/** Case and diacritics away: how near two words are is measured on this. */
function fold(w: string, spelling: Spelling): string {
  return lower(w.normalize("NFD").replace(/\p{M}/gu, ""), spelling);
}

function respelled(w: string, spelling: Spelling): string {
  return spelling.respellings.reduce((out, [from, to]) => out.replaceAll(from, to), w);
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
 * WITH ONE (`standardised`) only case is folded. A missing diacritic or a
 * doubled letter is then a different spelling of a language that has a right
 * one, and hiding it would hide the thing that learner came to fix.
 *
 * The respellings run before the diacritics go (so «ä» can become «e» and
 * not «a») and again after, for a letter that only appears once they have.
 */
export function spellingKey(w: string, spelling: Spelling): string {
  if (spelling.standardised) return lower(w.normalize("NFC"), spelling);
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
