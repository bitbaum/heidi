import { caps } from "../config/caps.ts";
import { cardConfig, paymentsConfig, plusConfig, plusPlans } from "../config/payments.ts";
import { salesEnabled } from "../config/sales.ts";
import { SITE_URL } from "../config/site.ts";
import { dbConfigured } from "../db/index.ts";
import { passModelConfigured } from "../domain/model/pass-model.ts";
import { ownerConfigured } from "../domain/owner/gate.ts";
import { serverVoiceConfigured } from "../voice/server-tts.ts";

/**
 * What it takes to switch each way of paying on, read from the running
 * server: the owner's checklist on `/owner/payments`.
 *
 * NAMES, NEVER VALUES. Each line says whether a variable is set and nothing
 * about what it is set to: the page is the owner's, and it is still a page.
 *
 * Every step that is not a variable (a Stripe account, TWINT switched on in
 * it, a webhook endpoint registered there) is written as the thing to do,
 * with the address to paste, because those are done on the provider's site
 * and this server cannot see them.
 */

type Env = Record<string, string | undefined>;

export type Check = {
  name: string;
  set: boolean;
  optional?: boolean;
  note: string;
  /**
   * A value the owner was offered, never applied: it is shown beside the
   * line as "proposal", and the page says the decision is the owner's.
   */
  proposal?: string;
};

export type Rail = {
  id: "plus" | "card" | "bitcoin" | "codes" | "model" | "voice" | "caps";
  title: string;
  on: boolean;
  /** One sentence: what is sold, or what is missing. */
  summary: string;
  checks: Check[];
  /** Done on the provider's site; this server cannot see them. */
  steps: string[];
};

const has = (env: Env, name: string) => Boolean(env[name]?.trim());

