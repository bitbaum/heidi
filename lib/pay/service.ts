import { applySettlement, type Entitlement, type PaymentProvider, type Plan, type SettlementOutcome } from "@bitbaum/paykit/checkout";
import { OrangeCatError, orangeCatProvider } from "@bitbaum/paykit/orangecat";
import { cardConfig, isSubscriptionPlan, paymentsConfig, type CardConfig, type PaymentsConfig } from "../config/payments.ts";
import { ORANGECAT_PLAN_PROVIDER, orderState } from "./orangecat-plans.ts";
import { overlapFor, plusCheckoutState } from "./plus.ts";
import { payEnv } from "./settings.ts";
import { holderOf, type Holder, type Tier } from "./tier.ts";
import { salesEnabled } from "../config/sales.ts";
import { SITE_URL } from "../config/site.ts";
import { dbConfigured } from "../db/index.ts";
import { countPlans } from "./plans-count.ts";
import { entitlementOf, entitlementStore, openCheckout, ownCheckout, saveCheckout, type CheckoutRow } from "./store.ts";
import { STRIPE_PROVIDER_ID, StripeError, stripeProvider } from "@bitbaum/paykit/stripe";
import { sessionSecret } from "../auth/secret.ts";
import { gifts, type GiftView, type GiftWishes } from "./gifts.ts";

/**
 * Selling a pass. Everything that moves or checks money is
 * `@bitbaum/paykit`; this file only joins it to Heidi's config and database.
 *
 * RAILS. A pass is sold on one or more rails, each a paykit provider with its
 * own prices: `bitcoin` (OrangeCat, in sats) and `card` (Stripe, in francs:
 * cards, TWINT, wallets). Each is on or off by its own configuration, and
 * nothing here assumes which. A stored checkout says which provider made it,
 * so reading and settling it never has to guess.
 */

export type RailId = "bitcoin" | "card";

/** A rail as a page may show it: what it is and what it sells. No key, no secret. */
export type RailOffer = { id: RailId; plans: Plan[] };

const ORANGECAT_PROVIDER = "orangecat";

export function providerFor(config: PaymentsConfig): PaymentProvider {
  return orangeCatProvider({
    baseUrl: config.baseUrl,
    entityType: config.entityType,
    ...(config.apiKey ? { apiKey: config.apiKey } : {}),
    ...(config.webhookSecret ? { webhookSecret: config.webhookSecret } : {}),
  });
}

/** The languages Stripe's page speaks among Heidi's. For the others Stripe goes by the browser. */
const STRIPE_LOCALES: Record<string, string> = { de: "de", gsw: "de", fr: "fr", it: "it", en: "en", ru: "ru" };

/**
 * Stripe's provider for one buyer's language.
 *
 * The way back is the same checkout page a Bitcoin invoice has: Stripe puts
 * the session's id where `{CHECKOUT_SESSION_ID}` stands, and that id is the
 * checkout's.
 */
export function cardProviderFor(config: CardConfig, opts: { locale?: string; productName?: (plan: Plan) => string } = {}): PaymentProvider {
  const prefix = opts.locale ? `/${opts.locale}` : "";
  const stripeLocale = opts.locale ? STRIPE_LOCALES[opts.locale] : undefined;
  return stripeProvider({
    secretKey: config.secretKey,
    baseUrl: config.baseUrl,
    // Stripe is told nothing about the Heidi account; the stored checkout is the link back.
    sendReference: false,
    successUrl: `${SITE_URL}${prefix}/pass/checkout/{CHECKOUT_SESSION_ID}`,
    cancelUrl: `${SITE_URL}${prefix}/plans`,
    ...(config.webhookSecret ? { webhookSecret: config.webhookSecret } : {}),
    ...(stripeLocale ? { locale: stripeLocale } : {}),
    ...(opts.productName ? { productName: opts.productName } : {}),
  });
}

