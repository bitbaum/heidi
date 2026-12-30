import type { Run } from "../../db/run.ts";
import { dayOf } from "../spend/usage.ts";
import { appRun } from "./app-run.ts";

/**
 * HOW FAR VISITORS GET, as counts (`funnel_counts`).
 *
 * The steps from a first look to a payment, each counted per UTC day, course
 * and audience, and nothing else: no account, no visitor id, no address, no
 * time of day. Two people cannot be told apart in it, so conversion per step
 * is a division of two counts and never a path somebody took.
 *
 * THE STEPS, a closed list, in the order a visitor meets them:
 *
 *   warmup_start    the warm-up's first line was shown          (browser)
 *   warmup_finish   …and its last one answered                  (browser)
 *   signup_view     the sign-up page was shown                  (browser)
 *   signup_done     an account was created                      (server: the account hook)
 *   first_round     the first practice round on this browser was finished (browser)
 *   plans_view      the plans page was shown                    (browser)
 *   checkout_start  a checkout was opened at the payment provider (server)
 *   paid            a payment was settled, once per checkout     (server)
 *
 * AUDIENCE is who the visitor was when the step happened: `guest` (not
 * signed in) or the account's tier. For the two payment steps it is the pass
 * being bought (`plus`, `max`), so checkouts and payments of one pass divide.
 *
 * A browser sends each of its steps at most once per tab session
 * (`lib/browser/funnel.ts`); the server's steps are written where they happen.
 */

export const FUNNEL_STEPS = ["warmup_start", "warmup_finish", "signup_view", "signup_done", "first_round", "plans_view", "checkout_start", "paid"] as const;
export type FunnelStep = (typeof FUNNEL_STEPS)[number];

/** The steps a browser may report; the others only the server knows. */
export const BROWSER_STEPS: readonly FunnelStep[] = ["warmup_start", "warmup_finish", "signup_view", "first_round", "plans_view"];

export const AUDIENCES = ["guest", "free", "plus", "max"] as const;
export type FunnelAudience = (typeof AUDIENCES)[number];

/** A step a browser sent, or null for anything that is not one of its own. */
export function browserStep(raw: unknown): FunnelStep | null {
  return typeof raw === "string" && (BROWSER_STEPS as readonly string[]).includes(raw) ? (raw as FunnelStep) : null;
}

/** Who a visitor is for the funnel: nobody signed in is a guest, an account is its tier. */
export function audienceOf(actorId: string | null | undefined, tier: "free" | "plus" | "max"): FunnelAudience {
  return actorId ? tier : "guest";
}

const ADD = `
  insert into funnel_counts (day, step, course, audience, count) values ($1, $2, $3, $4, 1)
  on conflict (day, step, course, audience) do update set count = funnel_counts.count + 1`;

export type FunnelDeps = { run?: Run; now?: Date };

/** Raise one step's count by one. Never throws: a count that is one short must never fail a sign-up or a payment. */
export async function countFunnel(step: FunnelStep, course: string, audience: FunnelAudience, deps: FunnelDeps = {}): Promise<void> {
  try {
    const run = deps.run ?? (await appRun());
    if (!run) return;
    await run(ADD, [dayOf(deps.now ?? new Date()), step, course, audience]);
  } catch (error) {
    console.error("[heidi/funnel] a step could not be counted", { step, error: (error as Error).name });
  }
}

/** Access requests are counts, not people; an OAuth start and callback are separate requests.
 * Social sign-in cannot be classified as registration before an account is created.
 */
export async function countAccessRequest(kind: "password_registration" | "sign_in", course: string, deps: FunnelDeps = {}): Promise<void> {
  try {
    const run = deps.run ?? (await appRun());
    if (run) await run(ADD, [dayOf(deps.now ?? new Date()), `auth_${kind}_request`, course, "guest"]);
  } catch (error) {
    console.error("[heidi/funnel] an access request could not be counted", { error: (error as Error).name });
  }
}
