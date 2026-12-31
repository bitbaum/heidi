import { CONSTRUCTION_OFFER } from "./construction.ts";
import { INDUSTRY_FIGURES, INDUSTRY_SOURCES } from "./figures.ts";
import { FINANCE_OFFER } from "./finance.ts";
import { HOSPITALITY_OFFER } from "./hospitality.ts";
import { LOGISTICS_OFFER } from "./logistics.ts";
import type { IndustryOffer } from "./offer.ts";
import { PHARMA_OFFER } from "./pharma.ts";
import { PUBLIC_OFFER } from "./public.ts";
import { RETAIL_OFFER } from "./retail.ts";
import { TECH_OFFER } from "./tech.ts";

export type { IndustryOffer } from "./offer.ts";

const OFFERS: readonly IndustryOffer[] = [
  FINANCE_OFFER,
  TECH_OFFER,
  PHARMA_OFFER,
  RETAIL_OFFER,
  LOGISTICS_OFFER,
  PUBLIC_OFFER,
  HOSPITALITY_OFFER,
  CONSTRUCTION_OFFER,
];

/** Every industry with an offer of its own, in the order it is shown, with its official figures. The six kinds of organisation this began with are rows of `sectors.ts`. */
export const INDUSTRY_OFFERS: readonly IndustryOffer[] = OFFERS.map((offer) => ({
  ...offer,
  ...(INDUSTRY_FIGURES[offer.id] ? { figures: INDUSTRY_FIGURES[offer.id] } : {}),
  ...(INDUSTRY_SOURCES[offer.id] ? { sources: INDUSTRY_SOURCES[offer.id] } : {}),
}));
