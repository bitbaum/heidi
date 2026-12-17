import { VARIETY } from "../variety/active.ts";
import type { VarietyPack } from "../variety/pack.ts";
import type { Lexicon } from "./grid.ts";

/** A pack's dialect grid, or none for a pack without a word atlas. */
export function gridOf(pack: Pick<VarietyPack, "family">): Lexicon | undefined {
  return pack.family?.wordAtlas ? { atlas: pack.family.wordAtlas.data, links: pack.family.wordAtlas.links } : undefined;
}

/**
 * The dialect grid of the course this build teaches, or none for a pack
 * without a word atlas: every page that shows dialect forms reads it here.
 */
export const GRID: Lexicon | undefined = gridOf(VARIETY);
