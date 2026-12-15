import type { Kind, Status } from "./deadlines.ts";

/** The calendar's words (`calendar.tsx`), apart from it so an app's dictionary can import them without React. */
export type DeadlineWords = {
  empty: string;
  due: string;
  what: string;
  to: string;
  state: string;
  status: Record<Status, string>;
  kinds: Record<Kind, string>;
  /** "in 3 days", "today", "5 days ago" */
  inDays: (n: number) => string;
  doneOn: (day: string) => string;
  period: (day: string) => string;
  ifMissed: string;
  source: string;
};

export const DEADLINE_ENGLISH: DeadlineWords = {
  empty: "Nothing is due in this window.",
  due: "Due",
  what: "What",
  to: "To",
  state: "State",
  status: { done: "Done on time", "done-late": "Done late", overdue: "Overdue", soon: "Due soon", later: "Later" },
  kinds: { lender: "Lender report", investor: "Investor update", tax: "Tax", accounts: "Accounts", grant: "Grant report", renewal: "Renewal", other: "Other" },
  inDays: (n) => (n === 0 ? "today" : n > 0 ? `in ${n} day${n === 1 ? "" : "s"}` : `${-n} day${n === -1 ? "" : "s"} ago`),
  doneOn: (day) => `on ${day}`,
  period: (day) => `for the period to ${day}`,
  ifMissed: "If missed",
  source: "Source",
};
