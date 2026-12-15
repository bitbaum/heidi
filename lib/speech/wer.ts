/**
 * Word error rate: how far a recogniser's transcript is from a transcript a
 * person wrote and somebody reviewed (S01/S02).
 *
 *   WER = (substitutions + deletions + insertions) / words in the reference
 *
 * the word-level Levenshtein distance, the standard definition. Over a set of
 * clips it is the edits summed over the reference words summed (`corpusWer`),
 * never the mean of per-clip rates: a two-word clip would otherwise weigh as
 * much as a forty-word one.
 *
 * NORMALISED BEFORE COUNTING, and only in ways that are not the recogniser's
 * to get right: case, punctuation and spacing. Spelling is NOT folded — Zurich
 * German has no official spelling, so «nöd» against «nööd» counts as a
 * substitution here, and a reader of the figure must know that (the harness
 * prints it beside every number). Pure; no I/O.
 */

export type WerCount = {
  substitutions: number;
  deletions: number;
  insertions: number;
  /** Words in the reference. */
  words: number;
};

/** Lowercased, punctuation dropped (letters, digits and inner apostrophes kept), spaces folded, NFC. */
export function werWords(text: string): string[] {
  return text
    .normalize("NFC")
    .toLocaleLowerCase("de-CH")
    .replace(/[’`´]/g, "'")
    .replace(/[^\p{L}\p{N}'\s-]+/gu, " ")
    .replace(/(^|\s)['-]+|['-]+(?=\s|$)/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** The edits that turn the reference into the hypothesis, by kind. */
export function werCount(reference: string, hypothesis: string): WerCount {
  const ref = werWords(reference);
  const hyp = werWords(hypothesis);
  type Cell = { cost: number; s: number; d: number; i: number };
  let prev: Cell[] = Array.from({ length: hyp.length + 1 }, (_, j) => ({ cost: j, s: 0, d: 0, i: j }));
  for (let r = 1; r <= ref.length; r++) {
    const row: Cell[] = [{ cost: r, s: 0, d: r, i: 0 }];
    for (let h = 1; h <= hyp.length; h++) {
      const same = ref[r - 1] === hyp[h - 1];
      const diag = prev[h - 1]!;
      const up = prev[h]!;
      const left = row[h - 1]!;
      // Ties prefer a match/substitution, then a deletion, then an insertion: a fixed order, so the split is reproducible.
      const options: Cell[] = [
        { cost: diag.cost + (same ? 0 : 1), s: diag.s + (same ? 0 : 1), d: diag.d, i: diag.i },
        { cost: up.cost + 1, s: up.s, d: up.d + 1, i: up.i },
        { cost: left.cost + 1, s: left.s, d: left.d, i: left.i + 1 },
      ];
      row.push(options.reduce((best, o) => (o.cost < best.cost ? o : best)));
    }
    prev = row;
  }
  const end = prev[hyp.length]!;
  return { substitutions: end.s, deletions: end.d, insertions: end.i, words: ref.length };
}

/** One clip's rate, in percent, one decimal. A reference with no words has no rate (null). */
export function wer(reference: string, hypothesis: string): number | null {
  return rateOf(werCount(reference, hypothesis));
}

/** Rate of summed counts, in percent, one decimal; null when nothing was referenced. */
export function rateOf(count: WerCount): number | null {
  if (count.words === 0) return null;
  return Math.round(((count.substitutions + count.deletions + count.insertions) / count.words) * 1000) / 10;
}

/** Many clips: the edits summed over the reference words summed. */
export function corpusWer(counts: readonly WerCount[]): number | null {
  return rateOf(
    counts.reduce((sum, c) => ({ substitutions: sum.substitutions + c.substitutions, deletions: sum.deletions + c.deletions, insertions: sum.insertions + c.insertions, words: sum.words + c.words }), {
      substitutions: 0,
      deletions: 0,
      insertions: 0,
      words: 0,
    }),
  );
}
