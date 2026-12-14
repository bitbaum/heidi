import { VARIETY } from "../variety/active.ts";
import type { Lexicon } from "./grid.ts";

/**
 * The dialect grid of the course this build teaches, or none for a pack
 * without a word atlas: every page that shows dialect forms reads it here.
 */
export const GRID: Lexicon | undefined = VARIETY.family?.wordAtlas
  ? { atlas: VARIETY.family.wordAtlas.data, links: VARIETY.family.wordAtlas.links }
  : undefined;
