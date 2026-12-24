import { remembered } from "./memo.ts";

/**
 * How much two words or lines look alike, 0 to 1: shared letter pairs
 * (Dice), with case, accents and umlauts folded.
 *
 * What a reader who knows no Zurich German goes by, and so what a fair set
 * of options has to even out: «Regierig» looks like «Regierung», «Sunntig»
 * like «Sonntag». Every question builder that chooses wrong options measures
 * them with this, and `scripts/audit/options.ts` measures the questions.
 */
export function lookAlike(a: string, b: string): number {
  return lookAlikeRaw(fold(a), fold(b));
}

/**
 * Case and accents away, SCRIPT BY SCRIPT. On Latin letters the accents and
 * umlauts go and only a–z is kept, as it always was («Sunntig», «Sonntag»).
 * Every other script keeps its letters: this deleted them, so two Ukrainian
 * or Japanese words both folded to "" and looked identical. A mark on a
 * letter of another script is part of the letter («й» is not «и», «が» is
 * not «か») and stays.
 */
export const fold = remembered((s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/(\p{Script=Latin})[\u0300-\u036f]+/gu, "$1")
    .normalize("NFC")
    .replace(/[^\p{L}]/gu, "")
    .replace(/(?=\p{Script=Latin})[^a-z]/gu, ""),
);

/**
 * The consonants of a word, as a reader who skims for them sees it: folded,
 * vowels out, «ch» as «k», doubles as one, and a final «n» dropped.
 *
 * NOT A SOUND LAW, AND NOTHING IS WRITTEN WITH IT. It only measures. Letter
 * pairs alone say «gah» and «gehen» share nothing, which is not what a German
 * reader sees: g-h and g-h-n, the answer on sight (owner's phone, 2026-12-03:
 * "gah: zahlen / erzählen / fahren / gehen"). The same for «säge» (sagen),
 * «ässe» (essen), «Wuche» (Woche).
 */
export function skeleton(word: string): string {
  return foldedSkeleton(fold(word));
}

const foldedSkeleton = remembered((word) => {
  const bare = word.replace(/ch/g, "k").replace(/[aeiouy]/g, "").replace(/(.)\1+/g, "$1");
  return bare.length > 1 ? bare.replace(/n$/, "") : bare;
});

/**
 * How much a word looks like another to a reader who knows the second and
 * not the first: the more of letter pairs and consonant skeletons. One-word
 * texts only make sense here; a sentence is measured with `lookAlike`.
 */
/** What two short words with one consonant and the same start count as: a cognate, not a twin. */
const COGNATE_BONES = 0.8;

/** What a comparison reads off one word: folded, its skeleton, and the letter pairs of both. Kept per word. */
const shapeOf = remembered((word) => {
  const folded = fold(word);
  const bones = foldedSkeleton(folded);
  return { folded, bones, pairs: pairsOf(folded), bonePairs: pairsOf(bones) };
});

export function resembles(a: string, b: string): number {
  const one = shapeOf(a);
  const other = shapeOf(b);
  const { folded: left, bones: x } = one;
  const { folded: right, bones: y } = other;
  // A one-letter skeleton says little: «öb», «bin» and «be» all reduce to
  // «b». Scored as twins, a short option tied with the German word and the
  // «looks like the German» reader was not decisive (`pick:wil:1`,
  // `pick:chrank:0`; 2026-12-16). It counts only for two words that also
  // start alike and are about as long («nöi», «neu»).
  const short = x.length < 2 || y.length < 2;
  const bones = short ? (x === y && x.length === 1 && left[0] === right[0] && Math.abs(left.length - right.length) <= 1 ? COGNATE_BONES : 0) : x === y ? 1 : dice(one.bonePairs, other.bonePairs);
  return Math.max(left.length > 1 && left === right ? 1 : dice(one.pairs, other.pairs), bones);
}

/** Dice over letter pairs of two already-folded strings. */
function lookAlikeRaw(a: string, b: string): number {
  if (a.length < 2 || b.length < 2) return 0;
  return a === b ? 1 : dice(pairsOf(a), pairsOf(b));
}

/** The letter pairs of a text, each as one number, in order of size: what `dice` walks. */
function pairsOf(text: string): Float64Array {
  const pairs = new Float64Array(Math.max(0, text.length - 1));
  for (let i = 0; i < pairs.length; i++) pairs[i] = text.charCodeAt(i) * 65536 + text.charCodeAt(i + 1);
  return pairs.sort();
}

/**
 * Twice the shared pairs over all pairs, a repeated pair counted as often as
 * both have it. Two sorted lists walked side by side: a course compares its
 * words millions of times, and a map per comparison was half of its build.
 */
function dice(a: Float64Array, b: Float64Array): number {
  if (a.length === 0 || b.length === 0) return 0;
  let shared = 0;
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    const left = a[i]!;
    const right = b[j]!;
    if (left === right) {
      shared++;
      i++;
      j++;
    } else if (left < right) i++;
    else j++;
  }
  return (2 * shared) / (a.length + b.length);
}
