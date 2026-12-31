import type { ExamLevel } from "./exam.ts";

/**
 * WHICH CERTIFICATES COUNT for a residence permit and for naturalisation:
 * the list of the State Secretariat for Migration, edition of 1 October 2026,
 * read on 2026-12-31. The next edition is announced for 1 January 2027: read
 * it and change `EDITION` with whatever changed.
 *
 * Absent means it is not on the list, and the page says so: a learner who
 * pays for the wrong certificate has lost a few hundred francs and a season.
 */
export const EDITION = { date: "2026-10-01", url: "https://www.sem.admin.ch/dam/de/sd-web/bL1EZB8mbC6s/anerkannte-sprachzertifikate-d.pdf" } as const;

export const RECOGNISED: Readonly<Record<string, readonly ExamLevel[]>> = {
  fide: ["A1", "A2", "B1"],
  goethe: ["A1", "A2", "B1", "B2", "C1", "C2"],
  // Of the C1 exams only «telc Deutsch C1 Hochschule».
  telc: ["A1", "A2", "B1", "B2", "C1"],
  oesd: ["A1", "A2", "B1", "B2", "C1"],
  // Spoken B1, written A2.
  kde: ["A2", "B1"],
  delf: ["A2", "B1", "B2"],
  "tcf-irn": ["A1", "A2", "B1", "B2"],
  celi: ["A1", "A2", "B1", "B2", "C1", "C2"],
  // Spoken A2 and B1, written A1 and A2.
  rumantsch: ["A1", "A2", "B1"],
};

export function recognises(id: string, level: ExamLevel): boolean {
  return RECOGNISED[id]?.includes(level) ?? false;
}

/** What federal law asks for, spoken and written, and whether it must be the language of the place. */
export type Requirement = { id: "citizenship" | "c-permit" | "c-permit-early" | "family-extension"; spoken: ExamLevel; written?: ExamLevel; language: "national" | "place"; article: string; url: string };

const BUEV = "https://www.fedlex.admin.ch/eli/cc/2016/453/de";
const VZAE = "https://www.fedlex.admin.ch/eli/cc/2007/759/de";

export const REQUIREMENTS: readonly Requirement[] = [
  { id: "citizenship", spoken: "B1", written: "A2", language: "national", article: "BüV Art. 6", url: BUEV },
  { id: "c-permit", spoken: "A2", written: "A1", language: "place", article: "VZAE Art. 60", url: VZAE },
  { id: "c-permit-early", spoken: "B1", written: "A1", language: "place", article: "VZAE Art. 62", url: VZAE },
  { id: "family-extension", spoken: "A1", language: "place", article: "VZAE Art. 73a", url: VZAE },
];
