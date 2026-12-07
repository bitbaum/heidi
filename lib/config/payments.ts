import type { Plan, SubscriptionPlan } from "@bitbaum/paykit/checkout";

/**
 * Who is paid and what Heidi sells, read from config and nowhere else.
 *
 * Learners pay Heidi in Bitcoin on OrangeCat, straight into the wallet behind
 * Heidi's own OrangeCat project. The payee is that project's ID: OrangeCat
 * resolves the wallet, and no wallet address is written in this repository or
 * copied by hand anywhere. No price is written here either: a price in the
 * code is a claim nobody decided.
 *
 * A pass also starts from a code the owner issued (`lib/pay/codes.ts`). That
 * needs nothing from this file: no price, no payee, no OrangeCat.
 *
 * And a pass can be paid in francs, through a Stripe account, by card, TWINT
 * or whatever else that account has switched on (`cardConfig` below). That is
 * a second RAIL beside Bitcoin, off until its own key and its own price are
 * set, and each rail is on or off by itself.
 *
 * TWO THINGS HANG ON THIS FILE.
 *
 * 1. THE LINK: the button on /pass that opens the payee's public page on
 *    OrangeCat (`payee().url`). It needs no configuration, and it is shown
 *    only beside the passes: a payment there grants nothing here, so while
 *    no pass is sold the page offers no payment at all.
 *
 * 2. THE AUTOMATIC PASS, off until configured: Heidi asks OrangeCat for an
 *    invoice through `@bitbaum/paykit`, remembers which learner it was for,
 *    and grants a time-boxed pass when OrangeCat reports the payment settled.
 *    It is ON when at least one price is set; until then /pass says it is not
 *    switched on, and no route creates anything.
 *
 *   HEIDI_SALES_ENABLED         the master switch (`./sales.ts`), off by
 *                               default: off beats any price below
 *   ORANGECAT_PAY_ENTITY_ID     the OrangeCat entity that is paid
 *                               (default: Heidi's project)
 *   ORANGECAT_PAY_ENTITY_TYPE   what kind it is; default `project`
 *   ORANGECAT_BASE_URL          default https://orangecat.ch
 *   HEIDI_PASS_30_SATS          price of 30 days, in whole sats
 *   HEIDI_PASS_365_SATS         price of 365 days, in whole sats (optional)
 *   ORANGECAT_API_KEY           an `ock_…` integration key with the scopes
 *                               payments.write and payments.read (optional:
 *                               without it, and whenever the key's owner is
 *                               the payee, paykit uses OrangeCat's
 *                               account-less payment call)
 *   ORANGECAT_WEBHOOK_SECRET    the `ock_whk_…` secret of the endpoint that
 *                               delivers `payment.settled` to
 *                               /api/pay/webhook (optional: without it the
 *                               checkout page's own poll settles)
 */
const HEIDI_ORANGECAT_PROJECT = "01affb7e-b5f6-45d8-a9a4-20bff670d013";

type Env = Record<string, string | undefined>;

export type Payee = {
  entityId: string;
  entityType: string;
  baseUrl: string;
  /** The payee's public page on OrangeCat, where a payment is made by hand. */
  url: string;
};

export function payee(env: Env = process.env): Payee {
  const configured = env.ORANGECAT_PAY_ENTITY_ID?.trim();
  const entityId = configured && /^[0-9a-f-]{36}$/i.test(configured) ? configured : HEIDI_ORANGECAT_PROJECT;
  const entityType = env.ORANGECAT_PAY_ENTITY_TYPE?.trim() || "project";
  const baseUrl = (env.ORANGECAT_BASE_URL?.trim() || "https://orangecat.ch").replace(/\/+$/, "");
  return { entityId, entityType, baseUrl, url: `${baseUrl}/${entityType}s/${entityId}` };
}

/** The passes that can exist. Which of them are sold is decided by which have a price. */
const PASSES = [
  { id: "month", days: 30, env: "HEIDI_PASS_30_SATS" },
  { id: "year", days: 365, env: "HEIDI_PASS_365_SATS" },
] as const;

