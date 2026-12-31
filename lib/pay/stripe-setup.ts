import { STRIPE_ASYNC_PAID_EVENT, STRIPE_COMPLETED_EVENT, STRIPE_SUBSCRIPTION_EVENTS, StripeError } from "@bitbaum/paykit/stripe";
import type { SubscriptionPlan } from "@bitbaum/paykit/checkout";
import { stripeBase, SUBSCRIPTION_TIERS, tierPlans, type SubscriptionPlanId, type SubscriptionTier } from "../config/payments.ts";
import { SITE_URL } from "../config/site.ts";

/**
 * «STRIPE EINRICHTEN»: everything at Stripe that Heidi's subscriptions need,
 * made by Heidi itself, so the owner pastes one test key on a phone and
 * nothing else (the owner, 2026-12-03). Idempotent: run twice, it finds what
 * the first run made and makes nothing twice.
 *
 *   1. PRODUCTS AND PRICES. «Heidi Plus» and «Heidi Max» as Products with
 *      ids of our own (`heidi-plus`, `heidi-max`), and one recurring Price
 *      per priced plan, found again by its lookup key (`heidi-plus-month`).
 *      A price the owner changed gets a new Price (a Price's amount cannot be
 *      edited at Stripe) and the key moves to it; the old one is archived,
 *      and whoever subscribed at it keeps it. Real Prices, rather than the
 *      price stated on each checkout, are what lets the portal switch
 *      between Plus and Max.
 *   2. THE CUSTOMER PORTAL: a configuration of our own (marked
 *      `metadata[heidi]`), allowing cancel at the end of the period, a new
 *      payment method, the invoices, and switching between the Plus and Max
 *      prices. «Abo verwalten» opens the portal with it, so the Dashboard's
 *      portal settings are never needed.
 *   3. THE WEBHOOK: an endpoint at `${SITE_URL}/api/pay/webhook/stripe` for
 *      paykit's subscription events and the one-time pass's checkout events.
 *      Found again by its address. Its signing secret is shown by Stripe
 *      ONCE, when it is made: it is stored, sealed, at that moment. An
 *      endpoint that exists while the secret is not known here cannot be
 *      used, so it is deleted and made again.
 *
 * Each step says what it did: made, already there, skipped (and why) or
 * failed with Stripe's own message, which is for the owner who holds the key.
 *
 * WHY HERE AND NOT IN PAYKIT: paykit 0.7 has no setup calls and does not
 * export its Stripe HTTP helper. Both belong in paykit (a `stripeSetup`
 * beside `stripeBilling`); this file is written so it can move there as is.
 */

export type StripeCall = (path: string, init: { method: "GET" | "POST" | "DELETE"; form?: URLSearchParams }) => Promise<Record<string, unknown>>;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** One call to Stripe's REST API, the way paykit's own `stripeHttp` makes it. */
export function stripeCall(config: { secretKey: string; baseUrl?: string; fetch?: typeof fetch; timeoutMs?: number }): StripeCall {
  const base = (config.baseUrl ?? "https://api.stripe.com").replace(/\/+$/, "");
  const doFetch = config.fetch ?? fetch;
  return async (path, init) => {
    const response = await doFetch(`${base}${path}`, {
      method: init.method,
      headers: {
        authorization: `Bearer ${config.secretKey}`,
        ...(init.form ? { "content-type": "application/x-www-form-urlencoded" } : {}),
      },
      ...(init.form ? { body: init.form.toString() } : {}),
      signal: AbortSignal.timeout(config.timeoutMs ?? 15_000),
    });
    const body: unknown = await response.json().catch(() => null);
    if (!response.ok || !isRecord(body)) {
      const error = isRecord(body) && isRecord(body.error) ? body.error : null;
      throw new StripeError(
        typeof error?.message === "string" ? error.message : `Stripe answered ${response.status}`,
        response.status,
        typeof error?.code === "string" ? error.code : null,
        error,
      );
    }
    return body;
  };
}

/** A charge given back: read by `stripe-refund.ts`, which paykit's event list does not know. */
export const STRIPE_REFUND_EVENT = "charge.refunded";

