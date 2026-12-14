import { GRID } from "../dialects/grid-active.ts";
import { DISPLAY } from "../variety/display.ts";
import { atlasConcepts, type Concept } from "./forms.ts";
import { LIECHTENSTEIN_WIKIPEDIA } from "./packs/li-wikipedia.ts";

/**
 * The shared word list as the build ships it (`forms.ts` for the rules):
 * the Swiss atlas's words in every Swiss area, and Liechtenstein from its
 * own sources. Server only: it reads the atlas.
 */
export const LEXICON: readonly Concept[] = [
  ...(GRID ? atlasConcepts(GRID, DISPLAY.areas.map((a) => a.id)) : []),
  ...LIECHTENSTEIN_WIKIPEDIA,
];

/** Where a source gives places for an area, the one shown as the reference, and the order of the others. */
export const REFERENCE_PLACE: Readonly<Record<string, readonly string[]>> = {
  // Oberland, where Vaduz is; recorded in Schaan, its neighbour (owner decision 2026-12-14).
  liechtensteinerisch: ["Schaan", "Mauren", "Triesenberg"],
};
