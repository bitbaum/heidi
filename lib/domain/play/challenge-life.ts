/**
 * How long a challenge lives and what its id looks like: the part of
 * `challenge.ts` a browser may import (that file needs `node:crypto`).
 */
export const CHALLENGE_DAYS = 30;
export const CHALLENGE_MS = CHALLENGE_DAYS * 24 * 60 * 60_000;

export function isChallengeId(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{12}$/.test(value);
}
