import { createHmac, timingSafeEqual } from "node:crypto";
import type { Answer } from "../chat/types.ts";
import { shareable, sharePagesOn } from "./phrase.ts";

/**
 * PROOF THAT HEIDI SAID IT (SH02, SH07). SERVER ONLY.
 *
 * `/api/share` publishes a phrase and its meaning that arrive from the
 * browser. Re-deciding `shareable()` there stops a private answer, but not a
 * made-up one: anybody could post `{ dialect: "<anything the gate passes>",
 * local: "<any sentence>" }` and get a public page and a card under our
 * address. Worse, pages are one per phrase (SH03), so the first page made for
 * «Grüezi mitenand» is the page every later learner's share of it returns:
 * a forged meaning would stand for everybody.
 *
 * So the chat route seals what a share would publish when it gives the
 * answer: an HMAC of the course, the phrase and the meaning under the
 * server's secret. The answer carries the seal (`Answer.share`) back to the
 * browser, and the share route publishes only a page whose seal matches what
 * it recomputes. The browser cannot make one: it never sees the secret.
 */

/** The secret the seal is keyed with: the auth secret the server already holds. Null without one, and then nothing is sealed. */
export function sealSecret(env: Readonly<Record<string, string | undefined>> = process.env): string | null {
  const secret = env.BETTER_AUTH_SECRET?.trim();
  return secret ? secret : null;
}

function mac(secret: string, course: string, phrase: string, meaning: string): Buffer {
  // A purpose prefix, so this MAC can never be mistaken for another made with the same secret.
  return createHmac("sha256", secret).update(`heidi.share.v1\u0000${course}\u0000${phrase}\u0000${meaning}`).digest();
}

/** The seal of a page that may be published: course, phrase and meaning exactly as `shareable()` gives them. */
export function sealPhrase(secret: string, course: string, phrase: string, meaning: string): string {
  return mac(secret, course, phrase, meaning).toString("base64url");
}

/** Whether `seal` was made by `sealPhrase` for exactly this course, phrase and meaning. */
export function sealHolds(secret: string, course: string, phrase: string, meaning: string, seal: unknown): boolean {
  if (typeof seal !== "string" || seal.length > 64) return false;
  const given = Buffer.from(seal, "base64url");
  const expected = mac(secret, course, phrase, meaning);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * The answer as the chat routes send it: sealed when a share of it could be
 * published (share pages on, a secret, and `shareable` says yes), else as it
 * was. `asked` is the learner's line, as the share route will be told it.
 */
export function withShareSeal<A extends Answer>(answer: A, asked: string, course: string, env: Record<string, string | undefined> = process.env): A {
  const secret = sealSecret(env);
  if (!secret || !sharePagesOn(env)) return answer;
  const verdict = shareable(answer, asked);
  return verdict.ok ? { ...answer, share: sealPhrase(secret, course, verdict.phrase, verdict.meaning) } : answer;
}