/**
 * Is anything sold here, and on which rails.
 *
 * Only configuration and a database decide it. Whether a payee can actually
 * receive is not asked here: the wallet behind the OrangeCat project is not
 * on its public record, and a Stripe key is only proven by a call. So the
 * honest test is asking for a checkout, and a refusal is shown then.
 *
 * `config` is the Bitcoin rail's, kept by name because the webhook and the
 * link to OrangeCat read it; null when only francs are taken.
 */
export type PaymentsState = { state: "off" } | { state: "on"; rails: RailOffer[]; config: PaymentsConfig | null; card: CardConfig | null };

type Env = Record<string, string | undefined>;

/**
 * `env` is the owner's settings over the environment (`payEnv`), as /plans
 * reads them: the master switch and the Stripe key can be set in «Zahlungen»
 * alone, and a route that read `process.env` instead sold while the page
 * said «coming soon», or refused while the page offered a button.
 */
export function paymentsState(env: Env = process.env): PaymentsState {
  // The master switch (`lib/config/sales.ts`) comes first: off beats a price.
  if (!dbConfigured() || !salesEnabled(env)) return { state: "off" };
  const config = paymentsConfig(env);
  const card = cardConfig(env);
  const rails: RailOffer[] = [];
  // Francs first: it is what most people here have in their pocket.
  if (card) rails.push({ id: "card", plans: card.plans });
  if (config) rails.push({ id: "bitcoin", plans: config.plans });
  return rails.length ? { state: "on", rails, config, card } : { state: "off" };
}

/** The plans a stored checkout's provider sells, for settling it. Empty when that rail has been switched off since. */
function plansOf(provider: string, env: Env): Plan[] {
  if (provider === STRIPE_PROVIDER_ID) return cardConfig(env)?.plans ?? [];
  return paymentsConfig(env)?.plans ?? [];
}

export type StartResult =
  | { ok: true; checkout: CheckoutRow }
  | { ok: false; status: 400 | 409 | 502 | 503; error: "off" | "unknown-plan" | "overlap" | "provider"; message?: string };

/**
 * Something this person can pay for this plan on this rail: the one still
 * open, or a new one.
 *
 * WHAT IS SHOWN WHEN THE PROVIDER REFUSES. OrangeCat's own sentence is
 * written for the payer ("The owner has not connected a Bitcoin wallet
 * yet."), so it is passed on. Nothing else is: Stripe's sentences are written
 * for whoever holds the key, and a network failure's is `fetch failed`, which
 * used to be printed under the pay button. Those are logged, and the page
 * says only that it did not work.
 */
export async function startCheckout(
  actorId: string,
  planId: string,
  opts: {
    rail?: RailId;
    locale?: string;
    productName?: (plan: Plan) => string;
    /** A gift: a pass for somebody else (`gifts.ts`). Paying it gives the buyer nothing and mints one code. */
    gift?: GiftWishes;
    /** The owner's settings over the environment; read here when not given. */
    env?: Env;
  } = {},
): Promise<StartResult> {
  if (!dbConfigured()) return { ok: false, status: 503, error: "off" };
  const env = opts.env ?? (await payEnv());
  // No invoice is made while sales are off, whatever is configured.
  if (!salesEnabled(env)) return { ok: false, status: 503, error: "off" };
  const rail = opts.rail ?? "bitcoin";
  const config = rail === "bitcoin" ? paymentsConfig(env) : null;
  const card = rail === "card" ? cardConfig(env) : null;
  const plans = config?.plans ?? card?.plans;
  if (!plans) return { ok: false, status: 503, error: "off" };
  const plan = plans.find((p) => p.id === planId);
  if (!plan) return { ok: false, status: 400, error: "unknown-plan" };
  // A pass for oneself on top of a subscription would be paid twice for the
  // same days, and its plan id would replace the subscription's on the
  // entitlement row (Max read as Plus until the next renewal). The
  // subscription is managed in Stripe's portal instead, as /api/pay/subscribe
  // already says for a second subscription. A gift is for somebody else.
  if (!opts.gift && (await overlapFor(actorId))?.kind === "subscription") return { ok: false, status: 409, error: "overlap" };

  const providerId = card ? STRIPE_PROVIDER_ID : ORANGECAT_PROVIDER;
  // A gift is always its own checkout: two gifts are two codes, and each carries its own wishes.
  const open = opts.gift ? null : await openCheckout(actorId, plan.id, providerId);
  if (open && open.amount === plan.price.amount && open.currency === plan.price.currency) return { ok: true, checkout: open };

  try {
    const provider = card ? cardProviderFor(card, opts) : providerFor(config as PaymentsConfig);
    const checkout = await provider.createCheckout({ plan, reference: actorId });
    await saveCheckout(checkout, opts.gift ? { wishes: opts.gift } : undefined);
    const row = await ownCheckout(checkout.id, actorId);
    if (!row) return { ok: false, status: 502, error: "provider" };
    return { ok: true, checkout: row };
  } catch (error) {
    // An OrangeCat refusal (4xx) is a sentence for the payer; a 5xx, a
    // timeout or a network error is not.
    const answered = error instanceof OrangeCatError && error.status >= 400 && error.status < 500;
    if (!answered) {
      const status = error instanceof StripeError ? ` ${error.status}` : "";
      console.error(`[pay] no checkout on ${rail}: ${error instanceof Error ? error.name : "unknown"}${status}`);
    }
    return { ok: false, status: 502, error: "provider", ...(answered ? { message: (error as Error).message } : {}) };
  }
}