/** The events the endpoint is made for: paykit's subscription events, the one-time pass's, and a refund (`stripe-refund.ts`). */
export const WEBHOOK_EVENTS: readonly string[] = [...new Set([...STRIPE_SUBSCRIPTION_EVENTS, STRIPE_COMPLETED_EVENT, STRIPE_ASYNC_PAID_EVENT, STRIPE_REFUND_EVENT])];

export const webhookUrl = (site: string = SITE_URL) => `${site.replace(/\/+$/, "")}/api/pay/webhook/stripe`;

export const PRODUCT_ID: Record<SubscriptionTier, string> = { plus: "heidi-plus", max: "heidi-max" };
export const PRODUCT_NAME: Record<SubscriptionTier, string> = { plus: "Heidi Plus", max: "Heidi Max" };
export const lookupKey = (plan: SubscriptionPlanId) => `heidi-${plan}`;
const PORTAL_MARK = "subscriptions";

/**
 * A stored price id remembers what it was made for, so a price the owner
 * changed afterwards is not charged at the old amount: `price_…:1500`.
 */
export const priceSetting = (id: string, amount: number) => `${id}:${amount}`;
export function readPriceSetting(value: string | undefined, amount: number): string | null {
  const [id, made] = (value ?? "").split(":");
  return id && id.startsWith("price_") && Number(made) === amount ? id : null;
}

/** The plan a Stripe Price stands for: from its metadata, or its lookup key. */
export function planOfPrice(price: unknown): SubscriptionPlanId | null {
  if (!isRecord(price)) return null;
  const meta = isRecord(price.metadata) ? price.metadata.plan_id : null;
  const key = typeof price.lookup_key === "string" ? price.lookup_key.replace(/^heidi-/, "") : null;
  for (const candidate of [meta, key]) if (typeof candidate === "string" && /^(plus|max)-(month|year)$/.test(candidate)) return candidate as SubscriptionPlanId;
  return null;
}

export type StepState = "done" | "exists" | "skipped" | "failed";
export type Step = { id: "prices" | "portal" | "webhook"; state: StepState; detail: string };

export type SetupStore = {
  /** What is stored now (`payEnv()`), to find what an earlier run made. */
  env: Record<string, string | undefined>;
  save: (name: string, value: string) => Promise<void>;
  clear: (name: string) => Promise<void>;
};

export type SetupNames = { price: (plan: SubscriptionPlanId) => string; portal: string; endpoint: string; webhookSecret: string };

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));
const missing = (error: unknown) => error instanceof StripeError && (error.status === 404 || error.code === "resource_missing");

async function ensureProduct(call: StripeCall, tier: SubscriptionTier): Promise<"made" | "found"> {
  try {
    const found = await call(`/v1/products/${PRODUCT_ID[tier]}`, { method: "GET" });
    if (found.active === false) await call(`/v1/products/${PRODUCT_ID[tier]}`, { method: "POST", form: new URLSearchParams({ active: "true" }) });
    return "found";
  } catch (error) {
    if (!missing(error)) throw error;
  }
  await call("/v1/products", {
    method: "POST",
    form: new URLSearchParams({ id: PRODUCT_ID[tier], name: PRODUCT_NAME[tier], "metadata[heidi_tier]": tier }),
  });
  return "made";
}

