/**
 * THE ADULT RULE for language exchange and tutors: 18 or older, from a date
 * of birth given at opt-in AND a statement that it is true. Either missing,
 * and nobody is listed, matched or written to.
 *
 * The date is kept (`exchange_profiles.born`) so the rule is asked again on
 * every list, every new conversation and every message (`store.ts`), not once
 * at the door: a row that somehow says under 18 is never reachable.
 *
 * Pure: every function is given `now`.
 */
export const ADULT_AGE = 18;

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** A date of birth as `YYYY-MM-DD`, if it is a real calendar day, after 1900 and not in the future. */
export function parseBorn(raw: unknown, now: number): string | null {
  if (typeof raw !== "string") return null;
  const m = DATE.exec(raw.trim());
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const at = Date.UTC(y, mo - 1, d);
  const back = new Date(at);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null;
  if (y < 1900 || at > now) return null;
  return `${m[1]}-${m[2]}-${m[3]}`;
}

/** Full years between a date of birth and `now` (UTC days). */
export function ageOn(born: string, now: number): number {
  const [y, mo, d] = born.split("-").map(Number) as [number, number, number];
  const today = new Date(now);
  let age = today.getUTCFullYear() - y;
  const beforeBirthday = today.getUTCMonth() + 1 < mo || (today.getUTCMonth() + 1 === mo && today.getUTCDate() < d);
  if (beforeBirthday) age -= 1;
  return age;
}

export function isAdult(born: string | null | undefined, now: number): boolean {
  return typeof born === "string" && DATE.test(born) && ageOn(born, now) >= ADULT_AGE;
}

/** The latest date of birth that is 18 today: what the store compares `born` with. */
export function latestAdultBorn(now: number): string {
  const today = new Date(now);
  const y = today.getUTCFullYear() - ADULT_AGE;
  const mo = today.getUTCMonth();
  let d = today.getUTCDate();
  // 29 February: somebody born then is 18 on 1 March of a year without one.
  while (new Date(Date.UTC(y, mo, d)).getUTCMonth() !== mo) d -= 1;
  return new Date(Date.UTC(y, mo, d)).toISOString().slice(0, 10);
}

export type AdultGate = { ok: true; born: string } | { ok: false; error: "dob" | "minor" | "statement" };

/** The opt-in's door: a real date of birth, 18 or older, and the statement ticked. */
export function adultGate(given: { born?: unknown; adult?: unknown }, now: number): AdultGate {
  const born = parseBorn(given.born, now);
  if (!born) return { ok: false, error: "dob" };
  if (!isAdult(born, now)) return { ok: false, error: "minor" };
  if (given.adult !== true) return { ok: false, error: "statement" };
  return { ok: true, born };
}