export type CheckoutView = {
  id: string;
  /** Which rail it was made on: the page draws an invoice for Bitcoin and a way to the payment page for the others (`orangecat`: Plus or Max bought there). */
  rail: RailId | "orangecat";
  planId: string;
  amount: number;
  currency: string;
  invoice: string | null;
  payUrl: string | null;
  expiresAt: string | null;
  state: "pending" | "paid" | "expired" | "failed";
  entitlement: Entitlement | null;
  /** A paid gift: its code, for the buyer to pass on, and where it stands. Absent for the buyer's own pass. */
  gift?: (GiftView & { code: string }) | null;
  kind: "self" | "gift";
};

/**
 * Where a checkout stands, asking its provider when Heidi does not know yet.
 *
 * This is the fallback for a webhook that is late, not registered or lost:
 * the page the buyer is looking at asks, and a `paid` answer settles through
 * the same `applySettlement` the webhook uses, so whichever arrives first
 * grants the pass and the other is a duplicate. For a payment in francs it
 * is also the normal path back: Stripe returns the buyer to this page.
 */
export async function checkoutView(id: string, actorId: string): Promise<CheckoutView | null> {
  const row = await ownCheckout(id, actorId);
  if (!row) return null;
  const isCard = row.provider === STRIPE_PROVIDER_ID;
  const base = {
    id: row.id,
    rail: (row.provider === ORANGECAT_PLAN_PROVIDER ? "orangecat" : isCard ? "card" : "bitcoin") as CheckoutView["rail"],
    planId: row.planId,
    amount: row.amount,
    currency: row.currency,
    invoice: row.invoice,
    payUrl: row.payUrl,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    kind: (row.kind === "gift" ? "gift" : "self") as "self" | "gift",
  };
  // A gift never shows the buyer a pass of their own: it shows the code.
  const paid = async (): Promise<CheckoutView> =>
    row.kind === "gift"
      ? { ...base, state: "paid", entitlement: null, gift: await gifts.forCheckout(row.id, actorId, sessionSecret()) }
      : { ...base, state: "paid", entitlement: await entitlementOf(actorId) };
  if (row.settledAt) return paid();
  // Bought on OrangeCat: its receipt settles the order, whenever it arrives. Nobody is asked.
  if (row.provider === ORANGECAT_PLAN_PROVIDER) return { ...base, state: orderState(row), entitlement: null };

  // Heidi Plus: Stripe brings the subscriber back here; reading the session
  // starts Plus at once, whichever of this and the webhook comes first.
  if (isSubscriptionPlan(row.planId)) {
    let state: CheckoutView["state"] = "pending";
    try {
      state = await plusCheckoutState(row);
    } catch {
      if (row.expiresAt && row.expiresAt.getTime() < Date.now()) state = "expired";
    }
    return { ...base, state, entitlement: state === "paid" ? await entitlementOf(actorId) : null };
  }

  const env = await payEnv();
  const card = isCard ? cardConfig(env) : null;
  const config = isCard ? null : paymentsConfig(env);
  const provider = card ? cardProviderFor(card) : config ? providerFor(config) : null;
  // The rail was switched off after this checkout was made: nothing can be asked.
  if (!provider) return { ...base, state: "pending", entitlement: null };

  let state: CheckoutView["state"] = "pending";
  try {
    const status = await provider.status({ id: row.id, ...(row.handle ? { handle: row.handle } : {}) });
    state = status.state;
    if (status.state === "paid") {
      await settle(
        { provider: row.provider, externalId: row.id, amount: null, providerRef: null, eventId: null },
        plansOf(row.provider, env),
        status.paidAt ? new Date(status.paidAt) : new Date(),
      );
    }
  } catch {
    // The provider could not be asked. Past its expiry the checkout is dead either way.
    if (row.expiresAt && row.expiresAt.getTime() < Date.now()) state = "expired";
  }
  return state === "paid" ? paid() : { ...base, state, entitlement: null };
}