/** The active Price for a plan at the owner's amount: found, or made (the key moved to it, the old one archived). */
async function ensurePrice(call: StripeCall, tier: SubscriptionTier, plan: SubscriptionPlan): Promise<{ id: string; made: boolean }> {
  const key = lookupKey(plan.id as SubscriptionPlanId);
  const listed = await call(`/v1/prices?active=true&limit=10&lookup_keys[]=${encodeURIComponent(key)}`, { method: "GET" });
  const prices = Array.isArray(listed.data) ? listed.data.filter(isRecord) : [];
  const same = prices.find((p) => {
    const recurring = isRecord(p.recurring) ? p.recurring : {};
    const product = typeof p.product === "string" ? p.product : isRecord(p.product) ? p.product.id : null;
    return (
      p.unit_amount === plan.price.amount &&
      String(p.currency).toLowerCase() === plan.price.currency.toLowerCase() &&
      recurring.interval === plan.interval &&
      product === PRODUCT_ID[tier]
    );
  });
  if (same && typeof same.id === "string") return { id: same.id, made: false };

  const form = new URLSearchParams({
    product: PRODUCT_ID[tier],
    unit_amount: String(plan.price.amount),
    currency: plan.price.currency.toLowerCase(),
    "recurring[interval]": plan.interval,
    lookup_key: key,
    transfer_lookup_key: "true",
    "metadata[plan_id]": plan.id,
  });
  const made = await call("/v1/prices", { method: "POST", form });
  if (typeof made.id !== "string") throw new StripeError("Stripe returned no price.", 502);
  for (const old of prices) {
    if (typeof old.id === "string" && old.id !== made.id) {
      await call(`/v1/prices/${old.id}`, { method: "POST", form: new URLSearchParams({ active: "false" }) }).catch(() => undefined);
    }
  }
  return { id: made.id, made: true };
}

/** Step 1. Returns the price ids by plan, for the portal. */
async function stepPrices(call: StripeCall, store: SetupStore, names: SetupNames): Promise<{ step: Step; prices: Partial<Record<SubscriptionPlanId, string>> }> {
  const prices: Partial<Record<SubscriptionPlanId, string>> = {};
  const priced = SUBSCRIPTION_TIERS.map((tier) => ({ tier, plans: tierPlans(tier, store.env) })).filter((t) => t.plans.length > 0);
  if (!priced.length) return { step: { id: "prices", state: "skipped", detail: "No price is set yet: set the prices above first." }, prices };
  try {
    let made = 0;
    for (const { tier, plans } of priced) {
      if ((await ensureProduct(call, tier)) === "made") made++;
      for (const plan of plans) {
        const price = await ensurePrice(call, tier, plan);
        if (price.made) made++;
        prices[plan.id as SubscriptionPlanId] = price.id;
        await store.save(names.price(plan.id as SubscriptionPlanId), priceSetting(price.id, plan.price.amount));
      }
    }
    const list = Object.keys(prices).join(", ");
    return { step: { id: "prices", state: made ? "done" : "exists", detail: made ? `Made or updated: ${list}.` : `Already there: ${list}.` }, prices };
  } catch (error) {
    return { step: { id: "prices", state: "failed", detail: message(error) }, prices };
  }
}

/** Step 2. */
async function stepPortal(call: StripeCall, store: SetupStore, names: SetupNames, prices: Partial<Record<SubscriptionPlanId, string>>, site: string): Promise<Step> {
  const form = new URLSearchParams({
    "business_profile[headline]": "Heidi",
    "business_profile[privacy_policy_url]": `${site}/de/privacy`,
    default_return_url: `${site}/de/settings#subscription`,
    "features[invoice_history][enabled]": "true",
    "features[payment_method_update][enabled]": "true",
    "features[subscription_cancel][enabled]": "true",
    "features[subscription_cancel][mode]": "at_period_end",
    "metadata[heidi]": PORTAL_MARK,
  });
  const byTier = SUBSCRIPTION_TIERS.map((tier) => ({ tier, ids: (["month", "year"] as const).map((i) => prices[`${tier}-${i}`]).filter((id): id is string => Boolean(id)) })).filter((t) => t.ids.length);
  // Switching needs something to switch to: two products, or two periods of one.
  const switching = byTier.reduce((n, t) => n + t.ids.length, 0) > 1;
  form.set("features[subscription_update][enabled]", switching ? "true" : "false");
  if (switching) {
    form.set("features[subscription_update][default_allowed_updates][0]", "price");
    form.set("features[subscription_update][proration_behavior]", "create_prorations");
    byTier.forEach((t, i) => {
      form.set(`features[subscription_update][products][${i}][product]`, PRODUCT_ID[t.tier]);
      t.ids.forEach((id, j) => form.set(`features[subscription_update][products][${i}][prices][${j}]`, id));
    });
  }
  try {
    const listed = await call("/v1/billing_portal/configurations?limit=100", { method: "GET" });
    const ours = (Array.isArray(listed.data) ? listed.data.filter(isRecord) : []).find(
      (c) => (isRecord(c.metadata) && c.metadata.heidi === PORTAL_MARK) || c.id === store.env[names.portal],
    );
    if (ours && typeof ours.id === "string") {
      await call(`/v1/billing_portal/configurations/${ours.id}`, { method: "POST", form });
      await store.save(names.portal, ours.id);
      return { id: "portal", state: "exists", detail: `Already there (${ours.id}), brought up to date${switching ? ": cancel, card, invoices, switching plans" : ": cancel, card, invoices"}.` };
    }
    const made = await call("/v1/billing_portal/configurations", { method: "POST", form });
    if (typeof made.id !== "string") throw new StripeError("Stripe returned no portal configuration.", 502);
    await store.save(names.portal, made.id);
    return { id: "portal", state: "done", detail: `Made (${made.id})${switching ? ": cancel, card, invoices, switching plans" : ": cancel, card, invoices"}.` };
  } catch (error) {
    return { id: "portal", state: "failed", detail: message(error) };
  }
}

