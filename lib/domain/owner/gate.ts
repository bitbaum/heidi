/**
 * Who may read the owner's numbers.
 *
 * There was no owner-only surface before this one, so the gate is new and
 * deliberately small: the deployment names its owner in the environment, and
 * everybody else, signed in or not, is told the page does not exist (404,
 * not 403: a 403 confirms there is something to look for).
 *
 *   OWNER_ACTOR_IDS   account ids, comma separated. An id cannot be claimed
 *                     by anybody else, so this is the stronger of the two.
 *   OWNER_EMAILS      addresses, comma separated. Counted ONLY when the
 *                     account's address is confirmed: an account works before
 *                     its address is confirmed, so an unconfirmed address
 *                     proves nothing about who typed it.
 *
 * With neither set there is no owner and the surface is closed to everyone.
 * Pure: the session and the environment are arguments.
 */
export type OwnerCandidate = { actorId: string; email?: string | null; emailVerified?: boolean | null };

type Env = Readonly<Record<string, string | undefined>>;

function list(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

export function ownerConfigured(env: Env = process.env): boolean {
  return list(env.OWNER_ACTOR_IDS).length > 0 || list(env.OWNER_EMAILS).length > 0;
}

export function isOwner(who: OwnerCandidate | null | undefined, env: Env = process.env): boolean {
  if (!who?.actorId) return false;
  if (list(env.OWNER_ACTOR_IDS).includes(who.actorId)) return true;
  const email = who.email?.trim().toLowerCase();
  if (!email || who.emailVerified !== true) return false;
  return list(env.OWNER_EMAILS).some((owner) => owner.toLowerCase() === email);
}

/**
 * Whether an address is one of the owner addresses, confirmed or not: the
 * one question the confirmation page asks before it sends a mail.
 */
export function isOwnerAddress(email: string | null | undefined, env: Env = process.env): boolean {
  const wanted = email?.trim().toLowerCase();
  return Boolean(wanted) && list(env.OWNER_EMAILS).some((owner) => owner.toLowerCase() === wanted);
}
