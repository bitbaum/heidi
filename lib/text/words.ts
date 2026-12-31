/**
 * Whole-word matching, once, for a language written with umlauts.
 *
 * FIVE COPIES, THREE OF THEM BYTE-IDENTICAL. `saysWord` in
 * `lib/situations/display.ts`, `says` in `lib/domain/practice/kinds/pick.ts`
 * and `demonstrates` in `lib/domain/saved/example.ts` were the same two lines
 * under three names; `wordPattern` in `lib/variety/check.ts` and `blank` in
 * `lib/domain/practice/kinds/text.ts` were the same idea with their own
 * private `escape`.
 *
 * The copies were not accidental, which is the interesting part.
 * `display.ts` says so in its own comment — "Same pattern the variety gate
 * uses, and for the same reason" — so the author knew they were writing the
 * second one and wrote it anyway, because there was nowhere to put it. That
 * is what a missing module looks like from the inside. `text.ts` opens by
 * arguing that these operations belong "in one place" and then keeps a fifth
 * private escape.
 *
 * WHY `\p{L}` AND NOT `\w`. `\w` is `[A-Za-z0-9_]`. Half the words in this
 * language carry an umlaut, so a `\w` boundary treats «grüezi» as ending at
 * the «r» and matches the fragment inside a longer word. `si` matching inside
 * «isch» is the concrete failure every one of the five copies was written to
 * avoid.
 *
 * WHY CASE-INSENSITIVE. A word at the start of a sentence is the same word.
 * `text.ts` records the bug that proved it: `pick` located «Mir» in
 * «Mir händ …» case-insensitively, asked `blank` to remove it case-sensitively,
 * and shipped an item that claimed to have a gap while printing the answer.
 *
 * Pure, no DOM, no product types — so every layer can import it and a test can
 * call it directly.
 */
import { remembered } from "./memo.ts";

/**
 * A literal string, safe to paste into a pattern.
 *
 * Packs and vocabulary carry literal forms, not patterns. Without this a stray
 * `.` in a stored form matches any character, and a form containing `(` throws
 * at construction — on data a contributor typed, not on anything we control.
 */
export function escapeLiteral(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * A pattern matching `word` only where it stands as a whole word.
 *
 * `flags` is the caller's, because the callers genuinely differ: a test wants
 * one match and a replacement wants `g`. `i` and `u` are forced on — they are
 * the two decisions this module exists to make, and a caller that could turn
 * them off would be a caller that could reintroduce the «Mir» bug.
 */
export function wordPattern(word: string, flags = ""): RegExp {
  const forced = `iu${flags.replace(/[iu]/g, "")}`;
  return new RegExp(`(?<!\\p{L})${escapeLiteral(word)}(?!\\p{L})`, forced);
}

/**
 * Whether a whole-word search for `word` can find anything at all: its letters
 * are somewhere in the text. A plain look before the pattern runs, because
 * building a course asks this of tens of thousands of pairs and nearly all are
 * «no». `lowered` is the text in lower case, so a caller with many words
 * lowers it once.
 */
export const holdsLetters = (lowered: string, word: string): boolean => lowered.includes(word.toLowerCase());

/** The runs of letters a text is made of, in lower case. Kept for the lines of a course, not for a long text. */
const runsOf = remembered((text): ReadonlySet<string> => new Set(text.toLowerCase().match(/\p{L}+/gu) ?? []), { most: 10_000, longest: 400 });
const firstRun = remembered((word) => word.toLowerCase().match(/\p{L}+/u)?.[0] ?? null);

/**
 * The same look for a WHOLE word, and a sharper one: where the word stands
 * whole, its first run of letters is a whole run of the text. So a list with
 * a word each (a pack's thousands of rules) is asked through an index: only
 * what may stand in the text comes back, in the list's order, and whatever
 * has no word to look for always (2026-12-31: a course took ten seconds longer to build after it grew by
 * half, and the server answers nobody meanwhile).
 */
export function indexByWord<T>(items: readonly T[], wordOf: (item: T) => string | null): (text: string) => T[] {
  const byRun = new Map<string, number[]>();
  const always: number[] = [];
  items.forEach((item, at) => {
    const word = wordOf(item);
    const run = word === null ? null : firstRun(word);
    if (run === null) always.push(at);
    else byRun.set(run, [...(byRun.get(run) ?? []), at]);
  });
  return (text) => {
    const at = [...always];
    for (const run of runsOf(text)) for (const n of byRun.get(run) ?? []) at.push(n);
    return at.sort((a, b) => a - b).map((n) => items[n]!);
  };
}

/** One word of that look, for a caller with a single word to ask about. */
export function mayStandIn(text: string, word: string): boolean {
  const run = firstRun(word);
  return run === null ? holdsLetters(text.toLowerCase(), word) : runsOf(text).has(run);
}

// Kept per word: without `g` a pattern holds no state, and `replace` starts a `g` pattern at 0 every time.
const sayPattern = remembered((word) => wordPattern(word));
const everyPattern = remembered((word) => wordPattern(word, "g"));

/** Whether `sentence` actually says `word` — not merely contains its letters. */
export function saysWord(sentence: string, word: string): boolean {
  return mayStandIn(sentence, word) && sayPattern(word).test(sentence);
}

/** Replace every whole-word occurrence of `word`, for gapped exercises. */
export function replaceWord(sentence: string, word: string, with_: string): string {
  return mayStandIn(sentence, word) ? sentence.replace(everyPattern(word), with_) : sentence;
}

/** A word without the punctuation its tile carries: «bstelle?» is the word «bstelle». */
export function bare(word: string): string {
  return word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
}

/**
 * ONE TOKENISER FOR TARGET TEXT (scale audit step 3).
 *
 * The engine cut a course's lines into words with `split(/\s+/)`, which is a
 * word only in a script that puts spaces between words. A line of Chinese or
 * Japanese is one «word» that way, and a tile exercise gets one tile.
 *
 * `Intl.Segmenter` knows where words end in every script the platform knows,
 * spaces or not. A token is what a learner sees as one tile: a word with the
 * punctuation that touches it («da.», «D'Chatz», «z.B.»), so for a script with
 * spaces it is exactly the old whitespace split, and in a script without them
 * each word is its own token («我», «是», «学生。»).
 */
const SEGMENTERS = new Map<string, Intl.Segmenter>();

function segmenter(locale: string | undefined): Intl.Segmenter {
  const key = locale ?? "";
  let found = SEGMENTERS.get(key);
  if (!found) {
    found = new Intl.Segmenter(locale, { granularity: "word" });
    SEGMENTERS.set(key, found);
  }
  return found;
}

export function tokensOf(text: string, locale?: string): string[] {
  const out: string[] = [];
  let current = "";
  let endsInWord = false;
  for (const { segment, isWordLike } of segmenter(locale).segment(text)) {
    if (/^\s+$/u.test(segment)) {
      if (current) out.push(current);
      current = "";
      endsInWord = false;
      continue;
    }
    // Two words with no space between them (CJK): two tokens.
    if (isWordLike && endsInWord && current) {
      out.push(current);
      current = "";
    }
    current += segment;
    endsInWord = Boolean(isWordLike);
  }
  if (current) out.push(current);
  return out;
}