/** How long a pass lasts, by its id. Null for an id that is not a pass. */
export function passDays(planId: string): number | null {
  return PASSES.find((p) => p.id === planId)?.days ?? null;
}

export type PaymentsConfig = Payee & {
  apiKey: string | null;
  webhookSecret: string | null;
  plans: Plan[];
};

function sats(value: string | undefined): number | null {
  if (!value || !/^\d{1,12}$/.test(value.trim())) return null;
  const n = Number(value.trim());
  return n > 0 ? n : null;
}

/** null: the automatic pass is not switched on. */
export function paymentsConfig(env: Env = process.env): PaymentsConfig | null {
  const to = payee(env);
  const plans: Plan[] = [];
  for (const pass of PASSES) {
    const amount = sats(env[pass.env]);
    if (amount) plans.push({ id: pass.id, days: pass.days, price: { amount, currency: "SAT" }, providerRef: to.entityId });
  }
  if (!plans.length) return null;

  return {
    ...to,
    apiKey: env.ORANGECAT_API_KEY?.trim() || null,
    webhookSecret: env.ORANGECAT_WEBHOOK_SECRET?.trim() || null,
    plans,
  };
}

/**
 * PAYING IN FRANCS, off until configured.
 *
 *   STRIPE_SECRET_KEY        a secret or restricted key (`sk_…`, `rk_…`) that
 *                            may write and read Checkout Sessions
 *   HEIDI_PASS_30_CHF        price of 30 days, in francs (`12` or `12.50`)
 *   HEIDI_PASS_365_CHF       price of 365 days, in francs (optional)
 *   STRIPE_WEBHOOK_SECRET    the `whsec_…` secret of the endpoint that
 *                            delivers `checkout.session.completed` to
 *                            /api/pay/webhook/stripe (optional: without it
 *                            the checkout page's own poll settles)
 *   STRIPE_API_BASE          default https://api.stripe.com
 *
 * ON when the key and at least one price are set. Which methods a buyer is
 * offered is not decided here or anywhere in Heidi: it is what the Stripe
 * account has switched on in its Dashboard. TWINT appears for a price in CHF
 * once the account has it. No card number reaches Heidi; the page is
 * Stripe's.
 */
const CARD_PASSES = [
  { id: "month", days: 30, env: "HEIDI_PASS_30_CHF" },
  { id: "year", days: 365, env: "HEIDI_PASS_365_CHF" },
] as const;

export type CardConfig = {
  secretKey: string;
  webhookSecret: string | null;
  baseUrl: string;
  plans: Plan[];
};

/** `12`, `12.5` or `12.50` as rappen. Null for anything else, and for nothing. */
function rappen(value: string | undefined): number | null {
  const match = value?.trim().match(/^(\d{1,5})(?:\.(\d{1,2}))?$/);
  if (!match) return null;
  const amount = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return amount > 0 ? amount : null;
}

/**
 * The price of a pass in francs as the owner set it, whatever rail takes the
 * payment: the pass costs this many francs even when the buyer pays it in
 * Bitcoin. Rappen, or null when it is not set.
 */
/**
 * What the one-time pass costs, in Rappen: CHF 12 for 30 days, CHF 99 for a
 * year (owner, 2026-12-06). The page says these while the pass is not on sale
 * yet; a checkout is still opened only at a price set in the settings
 * (`HEIDI_PASS_30_CHF`, `HEIDI_PASS_365_CHF`), so nothing sells by default.
 */
export const PASS_LIST_PRICE = { month: 1200, year: 9900 } as const;

export function chfPrice(planId: string, env: Env = process.env): number | null {
  const pass = CARD_PASSES.find((p) => p.id === planId);
  return pass ? rappen(env[pass.env]) : null;
}

