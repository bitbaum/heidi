import { SUBSCRIPTION_PRICE_DEFAULTS } from "./payments.ts";
import { MODEL_SHARE } from "./spend.ts";

/**
 * THE NUMBERS A READER CAN PLAY WITH (`/investors/<token>/numbers`).
 *
 * Two things are decided: the price of Plus and the share of a payment that
 * may go to models, both read from where the product itself reads them.
 * Everything else is a guess and is marked as one on the page: nobody has
 * paid yet. Nothing derived is typed; the page and the test call `project`.
 */

/** A card payment's fee per person and month, CHF: the provider's list price, not a bill of ours. */
export const CARD_FEE = 0.56;
export const PLUS_PRICE = Number(SUBSCRIPTION_PRICE_DEFAULTS.plus.month);
export const MODEL_PERCENT = Math.round(MODEL_SHARE * 100);
export const MONTHS = 24;

export type ModelInputs = {
  newLearners: number;
  conversion: number;
  price: number;
  churn: number;
  orgsPerQuarter: number;
  seats: number;
  seatPrice: number;
  fixed: number;
  salaries: number;
  marketing: number;
};

export const FIELDS: readonly { id: keyof ModelInputs; group: "Learners" | "Organisations" | "Costs"; label: string; unit: string; start: number; decided?: boolean; why: string }[] = [
  { id: "newLearners", group: "Learners", label: "New learners a month", unit: "people", start: 500, why: "People who start for free." },
  { id: "conversion", group: "Learners", label: "Share who subscribe", unit: "%", start: 2, why: "Unknown until sales are switched on." },
  { id: "price", group: "Learners", label: "Price of Plus", unit: "CHF a month", start: PLUS_PRICE, decided: true, why: "Shown on the plans page. Nobody has been asked to pay it yet." },
  { id: "churn", group: "Learners", label: "Subscribers who stop", unit: "% a month", start: 8, why: "The number everything turns on." },
  { id: "orgsPerQuarter", group: "Organisations", label: "New organisations", unit: "a quarter", start: 1, why: "Care homes, schools, employers." },
  { id: "seats", group: "Organisations", label: "People in each", unit: "people", start: 20, why: "One place each." },
  { id: "seatPrice", group: "Organisations", label: "Price per person", unit: "CHF a month", start: 6, why: "Not priced yet; below Plus, for buying many." },
  { id: "fixed", group: "Costs", label: "Fixed costs", unit: "CHF a month", start: 60, why: "Server, address and monitoring, estimated." },
  { id: "salaries", group: "Costs", label: "Salaries", unit: "CHF a month", start: 0, why: "None today. Enter one to see what a hire needs." },
  { id: "marketing", group: "Costs", label: "Marketing", unit: "CHF a month", start: 0, why: "Nothing is spent today." },
];

export const START = Object.fromEntries(FIELDS.map((f) => [f.id, f.start])) as ModelInputs;

/** What is left of one person's monthly payment after models and the card fee. */
export const leftOf = (price: number): number => price * (1 - MODEL_SHARE) - CARD_FEE;

/** How many Plus subscribers pay for the monthly costs; null when no number does. */
export function subscribersNeeded(i: ModelInputs): number | null {
  const left = leftOf(i.price);
  return left > 0 ? Math.ceil((i.fixed + i.salaries + i.marketing) / left) : null;
}

export type Month = { month: number; learners: number; seats: number; revenue: number; costs: number; result: number; cash: number };

export function project(i: ModelInputs): { months: Month[]; breakEven: number | null; lowest: number } {
  const months: Month[] = [];
  const churn = Math.min(Math.max(i.churn, 0), 100) / 100;
  let learners = 0;
  let cash = 0;
  for (let month = 1; month <= MONTHS; month++) {
    learners = learners * (1 - churn) + (i.newLearners * i.conversion) / 100;
    const seats = Math.floor(month / 3) * i.orgsPerQuarter * i.seats;
    const revenue = learners * i.price + seats * i.seatPrice;
    const costs = revenue - learners * leftOf(i.price) - seats * leftOf(i.seatPrice) + i.fixed + i.salaries + i.marketing;
    cash += revenue - costs;
    months.push({ month, learners, seats, revenue, costs, result: revenue - costs, cash });
  }
  return { months, breakEven: months.find((m) => m.result >= 0)?.month ?? null, lowest: Math.min(0, ...months.map((m) => m.cash)) };
}

/** One active person's month at list prices of 15 September 2026, CHF, on paid models. Free models cost nothing. */
export const USE_COSTS: readonly { what: string; how: string; chf: number }[] = [
  { what: "Speaking to it", how: "10 minutes of dictation a day", chf: 1.8 },
  { what: "Listening", how: "100 explanations read aloud", chf: 0.75 },
  { what: "Screenshots", how: "20 pictures of messages read", chf: 0.09 },
  { what: "Chat", how: "100 answers from a premium model", chf: 0.08 },
];
