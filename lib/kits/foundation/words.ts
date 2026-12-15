import type { FigureStatus } from "./report.ts";

/** The report's words (`report-view.tsx`), apart from it so an app's dictionary can import them without React. */
export type FoundationWords = {
  finalReport: string;
  projectNumber: string;
  duration: (from: string, until: string) => string;
  holder: string;
  contact: string;
  partners: string;
  descriptionTitle: string;
  parts: { course: string; goals: string; difficulties: string; successes: string; statistics: string; sustainability: string; continuation: string };
  reachAsOf: (day: string) => string;
  status: Record<FigureStatus, string>;
  mediaTitle: string;
  accountsTitle: string;
  line: string;
  budget: string;
  actual: string;
  variance: string;
  comment: string;
  total: string;
  fundingTitle: string;
  funder: string;
  amount: string;
  confirmed: string;
  pending: string;
  thisFunder: string;
  totalFunding: string;
  balance: string;
  surplusTitle: string;
};

export const FOUNDATION_ENGLISH: FoundationWords = {
  finalReport: "Final report",
  projectNumber: "Project number",
  duration: (from, until) => `${from} to ${until}`,
  holder: "Project holder",
  contact: "Contact",
  partners: "Partners",
  descriptionTitle: "The project",
  parts: { course: "How it went", goals: "Goals reached", difficulties: "Difficulties", successes: "Successes", statistics: "Statistics", sustainability: "Sustainability", continuation: "Continuation" },
  reachAsOf: (day) => `Figures as of ${day}, each with how it was measured.`,
  status: { measured: "measured", few: "few cases", refused: "cannot be computed yet", "not-connected": "not measured" },
  mediaTitle: "Media reports",
  accountsTitle: "Final accounts against the budget",
  line: "Line",
  budget: "Budget",
  actual: "Actual",
  variance: "Variance",
  comment: "Comment",
  total: "Total",
  fundingTitle: "Funding",
  funder: "Funder",
  amount: "Contribution",
  confirmed: "confirmed",
  pending: "pending",
  thisFunder: "this funder",
  totalFunding: "Total funding",
  balance: "Funding minus actual cost",
  surplusTitle: "Surplus or deficit",
};
