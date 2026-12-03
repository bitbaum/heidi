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

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");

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
  const bare = fold(word).replace(/ch/g, "k").replace(/[aeiouy]/g, "").replace(/(.)\1+/g, "$1");
  return bare.length > 1 ? bare.replace(/n$/, "") : bare;
}

/**
 * How much a word looks like another to a reader who knows the second and
 * not the first: the more of letter pairs and consonant skeletons. One-word
 * texts only make sense here; a sentence is measured with `lookAlike`.
 */
export function resembles(a: string, b: string): number {
  const x = skeleton(a);
  const y = skeleton(b);
  const bones = x.length === 0 || y.length === 0 ? 0 : x === y ? 1 : x.length < 2 || y.length < 2 ? 0 : lookAlikeRaw(x, y);
  return Math.max(lookAlike(a, b), bones);
}

/** Dice over letter pairs of two already-folded strings. */
function lookAlikeRaw(a: string, b: string): number {
  const pairs = (s: string) => Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => s.slice(i, i + 2));
  const left = pairs(a);
  const right = pairs(b);
  if (left.length === 0 || right.length === 0) return 0;
  const total = left.length + right.length;
  let shared = 0;
  for (const pair of left) {
    const at = right.indexOf(pair);
    if (at >= 0) {
      shared++;
      right.splice(at, 1);
    }
  }
  return (2 * shared) / total;
}
