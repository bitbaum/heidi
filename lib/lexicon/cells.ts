import type { Concept, FormStatus, LexForm } from "./forms.ts";
import { shippable } from "./forms.ts";

/**
 * THE GRID, one cell per meaning and dialect: what the shared word list
 * (`forms.ts`) knows for one area, with UNKNOWN as a value of its own.
 *
 * The design is docs/product/dialects-and-scale-2026-12.md §2.2 and §4.1:
 * "every form for a dialect needs a status … Unknown is not "same as
 * Zurich"". So a cell with no sourced form is `unknown`, holds no form and
 * never borrows the course's own; a page or a question shows «not yet
 * recorded» there.
 *
 * NATIVE CONFIRMATION is the second axis, apart from the source. A form
 * printed in an atlas proves it was said around 1950, not that a nurse in
 * Bern says it today (§3). A cell is `confirmed` only when a form in it is
 * `confirmed` AND two speakers of that dialect stand behind it as evidence
 * (`native` evidence, two distinct sources); everything else is `pending`.
 * Today that is every cell: no native speaker has confirmed a form yet.
 *
 * Language-neutral: concepts, areas and forms come in as arguments.
 */

export type CellStatus = FormStatus | "unknown";

export type LexCell = {
  /** The course's headword this row stands for. */
  headword: string;
  area: string;
  /** `unknown` when no source gives a form here. */
  status: CellStatus;
  /** The shippable forms, commonest first where an atlas counted; empty when unknown. */
  forms: readonly LexForm[];
  /** The concepts the forms come from: what a citation names. */
  concepts: readonly string[];
  native: "pending" | "confirmed";
};

/** Two speakers of the dialect, as two distinct pieces of `native` evidence. */
export function nativelyConfirmed(form: LexForm): boolean {
  if (form.status !== "confirmed") return false;
  const speakers = new Set(form.evidence.filter((e) => e.kind === "native").map((e) => `${e.source}:${e.locator ?? ""}`));
  return speakers.size >= 2;
}

/** The worst status wins: a contested form makes the cell contested, a draft beside an attested form leaves it attested. */
function statusOf(forms: readonly LexForm[]): CellStatus {
  if (forms.length === 0) return "unknown";
  if (forms.some((f) => f.status === "contested")) return "contested";
  if (forms.every((f) => f.status === "confirmed" && nativelyConfirmed(f))) return "confirmed";
  if (forms.some((f) => f.status === "attested" || f.status === "confirmed")) return "attested";
  return "draft";
}

/**
 * One cell per course headword for one area. A headword maps to every
 * concept that names it (`course`), from any source: an atlas map and a
 * register row for the same word fill the same cell, each form keeping its
 * own evidence. Forms that are not shippable never reach a cell.
 */
export function courseCells(concepts: readonly Concept[], area: string, headwords: readonly string[]): LexCell[] {
  return headwords.map((headword) => {
    const mine = concepts.filter((c) => c.course === headword);
    const forms = mine.flatMap((c) => c.forms.filter((f) => f.area === area && shippable(f)));
    const sorted = [...forms].sort((a, b) => (b.share ?? 0) - (a.share ?? 0));
    const status = statusOf(sorted);
    return {
      headword,
      area,
      status,
      forms: sorted,
      concepts: mine.filter((c) => c.forms.some((f) => f.area === area)).map((c) => c.id),
      native: status === "confirmed" ? "confirmed" : "pending",
    };
  });
}

export type Coverage = {
  area: string;
  headwords: number;
  known: number;
  unknown: number;
  byStatus: Readonly<Record<CellStatus, number>>;
  /** Cells with a form that no native speaker has confirmed yet. */
  nativePending: number;
};

/** The number the doc asks for: per dialect, how much of the course is known, and how surely. */
export function coverageOf(cells: readonly LexCell[], area: string): Coverage {
  const byStatus: Record<CellStatus, number> = { attested: 0, draft: 0, confirmed: 0, contested: 0, unknown: 0 };
  for (const c of cells) byStatus[c.status]++;
  return {
    area,
    headwords: cells.length,
    known: cells.length - byStatus.unknown,
    unknown: byStatus.unknown,
    byStatus,
    nativePending: cells.filter((c) => c.status !== "unknown" && c.native === "pending").length,
  };
}

export type QueueItem = { headword: string; area: string; form: LexForm };

/**
 * What a native speaker of the area is asked about first: every sourced
 * form still awaiting confirmation, contested ones first, then by how many
 * of the area's places gave it. The review screen (mock-up 5) reads this.
 */
export function reviewQueue(cells: readonly LexCell[]): QueueItem[] {
  const rank = (f: LexForm) => (f.status === "contested" ? 0 : 1);
  return cells
    .filter((c) => c.native === "pending")
    .flatMap((c) => c.forms.map((form) => ({ headword: c.headword, area: c.area, form })))
    .sort((a, b) => rank(a.form) - rank(b.form) || (b.form.share ?? 0) - (a.form.share ?? 0));
}
