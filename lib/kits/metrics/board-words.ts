import type { Domain } from "./catalog.ts";
import type { LensId } from "./lenses.ts";
import type { Stream } from "./types.ts";

/** The board's words (`board.tsx`), apart from it so an app's dictionary can import them without React. */
export type BoardWords = {
  readers: string;
  /** Per lens: title and who it is for. */
  lenses: Partial<Record<LensId, { title: string; reader: string }>>;
  domains: Partial<Record<Domain, { title: string; about: string }>>;
  streams: Partial<Record<Stream, { title: string; connect: string }>>;
  /** Per catalog id: label and why it matters. */
  figures: Record<string, { label?: string; about?: string }>;
  more: (n: number) => string;
  few: (n: number) => string;
  notYet: string;
  formula: string;
  why: string;
  basedOn: (n: number) => string;
  basis: { measured: string; derived: string; assumed: string };
  vsBefore: string;
  units: { months: string; days: string; hours: string };
  missingTitle: string;
  missingLead: string;
  unlocks: (n: number) => string;
  statements: string;
  asOf: (date: string) => string;
};

export const BOARD_ENGLISH: BoardWords = {
  readers: "Who is reading",
  lenses: {},
  domains: {},
  streams: {},
  figures: {},
  more: (n) => `${n} more`,
  few: (n) => `few cases (${n})`,
  notYet: "not yet",
  formula: "How it is computed",
  why: "Why it matters",
  basedOn: (n) => `on ${n} cases`,
  basis: { measured: "counted", derived: "computed", assumed: "entered" },
  vsBefore: "vs. the month before",
  units: { months: "months", days: "days", hours: "hours" },
  missingTitle: "Not measured yet",
  missingLead: "Figures this business does not have the data for. Each connection below unlocks them; the first unlocks the most.",
  unlocks: (n) => (n === 1 ? "1 figure" : `${n} figures`),
  statements: "Statements",
  asOf: (date) => `As of ${date}`,
};
