/**
 * WHICH CAP A REFUSAL IS, read from the answer the way every screen needs it.
 * Nothing is imported, so a component can use it without pulling the server in.
 *
 *   guest   a visitor without an account has had their tries of this
 *           (`spend/teaser.ts`, and the chat's `chat/guest.ts`): the way on is
 *           a free account
 *   daily   a free account has had today's share (`limits.ts` `allowToday`):
 *           tomorrow, or Plus
 *   plan    a paid plan has had today's share (`dailyLimitReached`, `daily-plan`):
 *           tomorrow, and nothing to sell to somebody who already pays
 *   paused  the owner's daily ceiling on the free side is reached: tomorrow
 *
 * Any other 429 is a burst limit ("give it a moment"), which is not a cap.
 */
export type CapKind = "guest" | "daily" | "plan" | "paused";

/** The cap behind this status and `x-heidi-limit` header, or null when it is none of them. */
export function capKindOf(status: number | null, limit: string | null | undefined): CapKind | null {
  if (status !== 429) return null;
  if (limit === "daily-plan") return "plan";
  return limit === "guest" || limit === "daily" || limit === "paused" ? limit : null;
}
