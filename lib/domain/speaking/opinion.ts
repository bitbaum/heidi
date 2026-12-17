import { capKindOf, type CapKind } from "../spend/cap-kind.ts";

/**
 * What became of a request for an opinion on a take, at both ends of the wire.
 *
 * The route answers 200 whenever the learner lost nothing, so the status code
 * alone cannot tell "the model had nothing to add" from "the model could not
 * be reached". `Opinion` is the route's word for it (`judge.ts`), and
 * `askOutcome` is how the screen reads it, together with the one case that IS
 * a status code: the rate limit.
 */

/**
 *   given        a suggestion (or, on the bridge, a verdict on the meaning)
 *   nothing      the model answered and had nothing usable to say
 *   unavailable  this deployment has no model configured
 *   failed       the model could not be reached, or timed out
 *   not-asked    nothing here calls for a model: a bridge take without a task
 */
export type Opinion = "given" | "nothing" | "unavailable" | "failed" | "not-asked";

/**
 * How the request ended, as the screen needs it:
 *
 *   given    there is something to show
 *   nothing  the model answered and had nothing to add
 *   failed   it could not be reached, or there is none (the learner can do
 *            nothing about the difference, so it is one sentence)
 *   limit    too many checks in a short time (HTTP 429)
 *   guest, daily, paused
 *            a free share used up (`spend/cap-kind.ts`): the screen shows the
 *            way on, not "wait a few minutes", which would not work
 */
export type AskOutcome = "given" | "nothing" | "failed" | "limit" | CapKind;

/**
 * Read one exchange with the take route.
 *
 * `status` is the HTTP status, or null when the request itself failed.
 * `body` is the parsed answer, trusted no further than its two fields: an
 * answer without an `opinion` (an older deployment mid-rollout) is read from
 * whether it carried anything. `limit` is the answer's `x-heidi-limit`.
 */
export function askOutcome(status: number | null, body: unknown, limit: string | null = null): AskOutcome {
  const cap = capKindOf(status, limit);
  if (cap) return cap;
  if (status === 429) return "limit";
  if (status === null || status < 200 || status >= 300) return "failed";
  const { opinion, suggestion, meaning } = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  if (opinion === "failed" || opinion === "unavailable") return "failed";
  if (opinion === "given" || Boolean(suggestion) || Boolean(meaning)) return "given";
  return "nothing";
}
