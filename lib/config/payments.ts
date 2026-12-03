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
 * HEIDI PLUS: the subscription, in francs, through the same Stripe account.
 * Off until configured; NO PRICE IS WRITTEN HERE, every number is the
 * owner's, from the environment.
 *
 *   STRIPE_SECRET_KEY         as above; it must also be allowed to create
 *                             Coupons and Billing Portal sessions and read
 *                             Subscriptions
 *   HEIDI_PLUS_MONTH_CHF      the monthly price, in francs (`12` or `12.50`)
 *   HEIDI_PLUS_YEAR_CHF       the yearly price, in francs (optional)
 *   HEIDI_PLUS_INTRO_CHF      the monthly price during the intro (optional;
 *                             only with a monthly price, and lower than it)
 *   HEIDI_PLUS_INTRO_MONTHS   how many months the intro lasts, 1 to 12
 *   STRIPE_WEBHOOK_SECRET     the `whsec_…` secret of the endpoint at
 *                             /api/pay/webhook/stripe. Required for Plus: a
 *                             renewal is only ever heard of through it.
 *
 * The owner's proposal of 2026-12-03, which is NOT in the code and has to be
 * set to be true: CHF 12 a month, the first 3 months at CHF 6, CHF 99 a year
 * (31 % below twelve months). See `/owner/payments`.
 *
 * ON when the key, the webhook secret and at least one price are set (and,
 * for selling, `HEIDI_SALES_ENABLED`, like every rail). Bitcoin has no
 * recurring charge, so Plus is francs only; the one-time Bitcoin pass stays.
 */
export type PlusPlanId = "plus-month" | "plus-year";

export type PlusConfig = {
  secretKey: string;
  webhookSecret: string;
  baseUrl: string;
  plans: SubscriptionPlan[];
};

const INTRO_MONTHS_MAX = 12;

/** The intro, when it is set, valid, and cheaper than the monthly price. */
function plusIntro(env: Env, month: number | null): SubscriptionPlan["intro"] {
  const amount = rappen(env.HEIDI_PLUS_INTRO_CHF);
  const months = Number(env.HEIDI_PLUS_INTRO_MONTHS?.trim());
  if (month === null || amount === null || amount >= month) return null;
  if (!Number.isInteger(months) || months < 1 || months > INTRO_MONTHS_MAX) return null;
  return { amount: { amount, currency: "CHF" }, months };
}

/** The Plus plans the owner priced, without asking whether they can be sold. */
export function plusPlans(env: Env = process.env): SubscriptionPlan[] {
  const month = rappen(env.HEIDI_PLUS_MONTH_CHF);
  const year = rappen(env.HEIDI_PLUS_YEAR_CHF);
  const plans: SubscriptionPlan[] = [];
  if (month !== null) plans.push({ id: "plus-month", interval: "month", price: { amount: month, currency: "CHF" }, intro: plusIntro(env, month) });
  if (year !== null) plans.push({ id: "plus-year", interval: "year", price: { amount: year, currency: "CHF" } });
  return plans;
}

/** null: Plus is not switched on. */
export function plusConfig(env: Env = process.env): PlusConfig | null {
  const secretKey = env.STRIPE_SECRET_KEY?.trim();
  const webhookSecret = env.STRIPE_WEBHOOK_SECRET?.trim();
  const plans = plusPlans(env);
  if (!secretKey || !webhookSecret || !plans.length) return null;
  return { secretKey, webhookSecret, baseUrl: (env.STRIPE_API_BASE?.trim() || "https://api.stripe.com").replace(/\/+$/, ""), plans };
}

export const isPlusPlan = (planId: string): planId is PlusPlanId => planId === "plus-month" || planId === "plus-year";
