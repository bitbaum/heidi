import type { Lexicon as AtlasLexicon } from "../dialects/grid.ts";
import { cellOf, headline } from "../dialects/grid.ts";
import { DRAFT_AREAS } from "./packs/draft-areas.ts";

export { DRAFT_AREAS };

/**
 * THE SHARED WORD LIST: one entry per meaning, a form per dialect area (and
 * per place where a source gives places), each with how sure we are and why.
 *
 * The design is docs/product/dialects-and-scale-2026-12.md §4.1, built:
 * a dialect is a set of forms to fill in, not a copy of the course. Every
 * other part of Heidi (exercises, scenes, lessons) is shared; what differs
 * per dialect is how a meaning is said, and that lives here.
 *
 * STATUS is what a learner may rely on:
 *   attested   printed in a named source (an atlas, a dictionary, a recording)
 *   draft      written for Heidi by its author, not yet checked by speakers;
 *              shown only labelled so, and only for dialects the author was
 *              measured on (docs/product/dialect-writing-test-2026-12-14.md)
 *   confirmed  at least two speakers of that dialect said it is right
 *   contested  speakers disagree; often both are right in different places
 *
 * Every form carries its evidence, and a test refuses a form without any,
 * an «attested» form whose only evidence is a draft, and a draft for a
 * dialect where drafting is not allowed.
 */

export type FormStatus = "attested" | "draft" | "confirmed" | "contested";

/** `native`: a speaker of the area said the form is right (`cells.ts`: two of them confirm it). */
export type EvidenceKind = "atlas" | "dictionary" | "reference" | "recording" | "course" | "draft" | "native";

export type Evidence = {
  kind: EvidenceKind;
  /** An id of `lib/research/sources.ts`. */
  source: string;
  /** Where in the source: an atlas map, a page, a table row. */
  locator?: string;
  /** A recording of exactly this form, under `public/` (e.g. `/audio/li/…mp3`). */
  audio?: string;
};

export type LexForm = {
  /** A dialect area id (`lib/variety/packs/gsw-zh.ts` areas). */
  area: string;
  /** The village or town, when the source names one. */
  place?: string;
  /** The form as the source writes it. */
  text: string;
  /** Share of the area's surveyed places that say it, where an atlas counts. */
  share?: number;
  status: FormStatus;
  evidence: readonly Evidence[];
};

export type Concept = {
  id: string;
  /** The meaning, in Standard German, as the sources gloss it. */
  meaning: string;
  /** The course's own headword for it, when the course teaches the word. */
  course?: string;
  forms: readonly LexForm[];
};


/** The atlas's whole words as concepts: one form per area and commonest form, each with its share. */
export function atlasConcepts(atlas: AtlasLexicon, areas: readonly string[]): Concept[] {
  const source = atlas.atlas.source;
  return atlas.atlas.words
    .filter((m) => !/[-[]/.test(m.title))
    .map((m) => {
      const forms: LexForm[] = [];
      for (const area of areas) {
        const cell = cellOf(m, area, source);
        if (cell.kind !== "forms") continue;
        for (const f of cell.forms.slice(0, 2)) {
          forms.push({ area, text: headline(f.form), share: f.percent, status: "attested", evidence: [{ kind: "atlas", source, locator: `SDS ${m.id} «${m.title}»` }] });
        }
      }
      const course = atlas.links[m.id];
      return { id: `sds-${m.id}`, meaning: m.title, ...(course ? { course } : {}), forms };
    });
}

/** Everything known for one area, concept by concept, keeping only concepts that have a form there. */
export function conceptsFor(concepts: readonly Concept[], area: string): { concept: Concept; forms: readonly LexForm[] }[] {
  return concepts.map((concept) => ({ concept, forms: concept.forms.filter((f) => f.area === area) })).filter((x) => x.forms.length > 0);
}

/** What a learner may be shown: never a draft outside the measured areas. */
export function shippable(form: LexForm): boolean {
  if (form.evidence.length === 0) return false;
  if (form.status === "draft") return DRAFT_AREAS.includes(form.area) && form.evidence.some((e) => e.kind === "draft");
  if (form.status === "attested") return form.evidence.some((e) => e.kind !== "draft");
  return true;
}