/** Grant what a settled payment bought, once. `plans` are those of the rail the payment came in on. */
export function settle(
  event: Parameters<typeof applySettlement>[0]["event"],
  plans: readonly Plan[],
  paidAt: Date = new Date(),
): Promise<SettlementOutcome> {
  return applySettlement({ event, plans, store: entitlementStore, paidAt }).then(async (outcome) => {
    // One more paid pass on the owner's path (`go:plans:paid`, the funnel's `paid`): a total, never a person.
    // Counted under the plan the checkout sold, not the pass it extended (a gift leaves the buyer's own as it was).
    if (outcome.outcome === "granted") {
      const sold = await entitlementStore.findCheckout(event.externalId).catch(() => null);
      await countPlans("paid", sold?.planId ?? "");
    }
    return outcome;
  });
}

/**
 * Can anybody hold a pass on this deployment at all.
 *
 * A database and nothing else. Whether passes are SOLD here is a different
 * question (`paymentsState`): a pass also comes from a code the owner issued
 * (`codes.ts`), and that needs no price and no OrangeCat.
 */
export function passesEnabled(): boolean {
  return dbConfigured();
}

/**
 * Does this person hold a pass that has not run out: Plus or Max, by
 * subscription, by a one-time pass or by a code. The same question as
 * "is their tier not free" (`tier.ts`), asked there.
 */
export async function hasPass(actorId: string | null | undefined): Promise<boolean> {
  return (await passHolder(actorId)) !== null;
}

const SESSION_COOKIE = /session_token=/;

/**
 * Does whoever is making this request hold a pass.
 *
 * Nobody without a session cookie holds one, so for them this reads nothing:
 * not the session, not the database, not even the account module, which is
 * imported at that moment rather than at the top. That used to be guarded by
 * "payments are switched on"; a pass from a code exists while they are off,
 * so the guard is now the cookie.
 */
export async function callerHasPass(request: Request): Promise<boolean> {
  return (await callerPassHolder(request)) !== null;
}

/** Somebody whose pass has not run out, when it does, and which tier it gives. */
export type PassHolder = Holder;

/** The pass this person holds, or null. Reads the database once. */
export async function passHolder(actorId: string | null | undefined): Promise<PassHolder | null> {
  if (!passesEnabled()) return null;
  return holderOf(actorId);
}

/** The pass held by whoever makes this request. Nobody without a session cookie holds one, and nothing is read for them. */
export async function callerPassHolder(request: Request): Promise<PassHolder | null> {
  if (!passesEnabled() || !SESSION_COOKIE.test(request.headers.get("cookie") ?? "")) return null;
  const { auth, authEnabled } = await import("../auth/index.ts");
  if (!authEnabled) return null;
  return passHolder((await auth())?.actorId);
}

/** The tier of whoever makes this request: free, plus or max (`tier.ts`). */
export async function callerTier(request: Request): Promise<Tier> {
  return (await callerPassHolder(request).catch(() => null))?.tier ?? "free";
}