/** null: paying in francs is not switched on. */
export function cardConfig(env: Env = process.env): CardConfig | null {
  const secretKey = env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) return null;
  const plans: Plan[] = [];
  for (const pass of CARD_PASSES) {
    const amount = rappen(env[pass.env]);
    // `providerRef` is what the line on Stripe's page is told apart by, not a
    // Stripe object: the price is stated on every session, so there is
    // nothing to create in the Dashboard before the first sale.
    if (amount) plans.push({ id: pass.id, days: pass.days, price: { amount, currency: "CHF" }, providerRef: `heidi-pass-${pass.days}` });
  }
  if (!plans.length) return null;
  return {
    secretKey,
    webhookSecret: env.STRIPE_WEBHOOK_SECRET?.trim() || null,
    baseUrl: (env.STRIPE_API_BASE?.trim() || "https://api.stripe.com").replace(/\/+$/, ""),
    plans,
  };
}

/**
 * What a pass changes: the person's own allowances (`lib/config/caps.ts`:
 * the daily chat count, server voice, dictation) and the route their chat
 * takes (`lib/domain/model/chain.ts`, `pass-model.ts`). Everything else in
 * Heidi is the same with and without a pass.
 *
 * Only a legacy fallback now: `HEIDI_FREE_TURNS_PER_DAY` set without
 * `HEIDI_CAP_PASS_DAILY` gives a pass this many times the free number.
 */
export const PASS_CHAT_MULTIPLIER = 3;

/**
 * HEIDI PLUS AND HEIDI MAX: the subscriptions, in francs, through the same
 * Stripe account. Off until configured; NO PRICE IS WRITTEN HERE, every
 * number is the owner's: set in the back office (Money → «Zahlungen»,
 * stored in Postgres by `lib/pay/settings.ts`) or in the environment, the
 * stored value first.
 *
 *   STRIPE_SECRET_KEY          as above; it must also be allowed to create
 *                              Products, Prices, Coupons, Webhook endpoints,
 *                              Billing Portal configurations and sessions,
 *                              and read Subscriptions («Stripe einrichten»
 *                              uses all of them)
 *   STRIPE_WEBHOOK_SECRET      the `whsec_…` secret of the endpoint at
 *                              /api/pay/webhook/stripe. Required: a renewal
 *                              is only ever heard of through it. «Stripe
 *                              einrichten» makes the endpoint and stores it.
 *   HEIDI_<TIER>_MONTH_CHF     the monthly price, in francs (`12` or `12.50`)
 *   HEIDI_<TIER>_YEAR_CHF      the yearly price, in francs (optional)
 *   HEIDI_<TIER>_INTRO_CHF     the monthly price during the intro (optional;
 *                              only with a monthly price, and lower than it)
 *   HEIDI_<TIER>_INTRO_MONTHS  how many months the intro lasts, 1 to 12
 *
 * where <TIER> is PLUS or MAX. The monthly and yearly prices have DEFAULTS
 * (`SUBSCRIPTION_PRICE_DEFAULTS`, decided 2026-12-06): Plus CHF 9 a month or
 * CHF 79 a year, Max CHF 15 a month or CHF 129 a year. A value the owner
 * stored, or one in the environment, replaces its default. There is no
 * default intro price: an intro exists only where the owner sets one.
 *
 * A subscription is SOLD when the key, the webhook secret and at least one
 * price are set, and `HEIDI_SALES_ENABLED` is on, like every rail. Bitcoin
 * has no recurring charge, so the subscriptions are francs only; the
 * one-time Bitcoin pass stays, and gives what Plus gives.
 */
export const SUBSCRIPTION_TIERS = ["plus", "max"] as const;
export type SubscriptionTier = (typeof SUBSCRIPTION_TIERS)[number];
export type Interval = "month" | "year";
export type SubscriptionPlanId = `${SubscriptionTier}-${Interval}`;

/** The environment names of one tier's prices: the same four for each. */
export function priceNames(tier: SubscriptionTier) {
  const t = tier.toUpperCase();
  return {
    month: `HEIDI_${t}_MONTH_CHF`,
    intro: `HEIDI_${t}_INTRO_CHF`,
    introMonths: `HEIDI_${t}_INTRO_MONTHS`,
    year: `HEIDI_${t}_YEAR_CHF`,
  } as const;
}

export type SubscriptionConfig = {
  secretKey: string;
  webhookSecret: string;
  baseUrl: string;
  /** Every priced plan of every tier. */
  plans: SubscriptionPlan[];
};

