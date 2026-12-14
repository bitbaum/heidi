/**
 * metricskit: the numbers an owner, a CFO and an investor ask a software
 * product for, computed from what actually happened.
 *
 * PRODUCT-NEUTRAL BY CONSTRUCTION. Nothing in `lib/kits/metrics` imports from
 * the app around it (a test checks this, `kit.test.ts`): an app hands the kit
 * its facts through a `MetricsSource` (payments, costs, sign-ups, activity,
 * cash) and gets back a `Report`. The same kit serves Heidi today and any
 * other bitbaum app tomorrow; once a second app uses it, it moves to its own
 * package (`@bitbaum/metricskit`) unchanged.
 *
 * HONEST BY CONSTRUCTION. Every figure says how it was reached (`basis`), on
 * how many cases it rests (`n`), and, when it cannot be computed yet, WHY
 * (`value: null`, `why`). A lifetime value from three customers is not a
 * number; the kit refuses it rather than print it.
 *
 * MONEY is in MINOR UNITS (rappen, cents) as integers, with one currency per
 * report: the kit never converts currencies, the app does, once, at the edge.
 */

/** How a figure was reached. `measured`: counted from facts. `derived`: computed from measured figures by a stated formula. `assumed`: an input somebody chose. */
export type Basis = "measured" | "derived" | "assumed";

export type Unit = "money" | "percent" | "count" | "months" | "ratio";

/** A span of time a payment or cost pays for. */
export type Span = { from: Date; until: Date };

export type Payment = {
  id: string;
  /** Who paid: any stable id. */
  customer: string;
  /** Minor units; a refund is negative. */
  amount: number;
  at: Date;
  /** The time it pays for. Absent: counted on the day it was paid. */
  covers?: Span;
  /** `recurring`: a subscription charge (counts in MRR). `one-time`: a pass, a gift, a top-up. */
  kind: "recurring" | "one-time";
  plan?: string;
};

/**
 * Where money went. `cogs.*` is the cost of serving the product (gross
 * margin), `opex.*` the cost of running and growing the company.
 */
export type CostCategory =
  | "cogs.ai"
  | "cogs.payments"
  | "cogs.hosting"
  | "cogs.other"
  | "opex.marketing"
  | "opex.tools"
  | "opex.people"
  | "opex.other";

export type Cost = {
  id: string;
  category: CostCategory;
  /** Minor units. */
  amount: number;
  at: Date;
  covers?: Span;
  note?: string;
};

export type Signup = { actor: string; at: Date; channel?: string };
/** One sign of use: a message sent, a lesson done. Several a day per person are fine. */
export type Activity = { actor: string; at: Date };
export type Cash = { balance: number; at: Date };

/** Everything the kit needs, for one currency. An app builds this from its own tables (`adapter`). */
export type Facts = {
  currency: string;
  payments: readonly Payment[];
  costs: readonly Cost[];
  signups: readonly Signup[];
  activity: readonly Activity[];
  /** The latest bank balance the owner entered, for runway. */
  cash?: Cash | null;
};

export type MetricId =
  | "mrr"
  | "arr"
  | "mrrGrowth"
  | "payingCustomers"
  | "arppu"
  | "revenue"
  | "nonRecurringRevenue"
  | "cogs"
  | "grossMargin"
  | "opex"
  | "netBurn"
  | "runway"
  | "logoChurn"
  | "grr"
  | "nrr"
  | "quickRatio"
  | "cac"
  | "ltv"
  | "ltvToCac"
  | "payback"
  | "signups"
  | "conversion"
  | "dau"
  | "wau"
  | "mau"
  | "stickiness"
  | "ruleOf40";

export type Metric = {
  id: MetricId;
  label: string;
  unit: Unit;
  /** null: not computable yet; `why` says what is missing. */
  value: number | null;
  basis: Basis;
  /** How many cases it rests on (customers, people, months). */
  n?: number;
  /** The formula, in words, so a reader can check it. */
  formula: string;
  why?: string;
  /** The same figure month by month, oldest first, where it has a history. */
  series?: { month: string; value: number | null }[];
};

export type Movement = { month: string; startMrr: number; newMrr: number; expansion: number; reactivation: number; contraction: number; churned: number; endMrr: number };
export type CohortRow = { month: string; size: number; active: number[] };

export type Report = {
  currency: string;
  asOf: string;
  months: string[];
  metrics: Record<MetricId, Metric>;
  movements: Movement[];
  cohorts: CohortRow[];
  /** Revenue and costs month by month, for the P&L view. */
  pnl: { month: string; revenue: number; cogs: number; opex: number; byCategory: Partial<Record<CostCategory, number>> }[];
};
