import type { SubscriptionStanding } from "@bitbaum/paykit/checkout";
import { isSubscriptionPlan } from "../config/payments.ts";
import { fill } from "../i18n/fill.ts";

/**
 * WHAT A PERSON IS TOLD THEY HOLD, in the words of what they bought.
 *
 * Found in the payment dry run of 2026-12-17: a Plus subscriber came back
 * from Stripe to «Your Heidi Pass is active until …» in the chat, and read
 * «Your pass is active until …» on /plans, beside a badge that said Heidi
 * Plus. A subscription is not the one-time pass, and «active until» reads
 * as if it ran out on that day when it renews then. Pure: the pages hand in
 * the words and the date's format.
 */

/** The subscription's status lines, one tier's (`plans.plus.manage` or `plans.max.manage`). */
export type StandingWords = { renews: string; ends: string; failed: string; failedUntil: string; ended: string };

/** One line for where a subscription stands, or null when there is nothing to say. */
export function standingLine(words: StandingWords, standing: SubscriptionStanding, date: (iso: string) => string): string | null {
  switch (standing.state) {
    case "none":
      return null;
    case "renews":
      return fill(words.renews, { date: date(standing.date) });
    case "ends":
      return fill(words.ends, { date: date(standing.date) });
    case "payment_failed":
      return standing.date ? fill(words.failedUntil, { date: date(standing.date) }) : words.failed;
    case "ended":
      return standing.date ? fill(words.ended, { date: date(standing.date) }) : null;
  }
}

/**
 * The welcome after paying: a subscription in its tier's words (`plans.plus.paid`,
 * `plans.max.paid`), anything else in the one-time pass's (`plans.welcome`).
 * `renews: false`: Plus or Max paid once on OrangeCat, whose words the caller
 * hands in as `pass`; it must not be told that it renews.
 */
export function paidWelcome(planId: string, words: { pass: string; plus: string; max: string }, renews = true): string {
  if (!isSubscriptionPlan(planId) || !renews) return words.pass;
  return planId.startsWith("max-") ? words.max : words.plus;
}
