/**
 * WHERE HEIDI CAN BILL: Switzerland and Liechtenstein, and nowhere else yet.
 *
 * Selling a digital service to a consumer in the EU or the UK means charging
 * that country's VAT from the first franc (the EU's One Stop Shop, a UK VAT
 * registration). Heidi has neither, so until it does no checkout is opened
 * for a billing address outside these two countries. Liechtenstein is in the
 * Swiss VAT area, which is why it is here.
 *
 * THE ONE HELPER every checkout this site opens goes through: a
 * subscription (`/api/pay/subscribe`), a one-time pass (`/api/pay/checkout`)
 * and a gift (`/api/pay/gift`). The buyer says which country their billing
 * address is in before the payment page is opened; anything but these two is
 * answered `billing-country`, and the screen says calmly that other
 * countries follow. Stripe's page then collects the address itself
 * (`billing_address_collection`), so what was said is on the payment's own
 * record.
 */
export const BILLING_COUNTRIES = ["CH", "LI"] as const;
export type BillingCountry = (typeof BILLING_COUNTRIES)[number];

export const isBillingCountry = (value: unknown): value is BillingCountry => value === "CH" || value === "LI";

/** The billing country a checkout request names, or null when it is missing or not one Heidi can bill. */
export function billingCountryOf(body: unknown): BillingCountry | null {
  const value = (body as { billingCountry?: unknown } | null)?.billingCountry;
  return isBillingCountry(typeof value === "string" ? value.trim().toUpperCase() : value) ? ((value as string).trim().toUpperCase() as BillingCountry) : null;
}

/** What a refused checkout answers: 400, one code, the same on every path. */
export function billingRefusal(): Response {
  return Response.json({ error: "billing-country", countries: BILLING_COUNTRIES }, { status: 400 });
}
