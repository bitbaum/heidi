import { SHARED_MAIL } from "../growth/replies.ts";

/**
 * A PILOT THAT OPENS WITHOUT WAITING FOR THE OWNER. Somebody asks on a
 * sector page, confirms their work address with the link in one mail, and
 * their team page is there. Waiting two days for an answer was the step
 * where a request went cold.
 *
 * What it may cost is bounded here: the seats, the days, what the team's AI
 * may cost, how long the link works, and how many pilots one domain can open.
 * An address anybody can have (Gmail, Bluewin) says nothing about the
 * employer, so that request waits for the owner, as all did before.
 */
export const SELF_SEATS = 12;
export const SELF_DAYS = 42;
/** CHF 20 in any thirty days for the whole team, in millionths. The lead can lower it, not raise it. */
export const SELF_CAP_MICRO = 20_000_000;
export const START_LINK_DAYS = 14;
/** A link nobody opened gets one reminder after this long. */
export const START_REMIND_DAYS = 2;
/** A group of homes shares a domain; a script would open more. */
export const PER_DOMAIN = 3;
export const PER_DOMAIN_DAYS = 30;
/** `organisations.created_by` of a pilot nobody in the back office made. */
export const SELF_STARTED = "request";

export const domainOf = (email: string): string => email.trim().toLowerCase().split("@").at(-1) ?? "";

export function isWorkAddress(email: string): boolean {
  const domain = domainOf(email);
  return domain.includes(".") && !SHARED_MAIL.has(domain);
}

/** The cap somebody may set: the owner any, the lead of a self-started pilot no more than it began with. */
export function capFor(wanted: number | null, org: { selfStarted: boolean }, isOwner: boolean): number | null {
  if (isOwner || !org.selfStarted) return wanted;
  return wanted === null ? SELF_CAP_MICRO : Math.min(wanted, SELF_CAP_MICRO);
}