/** Step 3. */
async function stepWebhook(call: StripeCall, store: SetupStore, names: SetupNames, site: string): Promise<Step> {
  const url = webhookUrl(site);
  const events = new URLSearchParams();
  WEBHOOK_EVENTS.forEach((event, i) => events.set(`enabled_events[${i}]`, event));
  try {
    const listed = await call("/v1/webhook_endpoints?limit=100", { method: "GET" });
    const found = (Array.isArray(listed.data) ? listed.data.filter(isRecord) : []).filter((e) => e.url === url);
    const secretKnown = Boolean(store.env[names.webhookSecret]?.trim());
    const keep = secretKnown ? (found.find((e) => e.id === store.env[names.endpoint]) ?? (found.length === 1 ? found[0] : undefined)) : undefined;
    if (keep && typeof keep.id === "string") {
      await call(`/v1/webhook_endpoints/${keep.id}`, { method: "POST", form: events });
      await store.save(names.endpoint, keep.id);
      return { id: "webhook", state: "exists", detail: `Already there (${keep.id}) at ${url}, with its signing secret; events brought up to date.` };
    }
    // An endpoint here whose secret is not known cannot be verified against: made again.
    for (const old of found) if (typeof old.id === "string") await call(`/v1/webhook_endpoints/${old.id}`, { method: "DELETE" });
    const form = new URLSearchParams(events);
    form.set("url", url);
    form.set("description", "Heidi: subscriptions and passes");
    const made = await call("/v1/webhook_endpoints", { method: "POST", form });
    if (typeof made.id !== "string" || typeof made.secret !== "string") throw new StripeError("Stripe returned no endpoint secret.", 502);
    await store.save(names.webhookSecret, made.secret);
    await store.save(names.endpoint, made.id);
    return {
      id: "webhook",
      state: "done",
      detail: `Made (${made.id}) at ${url}; its signing secret is stored.${found.length ? " An endpoint at the same address whose secret was not known here was replaced." : ""}`,
    };
  } catch (error) {
    return { id: "webhook", state: "failed", detail: message(error) };
  }
}

/** The three steps, in order: the portal needs the prices; the webhook needs nothing. */
export async function setUpStripe(opts: { secretKey: string; store: SetupStore; names: SetupNames; site?: string; fetch?: typeof fetch }): Promise<Step[]> {
  const call = stripeCall({ secretKey: opts.secretKey, baseUrl: stripeBase(opts.store.env), ...(opts.fetch ? { fetch: opts.fetch } : {}) });
  const site = (opts.site ?? SITE_URL).replace(/\/+$/, "");
  const prices = await stepPrices(call, opts.store, opts.names);
  const portal = await stepPortal(call, opts.store, opts.names, prices.prices, site);
  const webhook = await stepWebhook(call, opts.store, opts.names, site);
  return [prices.step, portal, webhook];
}
