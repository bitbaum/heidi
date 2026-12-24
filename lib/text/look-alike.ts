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

export function resembles(a: string, b: string): number {
  const left = fold(a);
  const right = fold(b);
  const x = foldedSkeleton(left);
  const y = foldedSkeleton(right);
  // A one-letter skeleton says little: «öb», «bin» and «be» all reduce to
  // «b». Scored as twins, a short option tied with the German word and the
  // «looks like the German» reader was not decisive (`pick:wil:1`,
  // `pick:chrank:0`; 2026-12-16). It counts only for two words that also
  // start alike and are about as long («nöi», «neu»).
  const short = x.length < 2 || y.length < 2;
  const bones = short ? (x === y && x.length === 1 && left[0] === right[0] && Math.abs(left.length - right.length) <= 1 ? COGNATE_BONES : 0) : x === y ? 1 : lookAlikeRaw(x, y);
  return Math.max(lookAlikeRaw(left, right), bones);
}

/** Dice over letter pairs of two already-folded strings. */
function lookAlikeRaw(a: string, b: string): number {
  if (a.length < 2 || b.length < 2) return 0;
  if (a === b) return 1;

  const counts = new Map<string, number>();
  for (let i = 0; i < b.length - 1; i++) {
    const pair = b.slice(i, i + 2);
    counts.set(pair, (counts.get(pair) ?? 0) + 1);
  }

  let shared = 0;
  for (let i = 0; i < a.length - 1; i++) {
    const pair = a.slice(i, i + 2);
    const count = counts.get(pair) ?? 0;
    if (count > 0) {
      shared++;
      counts.set(pair, count - 1);
    }
  }
  return (2 * shared) / (a.length + b.length - 2);
}
