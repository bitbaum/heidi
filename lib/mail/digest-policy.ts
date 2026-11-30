/**
 * WHEN THE WEEKLY MAIL TO ADMINS MAY GO, AND TO WHOM. Pure: the sweep
 * (`digest-sweep.ts`) only carries this out.
 *
 * The owner is wary of anything periodic, so the rule is narrow on purpose.
 * ONE HOUR A WEEK: Monday, 06:00–06:59 UTC (07:00 or 08:00 in Switzerland).
 * The server calls the sweep hourly; in the other 167 hours it returns before
 * it reads anything. ONLY ADMINS, only at an address that was confirmed and
 * that mail can reach, and only while they have not turned it off.
 */
export const DIGEST_WEEKDAY = 1; // Monday, as `getUTCDay` counts
export const DIGEST_HOUR_UTC = 6;

/** Is this the hour of the week the digest goes out in? */
export function digestHour(now: Date): boolean {
  return now.getUTCDay() === DIGEST_WEEKDAY && now.getUTCHours() === DIGEST_HOUR_UTC;
}

/**
 * The ISO 8601 week `now` falls in (UTC), as `2026-W49`: the week belongs to
 * the year its Thursday is in. Part of the mail's idempotency key, so one
 * admin gets one digest per week however often the sweep is retried.
 */
export function isoWeek(now: Date): string {
  const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  // To the Thursday of this week (Monday = 1 … Sunday = 7).
  day.setUTCDate(day.getUTCDate() + 4 - (day.getUTCDay() || 7));
  const first = Date.UTC(day.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((day.getTime() - first) / 86_400_000 + 1) / 7);
  return `${day.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

export type DigestInput = {
  now: Date;
  /** `users.role`. */
  role: string | null;
  emailVerified: boolean;
  /** Mail can reach the address (not an invented `.invalid` one). */
  deliverable: boolean;
  /** `mail_preferences.digest`: null (never asked) and true are on, false is off. */
  digest: boolean | null;
};

export type DigestVerdict = { send: true } | { send: false; why: "not-now" | "not-admin" | "off" | "unverified" | "undeliverable" };

export function decideDigest(input: DigestInput): DigestVerdict {
  if (!digestHour(input.now)) return { send: false, why: "not-now" };
  if (input.role !== "admin") return { send: false, why: "not-admin" };
  if (input.digest === false) return { send: false, why: "off" };
  if (!input.emailVerified) return { send: false, why: "unverified" };
  if (!input.deliverable) return { send: false, why: "undeliverable" };
  return { send: true };
}
