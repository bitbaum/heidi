import { createHash, randomBytes } from "node:crypto";

/**
 * A challenge: ten fixed questions behind a link, played by whoever opens it.
 *
 * WHAT IS KEPT, AND FOR HOW LONG. The challenge: its id, which questions, the
 * seed that laid them out, when it was made. Each player: the nickname they
 * typed, right or wrong per question, how many were right and how long the
 * whole thing took. No account, no address, no device id. A challenge and its
 * players are deleted `CHALLENGE_DAYS` after it was made, the next time
 * anybody opens or makes one (`lib/domain/play/store.ts`); there is no timer.
 */
export const CHALLENGE_DAYS = 30;
export const CHALLENGE_MS = CHALLENGE_DAYS * 24 * 60 * 60_000;

/** Players one challenge holds: far beyond a class, short of a table nobody can read. */
export const CHALLENGE_MAX_PLAYERS = 200;

/** The longest a challenge can take that we still believe; anything longer is kept as this. */
export const CHALLENGE_MAX_MS = 60 * 60_000;

export function expired(createdAt: number, now: number): boolean {
  return now - createdAt > CHALLENGE_MS;
}

/** A challenge id: 12 characters of URL-safe base64, 72 random bits. Not guessable, short enough for a chat. */
export function challengeId(): string {
  return randomBytes(9).toString("base64url");
}

export function isChallengeId(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{12}$/.test(value);
}

/** A secret for a host or a player: 192 random bits. Only its hash is stored. */
export function newSecret(): string {
  return randomBytes(24).toString("base64url");
}

export function hashSecret(secret: string): string {
  return createHash("sha256").update(secret).digest("hex");
}

export function looksLikeSecret(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{32}$/.test(value);
}

/** A seed for the questions: a 31-bit integer, so it is a plain `integer` column. */
export function newSeed(): number {
  return randomBytes(4).readUInt32BE(0) >>> 1;
}

/** The time a player says the challenge took, as something we can store. */
export function clampMs(value: unknown): number {
  const ms = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : CHALLENGE_MAX_MS;
  return Math.min(CHALLENGE_MAX_MS, Math.max(0, ms));
}