export function readiness(env: Env = process.env): { database: boolean; rails: Rail[] } {
  const database = dbConfigured();
  const card = cardConfig(env);
  const bitcoin = paymentsConfig(env);
  const selling = salesEnabled(env);
  const limits = caps(env);
  const stripeHook = `${SITE_URL}/api/pay/webhook/stripe`;
  const plus = plusConfig(env);
  const plusPriced = plusPlans(env);
  const orangecatHook = `${SITE_URL}/api/pay/webhook`;

  return {
    database,
    rails: [
      {
        id: "plus",
        title: "Heidi Plus: the subscription in francs (Stripe)",
        on: database && plus !== null && selling,
        summary: plus
          ? `${selling ? "On" : "Ready, but HEIDI_SALES_ENABLED is not on"}. ${plus.plans
              .map((p) =>
                p.interval === "month"
                  ? `CHF ${(p.price.amount / 100).toFixed(2)} a month${p.intro ? `, the first ${p.intro.months} months CHF ${(p.intro.amount.amount / 100).toFixed(2)}` : ""}`
                  : `CHF ${(p.price.amount / 100).toFixed(2)} a year`,
              )
              .join("; ")}.`
          : plusPriced.length
            ? "Off: prices are set, but the Stripe key or the webhook secret is missing. A renewal is only ever heard of through the webhook, so Plus is not sold without it."
            : "Off until a Stripe key, the webhook secret and at least one Plus price are set. Until then /plans shows Plus as «Coming soon» with the notify form.",
        checks: [
          { name: "HEIDI_SALES_ENABLED=1", set: selling, note: "The master switch, the same as for every rail." },
          { name: "STRIPE_SECRET_KEY", set: has(env, "STRIPE_SECRET_KEY"), note: "Secret key, or a restricted key that may write Checkout Sessions, Coupons and Customer portal sessions and read and cancel Subscriptions." },
          {
            name: "STRIPE_WEBHOOK_SECRET",
            set: has(env, "STRIPE_WEBHOOK_SECRET"),
            note: "The endpoint's whsec_… secret. Required for Plus: renewals, cancellations and failed payments arrive only through it.",
          },
          { name: "HEIDI_PLUS_MONTH_CHF", set: has(env, "HEIDI_PLUS_MONTH_CHF"), note: "The monthly price in francs, e.g. 12 or 12.50.", proposal: "12" },
          { name: "HEIDI_PLUS_YEAR_CHF", set: has(env, "HEIDI_PLUS_YEAR_CHF"), optional: true, note: "The yearly price in francs. The page computes the saving against twelve months.", proposal: "99 (31 % below 12 × 12)" },
          { name: "HEIDI_PLUS_INTRO_CHF", set: has(env, "HEIDI_PLUS_INTRO_CHF"), optional: true, note: "The monthly price during the intro; lower than the monthly price. Needs HEIDI_PLUS_INTRO_MONTHS.", proposal: "6" },
          { name: "HEIDI_PLUS_INTRO_MONTHS", set: has(env, "HEIDI_PLUS_INTRO_MONTHS"), optional: true, note: "How many months the intro lasts, 1 to 12.", proposal: "3" },
        ],
        steps: [
          "Stripe API keys: https://dashboard.stripe.com/apikeys — copy the secret key into STRIPE_SECRET_KEY.",
          `Stripe webhooks: https://dashboard.stripe.com/webhooks — add an endpoint at ${stripeHook} for checkout.session.completed, checkout.session.async_payment_succeeded, invoice.paid, invoice.payment_failed, customer.subscription.created, customer.subscription.updated and customer.subscription.deleted; copy its signing secret into STRIPE_WEBHOOK_SECRET.`,
          "Stripe customer portal: https://dashboard.stripe.com/settings/billing/portal — save the settings once (allow cancelling, at the end of the billing period, and updating the payment method). «Abo verwalten» in Settings opens this portal.",
          "Stripe payment methods: https://dashboard.stripe.com/settings/payment_methods — card is on by default; switch TWINT on to offer it (Stripe lists it as supporting recurring payments).",
          "Failed payments: https://dashboard.stripe.com/settings/billing/automatic — choose the retries and what happens after the last one.",
        ],
      },
      {
        id: "card",
        title: "Francs, one-time pass: card, TWINT, wallets (Stripe)",
        on: database && card !== null,
        summary: card
          ? `On. ${card.plans.map((p) => `${p.days} days for CHF ${(p.price.amount / 100).toFixed(2)}`).join(", ")}.`
          : "Off until a Stripe key and at least one franc price are set.",
        checks: [
          { name: "STRIPE_SECRET_KEY", set: has(env, "STRIPE_SECRET_KEY"), note: "Secret or restricted key; it may write and read Checkout Sessions." },
          { name: "HEIDI_PASS_30_CHF", set: has(env, "HEIDI_PASS_30_CHF"), note: "Price of 30 days in francs, e.g. 12 or 12.50." },
          { name: "HEIDI_PASS_365_CHF", set: has(env, "HEIDI_PASS_365_CHF"), optional: true, note: "Price of 365 days in francs." },
          {
            name: "STRIPE_WEBHOOK_SECRET",
            set: has(env, "STRIPE_WEBHOOK_SECRET"),
            optional: true,
            note: "The endpoint's whsec_… secret. Without it a pass starts when the buyer is back on Heidi's page, not before.",
          },
        ],
        steps: [
          "Open a Stripe account for the business that receives the money, and finish its verification.",
          "In Stripe: Settings → Payments → Payment methods, switch on TWINT (and any other method). Heidi offers whatever is on there for a price in CHF.",
          `In Stripe: Developers → Webhooks, add the endpoint ${stripeHook} for the events checkout.session.completed and checkout.session.async_payment_succeeded.`,
        ],
      },
      {
        id: "bitcoin",
        title: "Bitcoin (OrangeCat)",
        on: database && bitcoin !== null && selling,
        summary: !bitcoin
          ? "Off until at least one price in sats is set."
          : selling
            ? `On. ${bitcoin.plans.map((p) => `${p.days} days for ${p.price.amount.toLocaleString("en")} sats`).join(", ")}.`
            : "Off: prices are set, but HEIDI_SALES_ENABLED is not on, so /pass says passes are not on sale and no invoice is made.",
        checks: [
          {
            name: "HEIDI_SALES_ENABLED=1",
            set: selling,
            note: "The master switch. Off (the default) beats any price: no checkout, no invoice. An invoice made while on still settles.",
          },
          { name: "HEIDI_PASS_30_SATS", set: has(env, "HEIDI_PASS_30_SATS"), note: "Price of 30 days in whole sats." },
          { name: "HEIDI_PASS_365_SATS", set: has(env, "HEIDI_PASS_365_SATS"), optional: true, note: "Price of 365 days in whole sats." },
          { name: "ORANGECAT_API_KEY", set: has(env, "ORANGECAT_API_KEY"), optional: true, note: "An ock_… key with payments.write and payments.read." },
          {
            name: "ORANGECAT_WEBHOOK_SECRET",
            set: has(env, "ORANGECAT_WEBHOOK_SECRET"),
            optional: true,
            note: "The endpoint's ock_whk_… secret. Without it the invoice page's own poll starts the pass.",
          },
        ],
        steps: [
          "Connect a Bitcoin wallet to Heidi's project on OrangeCat.",
          `On OrangeCat, register the webhook ${orangecatHook} for payment.settled.`,
        ],
      },
      {
        id: "codes",
        title: "Pass codes (for organisations, any payment)",
        on: database && ownerConfigured(),
        summary: ownerConfigured() ? "On. Issue codes at /owner/pass-codes." : "Off until the owner is named.",
        checks: [
          {
            name: "OWNER_EMAILS or OWNER_ACTOR_IDS",
            set: has(env, "OWNER_EMAILS") || has(env, "OWNER_ACTOR_IDS"),
            note: "Who may issue codes. The address must be confirmed on the account.",
          },
        ],
        steps: [],
      },
      {
        id: "model",
        title: "The stronger model a pass buys",
        on: passModelConfigured(env),
        summary: passModelConfigured(env)
          ? "On. Pass holders are answered by it first."
          : "Off: pass holders are answered on the pass route, which is the free chain until HEIDI_PASS_GROQ_API_KEY is set.",
        checks: [
          { name: "HEIDI_PASS_MODELS", set: has(env, "HEIDI_PASS_MODELS"), note: "Model ids at OpenRouter, in order." },
          {
            name: "HEIDI_PASS_GROQ_API_KEY",
            set: has(env, "HEIDI_PASS_GROQ_API_KEY"),
            optional: true,
            note: "A Groq key used only for pass holders' chat (the day it is a paid one). Unset: the shared key, so the pass route is the free chain.",
          },
          { name: "HEIDI_PASS_GROQ_MODELS", set: has(env, "HEIDI_PASS_GROQ_MODELS"), optional: true, note: "Models for that route, in order." },
          { name: "OPENROUTER_API_KEY", set: has(env, "OPENROUTER_API_KEY"), note: "Pays for those calls." },
          { name: "AI_PAID_DISABLED=0", set: env.AI_PAID_DISABLED?.trim() === "0", note: "The fleet's kill switch for paid calls, off." },
          { name: "HEIDI_AI_PAID_OK=1", set: ["1", "true", "on", "yes"].includes(env.HEIDI_AI_PAID_OK?.trim().toLowerCase() ?? ""), note: "Heidi opts in." },
          { name: "HEIDI_DAILY_PAID_CALLS", set: has(env, "HEIDI_DAILY_PAID_CALLS"), optional: true, note: "Most paid calls in a day." },
        ],
        steps: [],
      },
      {
        id: "voice",
        title: "Read-aloud from the server (Gemini voice)",
        on: serverVoiceConfigured(env),
        summary: serverVoiceConfigured(env)
          ? "On. Devices without a voice of their own are read to by the server, inside the paid caps."
          : "Off: read-aloud uses the browser's own voice, and nothing is billed.",
        checks: [
          { name: "GEMINI_API_KEY", set: has(env, "GEMINI_API_KEY"), note: "Pays for every server-read line: it bills per call." },
          { name: "AI_PAID_DISABLED=0", set: env.AI_PAID_DISABLED?.trim() === "0", note: "The fleet's kill switch for paid calls, off." },
          { name: "HEIDI_AI_PAID_OK=1", set: ["1", "true", "on", "yes"].includes(env.HEIDI_AI_PAID_OK?.trim().toLowerCase() ?? ""), note: "Heidi opts in." },
          { name: "HEIDI_DAILY_PAID_CALLS", set: has(env, "HEIDI_DAILY_PAID_CALLS"), optional: true, note: "Most paid calls in a day, voice and model together." },
        ],
        steps: [],
      },
      {
        id: "caps",
        title: "Usage caps per person (required before any sale)",
        on: true,
        summary: `Always on, with defaults: ${limits.freeDaily}/day free and ${limits.passDaily}/day pass (chat and speaking together), ${limits.passVoiceSeconds} voice seconds and ${limits.passDictation} dictation clips per 30-day pass block, ${limits.freeDictationDaily} dictation clips/day free.`,
        checks: [
          { name: "HEIDI_CAP_FREE_DAILY", set: has(env, "HEIDI_CAP_FREE_DAILY") || has(env, "HEIDI_FREE_TURNS_PER_DAY"), optional: true, note: "Questions a day without a pass. Default 100; 0 switches the count off. The old name HEIDI_FREE_TURNS_PER_DAY is still read." },
          { name: "HEIDI_CAP_PASS_DAILY", set: has(env, "HEIDI_CAP_PASS_DAILY"), optional: true, note: "Questions a day with a pass. Default 60; set 300 while the pass route is still the free chain." },
          { name: "HEIDI_CAP_PASS_VOICE_SECONDS", set: has(env, "HEIDI_CAP_PASS_VOICE_SECONDS"), optional: true, note: "Seconds of new server voice per 30-day pass block. Default 1200; cached lines are free." },
          { name: "HEIDI_CAP_PASS_DICTATION", set: has(env, "HEIDI_CAP_PASS_DICTATION"), optional: true, note: "Dictation clips per 30-day pass block. Default 200." },
          { name: "HEIDI_CAP_FREE_DICTATION_DAILY", set: has(env, "HEIDI_CAP_FREE_DICTATION_DAILY"), optional: true, note: "Dictation clips a day without a pass. Default 10." },
        ],
        steps: [],
      },
    ],
  };
}
