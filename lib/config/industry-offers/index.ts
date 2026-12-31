import { FINANCE_OFFER } from "./finance.ts";
import type { IndustryOffer } from "./offer.ts";

export type { IndustryOffer } from "./offer.ts";

/** Every industry with an offer of its own, in the order it is shown. The six kinds of organisation this began with are rows of `sectors.ts`. */
export const INDUSTRY_OFFERS: readonly IndustryOffer[] = [FINANCE_OFFER];
