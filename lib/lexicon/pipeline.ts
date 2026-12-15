import { VARIETY } from "../variety/active.ts";
import { GRID } from "../dialects/grid-active.ts";
import { foreignForms, scan } from "../dialects/purity.ts";
import { DRAFT_AREAS } from "./forms.ts";
import { gridFor, type AreaGrid } from "./course-grid.ts";

/**
 * THE PIPELINE FOR A NEW DIALECT, Bern and Valais first: the order of work of
 * docs/product/dialects-and-scale-2026-12.md §7, as stages a dialect passes
 * through, each measured from the repository and none skipped.
 *
 *   sources   the course's words filled from every source we hold (`gridFor`),
 *             unknown where none gives a form: a number, not a promise
 *   purity    no form in the grid is another area's (`purity.ts`, run with
 *             this area as home): what keeps a Bernese course Bernese
 *   drafting  whether the author may draft forms for native review, by the
 *             writing test (`DRAFT_AREAS`); Valais may not: sources only
 *   review    the forms awaiting two native speakers (`cells.ts`)
 *   ship      only when every course word is known AND confirmed (§2.8:
 *             "only when Bern's core grid is verified. Not before.")
 *
 * WHY THESE TWO. Bern is the head of the roadmap (§2.8: demand × difficulty);
 * Valais is its end, "hardest, most distinct", and the model evaluation
 * expects it to be lower for every model. Running the same stages on the
 * easiest and the hardest dialect is what keeps them general.
 *
 * No model is called here, and nothing runs by itself: `pnpm run
 * dialect:pipeline` prints the stages on demand.
 */
export const PIPELINE_AREAS = ["baerndueuetsch", "wallisertitsch"] as const;

export type Stage = { id: "sources" | "purity" | "drafting" | "review" | "ship"; done: boolean; detail: string };

export type PipelineRun = AreaGrid & {
  /** Forms in the grid that the atlas gives as another area's, with this one home. */
  foreign: { form: string; headword: string; areas: string[] }[];
  draftAllowed: boolean;
  stages: Stage[];
};

export function runPipeline(area: string): PipelineRun {
  const grid = gridFor(area);
  const guard = GRID ? foreignForms(GRID.atlas, area) : new Map();
  const foreign = grid.cells.flatMap((cell) =>
    scan(
      cell.forms.map((f) => ({ path: cell.headword, text: f.text })),
      guard,
    ).map((hit) => ({ form: hit.token, headword: cell.headword, areas: [...new Set(hit.foreign.map((f) => f.area))] })),
  );
  const draftAllowed = DRAFT_AREAS.includes(area);
  const { coverage, queue } = grid;
  const shipReady = coverage.unknown === 0 && coverage.byStatus.confirmed === coverage.headwords;
  const stages: Stage[] = [
    { id: "sources", done: coverage.unknown === 0, detail: `${coverage.known} of ${coverage.headwords} course words have a sourced form; ${coverage.unknown} unknown` },
    { id: "purity", done: foreign.length === 0, detail: foreign.length === 0 ? "no form is another area's" : `${foreign.length} forms the atlas gives as another area's` },
    { id: "drafting", done: draftAllowed, detail: draftAllowed ? "drafts allowed for native review" : "sources only: drafting measured too weak" },
    { id: "review", done: queue.length === 0, detail: `${queue.length} forms await two native speakers` },
    { id: "ship", done: shipReady, detail: shipReady ? "every course word known and confirmed" : "not before every course word is known and confirmed" },
  ];
  return { ...grid, foreign, draftAllowed, stages };
}

/** Whether an area is on the family's roadmap at all. */
export function planned(area: string): boolean {
  return (VARIETY.family?.planned ?? []).includes(area);
}