const INTRO_MONTHS_MAX = 12;

/** The intro, when it is set, valid, and cheaper than the monthly price. */
function introOf(env: Env, tier: SubscriptionTier, month: number | null): SubscriptionPlan["intro"] {
  const names = priceNames(tier);
  const amount = rappen(env[names.intro]);
  const months = Number(env[names.introMonths]?.trim());
  if (month === null || amount === null || amount >= month) return null;
  if (!Number.isInteger(months) || months < 1 || months > INTRO_MONTHS_MAX) return null;
  return { amount: { amount, currency: "CHF" }, months };
}

/**
 * What Plus and Max cost when nothing else is set, in francs (the owner's
 * decision of 2026-12-06). A price is a fact of the plan, shown on /plans
 * whether or not anything can be bought; selling still needs the Stripe key,
 * the webhook secret and `HEIDI_SALES_ENABLED`.
 */
export const SUBSCRIPTION_PRICE_DEFAULTS = {
  plus: { month: "9", year: "79" },
  max: { month: "15", year: "129" },
} as const satisfies Record<SubscriptionTier, Record<Interval, string>>;

/** The price as set (stored or environment), else the tier's default. */
function priceOf(env: Env, name: string, fallback: string): number | null {
  return rappen(env[name]?.trim() ? env[name] : fallback);
}

/** One tier's plans at the owner's prices (or the defaults), without asking whether they can be sold. */
export function tierPlans(tier: SubscriptionTier, env: Env = process.env): SubscriptionPlan[] {
  const names = priceNames(tier);
  const month = priceOf(env, names.month, SUBSCRIPTION_PRICE_DEFAULTS[tier].month);
  const year = priceOf(env, names.year, SUBSCRIPTION_PRICE_DEFAULTS[tier].year);
  const plans: SubscriptionPlan[] = [];
  if (month !== null) plans.push({ id: `${tier}-month`, interval: "month", price: { amount: month, currency: "CHF" }, intro: introOf(env, tier, month) });
  if (year !== null) plans.push({ id: `${tier}-year`, interval: "year", price: { amount: year, currency: "CHF" } });
  return plans;
}

/** The Plus plans the owner priced. */
export const plusPlans = (env: Env = process.env): SubscriptionPlan[] => tierPlans("plus", env);

/** Every subscription plan of every tier the owner priced. */
export function subscriptionPlans(env: Env = process.env): SubscriptionPlan[] {
  return SUBSCRIPTION_TIERS.flatMap((tier) => tierPlans(tier, env));
}

export function stripeBase(env: Env = process.env): string {
  return (env.STRIPE_API_BASE?.trim() || "https://api.stripe.com").replace(/\/+$/, "");
}

/** null: no subscription can be taken out (no key, no webhook secret, or no price at all). */
export function subscriptionConfig(env: Env = process.env): SubscriptionConfig | null {
  const secretKey = env.STRIPE_SECRET_KEY?.trim();
  const webhookSecret = env.STRIPE_WEBHOOK_SECRET?.trim();
  const plans = subscriptionPlans(env);
  if (!secretKey || !webhookSecret || !plans.length) return null;
  return { secretKey, webhookSecret, baseUrl: stripeBase(env), plans };
}

export const isSubscriptionPlan = (planId: string | null | undefined): planId is SubscriptionPlanId =>
  typeof planId === "string" && /^(plus|max)-(month|year)$/.test(planId);

export function planIdOf(tier: SubscriptionTier, interval: Interval): SubscriptionPlanId {
  return `${tier}-${interval}`;
}

/**
 * Is a Stripe key a test key or a live one, read from its prefix
 * (https://docs.stripe.com/keys: `sk_test_`/`sk_live_`, and `rk_` for a
 * restricted key). Null for anything that is not a Stripe key.
 */
export function stripeKeyMode(key: string | null | undefined): "test" | "live" | null {
  const value = key?.trim() ?? "";
  if (/^(sk|rk)_test_/.test(value)) return "test";
  if (/^(sk|rk)_live_/.test(value)) return "live";
  return null;
}
