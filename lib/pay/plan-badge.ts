import { ASSISTANT_NAME } from "../config/site.ts";
import type { Dictionary } from "../i18n/dictionaries/de.ts";

/**
 * WHICH PLAN, for the badge in the account menu and on the account page.
 *
 * Heidi's side of `PlanBadge`: the component is product-free (so it can move
 * to accountkit), and this file maps what Heidi already stores to its props.
 * PURE — no database, no `process.env` — so the client menu can import it to
 * add the one fact only the browser knows (an own key, `heidi.byok.v1`).
 * The database read is `plan-standing.ts`.
 *
 * WHERE EACH FACT COMES FROM, all of it existing data:
 *   - the `entitlements` row (`lib/pay/tier.ts`): what is held and until
 *     when. Its plan id says the kind: `plus-*` / `max-*` a subscription
 *     (`lib/pay/plus.ts` keeps it in step), `code` a pass code the owner
 *     issued for an organisation that paid by bank transfer
 *     (`lib/pay/codes.ts`), anything else a one-time Heidi Pass;
 *   - the subscription's standing (`plusStanding`): whether it renews, so a
 *     renewing plan does not show an end date as if it were running out;
 *   - the own key, in this browser only.
 */

/**
 * The badge component's props, restated rather than imported: `lib/` does not
 * reach into `app/`, and the component (`app/[locale]/_components/plan-badge`)
 * imports nothing of Heidi's. `PlanBadgeLive` spreads these into it, so the
 * type checker holds the two in step.
 */
export type PlanBadgeStatus = "free" | "active" | "expires-soon" | "org" | "own-key";
export type PlanBadgeProps = {
  planName: string;
  status: PlanBadgeStatus;
  upgradeHref: string | null;
  upgradeLabel: string;
  detail?: string | null;
  caption?: string | null;
  layout?: "row" | "stack";
};

/** Days before the end at which a plan is "expires soon". */
export const SOON_DAYS = 7;
const DAY_MS = 86_400_000;

/** What the server read, plus the browser's own-key flag. */
export type PlanFacts = {
  /** The entitlement's plan id, or null when there is no row. */
  planId: string | null;
  /** The entitlement's end (ISO), or null when there is no row. */
  expiresAt: string | null;
  /** The subscription renews at its period end (Stripe state `renews`). */
  renews: boolean;
  /** For a team seat: whose team, when known. */
  org?: string | null;
  /** A model key of the person's own is saved in this browser. */
  ownKey: boolean;
};

export type PlanKind = "free" | "own-key" | "pass" | "org" | "team" | "plus" | "max";

export type ResolvedPlan = {
  kind: PlanKind;
  status: PlanBadgeStatus;
  /** The end to show, or null when there is none to show (free, or renewing). */
  until: string | null;
  /** Nothing to sell here: the highest plan, or a seat the organisation provides. */
  top: boolean;
};

/**
 * The plan id an organisation's pass code writes (`GRANT_PLAN.code` in
 * `grants.ts`), and `code`, which it wrote until 2026-12-07 and which rows
 * from before still carry.
 */
export const ORG_PLAN_ID = "org-code";
const isOrgPlan = (planId: string) => planId === ORG_PLAN_ID || planId === "code";

/** A seat in an organisation (`GRANT_PLAN.org`), its lead's too. It read «Heidi Pass» with an Upgrade beside it, as if they had bought it. */
export const TEAM_PLAN_ID = "org-seat";

const isSubscription = (planId: string) => /^(plus|max)-(month|year)$/.test(planId);

/** What the facts mean, at `now`. */
export function resolvePlan(facts: PlanFacts, now: Date = new Date()): ResolvedPlan {
  const end = facts.expiresAt ? new Date(facts.expiresAt).getTime() : NaN;
  const held = facts.planId !== null && Number.isFinite(end) && end > now.getTime();
  if (!held || !facts.planId) {
    return facts.ownKey ? { kind: "own-key", status: "own-key", until: null, top: false } : { kind: "free", status: "free", until: null, top: false };
  }

  const planId = facts.planId;
  const soon = end - now.getTime() <= SOON_DAYS * DAY_MS;
  // Max is the top of the range, whatever put it there. An organisation's
  // code gives what Plus gives (`tierOfPlan` in tier.ts), so an org seat is
  // not the top and keeps Upgrade.
  const kind: PlanKind = planId.startsWith("max-") ? "max" : planId === TEAM_PLAN_ID ? "team" : isOrgPlan(planId) ? "org" : isSubscription(planId) ? "plus" : "pass";
  const renewing = isSubscription(planId) && facts.renews;
  const until = renewing ? null : new Date(end).toISOString();
  const status: PlanBadgeStatus = !renewing && soon ? "expires-soon" : kind === "org" || kind === "team" ? "org" : "active";
  return { kind, status, until, top: kind === "max" || kind === "team" };
}

/** Days before the end at which the chat says so. */
export const ENDING_DAYS = 3;

/**
 * The end to say in the chat, or null: a plan somebody bought, in its last
 * days, that nothing renews. An organisation's seat is not theirs to extend.
 */
export function endingSoon(plan: ResolvedPlan, now: Date = new Date()): string | null {
  if (!plan.until || !["plus", "max", "pass"].includes(plan.kind)) return null;
  return new Date(plan.until).getTime() - now.getTime() <= ENDING_DAYS * DAY_MS ? plan.until : null;
}

/** The words the badge needs, from the dictionary. */
export type PlanWords = {
  caption: string;
  free: string;
  ownKey: string;
  pass: string;
  org: string;
  team: string;
  plus: string;
  max: string;
  /** "until {date}" */
  until: string;
  upgrade: string;
};

/** The badge's words in one language: plan names from /plans, the rest from `auth.plan`. */
export function planWordsOf(dict: Dictionary): PlanWords {
  const p = dict.auth.plan;
  return {
    caption: p.caption,
    free: dict.plans.freeName,
    ownKey: p.ownKey,
    pass: dict.plans.passName,
    org: p.org,
    team: `${ASSISTANT_NAME} Team`,
    plus: dict.plans.plus.name,
    max: dict.plans.max.name,
    until: p.until,
    upgrade: p.upgrade,
  };
}

/** The component's props for a resolved plan. `formatDate` formats an ISO date in the page's language. */
export function planBadgeProps(
  plan: ResolvedPlan,
  words: PlanWords,
  opts: { org?: string | null | undefined; upgradeHref: string; formatDate: (iso: string) => string; layout?: PlanBadgeProps["layout"] | undefined },
): PlanBadgeProps {
  const date = plan.until ? opts.formatDate(plan.until) : "";
  return {
    planName: words[plan.kind === "own-key" ? "ownKey" : plan.kind],
    status: plan.status,
    upgradeHref: plan.top ? null : opts.upgradeHref,
    upgradeLabel: words.upgrade,
    detail: [plan.kind === "team" ? opts.org : null, date ? words.until.replace("{date}", date) : null].filter(Boolean).join(", ") || null,
    caption: words.caption,
    ...(opts.layout ? { layout: opts.layout } : {}),
  };
}
