import { cellOf, type CellForm, type Lexicon } from "./grid.ts";

/**
 * The atlas's words as one dialect says them: the Wortschatz «Mundart»
 * switch (owner request, 2026-12-14: «more words, on different dialects,
 * and everything correct»).
 *
 * Nothing here is written by hand. Each form is the atlas's own label with
 * the share of the area's surveyed places that show it (`cellOf`), beside
 * what the same atlas records for the course's own area, and the course's
 * headword where the course teaches that word (`links`). An area the atlas
 * does not answer for a word says so; it never borrows another area's form.
 *
 * Maps whose title is a fragment or a bracketed pattern («an-», «l[ei]cht»,
 * «5 [vor] 6 Uhr») are left out, as on the dialect pages: they are a sound
 * or a construction, not a word a learner can look up.
 */
export type DialectWord = {
  /** The atlas map, e.g. `4/007`. */
  map: string;
  /** Its title: the Standard German word the survey asked for. */
  meaning: string;
  /** This area's commonest forms (at most two), or null when the atlas has none. */
  forms: readonly CellForm[] | null;
  /** The same for the course's own area, from the same atlas. */
  reference: readonly CellForm[] | null;
  /** The course's headword for it, when the course teaches the word. */
  course?: string;
};

const FRAGMENT = /[-[]/;

export function dialectWords(lexicon: Lexicon, area: string): DialectWord[] {
  const source = lexicon.atlas.source;
  const ref = lexicon.atlas.reference;
  const top = (cell: ReturnType<typeof cellOf>) => (cell.kind === "forms" ? cell.forms.slice(0, 2) : null);
  return lexicon.atlas.words
    .filter((m) => !FRAGMENT.test(m.title))
    .map((m) => {
      const course = lexicon.links[m.id];
      return {
        map: m.id,
        meaning: m.title,
        forms: top(cellOf(m, area, source)),
        reference: top(cellOf(m, ref, source)),
        ...(course ? { course } : {}),
      };
    });
}

/** Whether the atlas has anything for this area at all. */
export function atlasCovers(lexicon: Lexicon, area: string): boolean {
  return lexicon.atlas.words.some((m) => (m.areas[area]?.places ?? 0) > 0);
}
