import { VARIETY } from "../variety/active.ts";
import { LEXICON } from "./all.ts";
import { courseCells, coverageOf, reviewQueue, type Coverage, type LexCell, type QueueItem } from "./cells.ts";
import type { Concept } from "./forms.ts";
import { registerConcepts } from "./register-concepts.ts";

/**
 * The course's words × one dialect: the grid of
 * docs/product/dialects-and-scale-2026-12.md §2.2, as this build has it.
 *
 * Every source the repository holds for a dialect form goes in: the atlas
 * concepts and Liechtenstein's table (`all.ts`) and the dialect register
 * (`register-concepts.ts`). The rows are the course's own headwords, so the
 * number is "how much of what we teach is known in that dialect", and a
 * headword no source gives a form for is `unknown`, never the course's form.
 *
 * Server only: it reads the atlas and the pack.
 */
export const GRID_CONCEPTS: readonly Concept[] = [...LEXICON, ...registerConcepts()];

/** The course's headwords, in the pack's order. */
export const HEADWORDS: readonly string[] = (VARIETY.vocabulary ?? []).map((w) => w.target);

/**
 * The first dialect after the course's own: the head of the family's roadmap
 * (`family.planned`), which is Bern for Swiss German — not typed here, so a
 * reordered roadmap moves it.
 */
export const FIRST_AREA: string | undefined = VARIETY.family?.planned[0];

export type AreaGrid = { area: string; cells: LexCell[]; coverage: Coverage; queue: QueueItem[] };

export function gridFor(area: string): AreaGrid {
  const cells = courseCells(GRID_CONCEPTS, area, HEADWORDS);
  return { area, cells, coverage: coverageOf(cells, area), queue: reviewQueue(cells) };
}
