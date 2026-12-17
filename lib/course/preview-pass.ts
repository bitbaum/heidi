import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * THE PREVIEW PASS (A06): an admin learns in a course still being written,
 * on the live site, while nobody else sees anything change.
 *
 * `HEIDI_MULTI_COURSE` and `HEIDI_COURSES_PREVIEW` are the server's, so they
 * show the course menu to every visitor or to none. The pass is the device's:
 * an admin turns it on in settings (`app/api/course/preview`), the server
 * checks the role there and sets this cookie, and from then on every request
 * that carries it may choose any registered course (`courseAccess`).
 *
 * A SIGNATURE, NOT A LOOKUP. Every page and every API route asks which course
 * it is in, so the pass must cost no database read: it is an HMAC over the
 * user and the expiry, made with the session secret, and checking it is one
 * hash. What that trades away: a pass outlives a role taken away until it
 * expires (30 days), until the person signs out (`lib/auth`, `signOut`) or
 * until the session secret changes. It grants nothing but courses to look
 * at: no data, no back office.
 *
 * Server only (`node:crypto`). Nothing here reads the environment or the
 * clock: the caller hands in the secret and the time, so a test can.
 */

/** The cookie that carries the pass. HttpOnly: no script on a page can read or make one. */
export const PREVIEW_COOKIE = "heidi-preview";

/** How long a pass lasts. Long enough to learn with, short enough that a lost phone's pass ends. */
export const PASS_MS = 30 * 24 * 60 * 60 * 1000;

/** The sign-in's own minimum (accountkit): with a shorter secret no pass is made, and none is accepted. */
const MIN_SECRET = 32;

/** A real pass is about 100 characters; anything far longer is not one and is not hashed. */
const MAX_TOKEN = 512;

/** The signed text names its purpose, so no other token signed with the same secret reads as a pass. */
function mac(secret: string, userId: string, expires: number): string {
  return createHmac("sha256", secret).update(`course-preview\n${userId}\n${expires}`).digest("base64url");
}

/** A new pass for this user, good for `PASS_MS` from `now`; null without a usable secret or user. */
export function passFor(secret: string, userId: string, now: number): string | null {
  if (secret.length < MIN_SECRET || !userId) return null;
  const expires = now + PASS_MS;
  return `${Buffer.from(userId).toString("base64url")}.${expires}.${mac(secret, userId, expires)}`;
}

/**
 * The user a pass was made for, while it is genuine and unexpired; otherwise
 * null, never an error: a forged, altered, expired or malformed pass is
 * simply no pass, and the request is in the deployment's own course.
 */
export function passHolder(secret: string, token: unknown, now: number): string | null {
  if (secret.length < MIN_SECRET || typeof token !== "string" || token.length > MAX_TOKEN) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [encoded, at, given] = parts;
  const expires = Number(at);
  // Only the spelling `passFor` writes counts, and a pass is only ever made
  // for PASS_MS ahead: a later expiry was not made here.
  if (!Number.isSafeInteger(expires) || String(expires) !== at || expires <= now || expires > now + PASS_MS) return null;
  const userId = Buffer.from(encoded, "base64url").toString("utf8");
  // Node decodes base64url leniently; only the spelling `passFor` writes counts.
  if (!userId || Buffer.from(userId).toString("base64url") !== encoded) return null;
  const a = Buffer.from(given);
  const b = Buffer.from(mac(secret, userId, expires));
  return a.length === b.length && timingSafeEqual(a, b) ? userId : null;
}

/**
 * The `Set-Cookie` line that stores a pass, or clears it (`null`). `Secure`
 * only on https, so a local run can keep it (as the guest cookie does);
 * SameSite=Lax, so a link from elsewhere still opens the page in the course.
 */
export function passCookieLine(token: string | null, secure: boolean): string {
  const age = token === null ? 0 : Math.floor(PASS_MS / 1000);
  return `${PREVIEW_COOKIE}=${token ?? ""}; Path=/; Max-Age=${age}; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
}
