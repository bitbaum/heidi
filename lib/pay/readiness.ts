import { caps } from "../config/caps.ts";
import {
  cardConfig,
  paymentsConfig,
  priceNames,
  stripeKeyMode,
  subscriptionConfig,
  subscriptionPlans,
  SUBSCRIPTION_PRICE_DEFAULTS,
  SUBSCRIPTION_TIERS,
} from "../config/payments.ts";
import { WEBHOOK_EVENTS } from "./stripe-setup.ts";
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
  id: "plus" | "plans" | "card" | "bitcoin" | "codes" | "model" | "voice" | "caps";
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
  const subs = subscriptionConfig(env);
  const testKey = stripeKeyMode(env.STRIPE_SECRET_KEY) === "test";
  const priced = subscriptionPlans(env);
  const orangecatHook = `${SITE_URL}/api/pay/webhook`;

  return {
    database,
    rails: [
      {
        id: "plus",
        title: "Heidi Plus and Heidi Max: the subscriptions in francs (Stripe)",
        on: database && subs !== null && selling,
        summary: subs
          ? `${selling ? "On" : "Ready, but sales are switched off"}${testKey ? " (Stripe TEST key: no real money moves)" : ""}. ${SUBSCRIPTION_TIERS.map((tier) => {
              const plans = subs.plans.filter((p) => p.id.startsWith(`${tier}-`));
              if (!plans.length) return null;
              return `${tier === "max" ? "Max" : "Plus"}: ${plans
                .map((p) =>
                  p.interval === "month"
                    ? `CHF ${(p.price.amount / 100).toFixed(2)} a month${p.intro ? `, the first ${p.intro.months} months CHF ${(p.intro.amount.amount / 100).toFixed(2)}` : ""}`
                    : `CHF ${(p.price.amount / 100).toFixed(2)} a year`,
                )
                .join(", ")}`;
            })
              .filter(Boolean)
              .join("; ")}.`
          : priced.length
            ? "Off: prices are set, but the Stripe key or the webhook secret is missing. Paste the key in «Zahlungen» and press «Stripe einrichten»: it makes the webhook and stores its secret."
            : "Off until a Stripe key, the webhook secret and at least one price are set. Until then /plans shows Plus and Max as «Coming soon» with the notify form.",
        checks: [
          { name: "HEIDI_SALES_ENABLED=1", set: selling, note: "The master switch, the same as for every rail. «Zahlungen» → Verkauf." },
          {
            name: "STRIPE_SECRET_KEY",
            set: has(env, "STRIPE_SECRET_KEY"),
            note: "Secret key (sk_test_… while testing). Paste it in «Zahlungen». Restricted keys need Products, Prices, Coupons, Checkout Sessions, Webhook endpoints, Customer portal and Subscriptions.",
          },
          {
            name: "STRIPE_WEBHOOK_SECRET",
            set: has(env, "STRIPE_WEBHOOK_SECRET"),
            note: "The endpoint's whsec_… secret. «Stripe einrichten» makes the endpoint and stores it. Required: renewals, cancellations and failed payments arrive only through it.",
          },
          ...SUBSCRIPTION_TIERS.flatMap((tier) => {
            const n = priceNames(tier);
            const name = tier === "max" ? "Max" : "Plus";
            return [
              // Unset, the owner's default of 2026-12-06 is sold (`SUBSCRIPTION_PRICE_DEFAULTS`): the line says which, rather than «not set» beside a price on sale.
              { name: n.month, set: has(env, n.month), optional: true, note: `${name}: the monthly price in francs, e.g. 15 or 15.50. Unset: CHF ${SUBSCRIPTION_PRICE_DEFAULTS[tier].month}.` },
              { name: n.year, set: has(env, n.year), optional: true, note: `${name}: the yearly price in francs. The page computes the saving against twelve months. Unset: CHF ${SUBSCRIPTION_PRICE_DEFAULTS[tier].year}.` },
              { name: n.intro, set: has(env, n.intro), optional: true, note: `${name}: the monthly price during the intro; lower than the monthly price. Needs ${n.introMonths}.` },
              { name: n.introMonths, set: has(env, n.introMonths), optional: true, note: `${name}: how many months the intro lasts, 1 to 12.` },
            ];
          }),
        ],
        steps: [
          "Stripe API keys: https://dashboard.stripe.com/test/apikeys — copy the secret key and paste it in «Zahlungen» above (a test key while testing).",
          `«Stripe einrichten» in «Zahlungen» does the rest at Stripe: the products and prices for Plus and Max, the customer portal (cancel, card, invoices, switching between Plus and Max) and the webhook at ${stripeHook} for ${WEBHOOK_EVENTS.join(", ")}, whose signing secret it stores.`,
          "Stripe payment methods: https://dashboard.stripe.com/settings/payment_methods — card is on by default; switch TWINT on to offer it (Stripe lists it as supporting recurring payments).",
          "Failed payments: https://dashboard.stripe.com/settings/billing/automatic — choose the retries and what happens after the last one.",
        ],
      },
      {
        id: "plans",
        title: "Heidi Plus and Heidi Max on OrangeCat: paid once, 30 days or a year",
        on: database && selling && subs === null,
        summary: subs
          ? "Not used: Stripe sells the plans as subscriptions."
          : selling
            ? "On. The buttons on /plans lead to OrangeCat, and the plan starts here when it is paid."
            : "Ready: you can buy one yourself now. Nobody else can until sales are switched on.",
        checks: [{ name: "HEIDI_SALES_ENABLED=1", set: selling, note: "The master switch. «Zahlungen» → Verkauf. Off, only the owner can buy, to try it." }],
        steps: ["On OrangeCat, the selling account needs a way to be paid: a Bitcoin wallet, or TWINT and others."],
      },
      {
        id: "card",
        title: "Francs, one-time pass: card, TWINT, wallets (Stripe)",
        // The master switch gates this rail too (`paymentsState`): «On» while it is off told the owner a pass was on sale that was not.
        on: database && card !== null && selling,
        summary: !card
          ? "Off until a Stripe key and at least one franc price are set."
          : selling
            ? `On. ${card.plans.map((p) => `${p.days} days for CHF ${(p.price.amount / 100).toFixed(2)}`).join(", ")}.`
            : "Off: prices and key are set, but HEIDI_SALES_ENABLED is not on, so no checkout is opened.",
        checks: [
          { name: "HEIDI_SALES_ENABLED=1", set: selling, note: "The master switch, the same as for every rail. «Zahlungen» → Verkauf." },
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
            name: "HEIDI_MAX_MODELS",
            set: has(env, "HEIDI_MAX_MODELS"),
            optional: true,
            note: "Heidi Max: model ids at OpenRouter tried first for Max, under the same paid rules. Unset, Max is answered on the pass route and /plans marks «the best AI models» as coming.",
          },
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
          : "Off: course lines are read by the synthetic voice recorded for the course (public/audio) where there is a file, else by the browser's own voice, and nothing is billed. Plus and Max are promised server-voice minutes on /plans that this rail gives; while it is off they get none.",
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
        summary: `Always on, with defaults: ${limits.freeDaily}/day free and ${limits.passDaily}/day pass (chat and speaking together), ${limits.passVoiceSeconds} voice seconds and ${limits.passDictation} dictation clips per 30-day pass block (Plus), ${limits.maxDaily}/day, ${limits.maxVoiceSeconds} voice seconds and ${limits.maxDictation} dictation clips for Max, ${limits.freeDictationDaily} dictation clips/day free.`,
        checks: [
          { name: "HEIDI_CAP_FREE_DAILY", set: has(env, "HEIDI_CAP_FREE_DAILY") || has(env, "HEIDI_FREE_TURNS_PER_DAY"), optional: true, note: "Questions a day without a pass. Default 100; 0 switches the count off. The old name HEIDI_FREE_TURNS_PER_DAY is still read." },
          { name: "HEIDI_CAP_PASS_DAILY", set: has(env, "HEIDI_CAP_PASS_DAILY"), optional: true, note: "Questions a day with a pass. Default 60; set 300 while the pass route is still the free chain." },
          { name: "HEIDI_CAP_PASS_VOICE_SECONDS", set: has(env, "HEIDI_CAP_PASS_VOICE_SECONDS"), optional: true, note: "Seconds of new server voice per 30-day pass block. Default 1200; cached lines are free." },
          { name: "HEIDI_CAP_PASS_DICTATION", set: has(env, "HEIDI_CAP_PASS_DICTATION"), optional: true, note: "Dictation clips per 30-day pass block. Default 200." },
          { name: "HEIDI_CAP_FREE_DICTATION_DAILY", set: has(env, "HEIDI_CAP_FREE_DICTATION_DAILY"), optional: true, note: "Dictation clips a day without a pass. Default 10." },
          { name: "HEIDI_CAP_MAX_DAILY", set: has(env, "HEIDI_CAP_MAX_DAILY"), optional: true, note: "Questions a day with Heidi Max. Default three times the pass number; 0 switches the count off." },
          { name: "HEIDI_CAP_MAX_VOICE_SECONDS", set: has(env, "HEIDI_CAP_MAX_VOICE_SECONDS"), optional: true, note: "Seconds of new server voice per 30-day block with Max. Default three times the pass number." },
          { name: "HEIDI_CAP_MAX_DICTATION", set: has(env, "HEIDI_CAP_MAX_DICTATION"), optional: true, note: "Dictation clips per 30-day block with Max. Default three times the pass number." },
        ],
        steps: [],
      },
    ],
  };
}
