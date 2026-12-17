import { randomUUID } from "node:crypto";
import { guestAllowance, teaserCeiling, type AiFeature } from "../../config/ai-allowances.ts";
import type { Tier } from "../../pay/tier.ts";
import { guestCookie, readGuestId } from "../chat/guest.ts";
import { allow, guestPerAddress } from "../limits.ts";
import { appUsageStore, dayOf, type Actor, type UsageStore } from "./usage.ts";

/**
 * THE TEASER GATE, in front of every feature that calls a model or a speech
 * vendor for somebody who is not paying (`config/ai-allowances.ts`):
 *
 *   1. Paying, or on their own key: through, untouched. Their own caps and
 *      the franc meter (`gate.ts`) are theirs, and the teaser ceiling never
 *      pauses them.
 *   2. THE CEILING. What the teasers (guest and free) cost today, on the
 *      owner's basis, has reached `HEIDI_TEASER_DAILY_CEILING_CHF`: paused
 *      until the next UTC day, politely (`paused`). With no funding this is
 *      the most the free side can cost in a day.
 *   3. A GUEST has a few uses of each feature for the life of their cookie
 *      (`guestAllowance`), then is asked to make a free account (`guest`, the
 *      same refusal the chat gives). A browser without the cookie is given
 *      one with the answer (`seal`). The address backstop the chat uses
 *      (`guestPerAddress`) still holds for somebody who clears it.
 *   4. A FREE ACCOUNT goes on to its daily counts (`caps.ts`), unchanged.
 *
 * WHAT IT DOES NOT DO: count a guest's use. The use is written when the work
 * is done (`usage.ts`), so a use that failed costs the guest nothing. Two
 * requests at the same instant from one browser can therefore both pass the
 * last use; the address backstop is the bound on that, as it is on a guest
 * who clears cookies.
 *
 * A STORE THAT CANNOT BE READ lets the use through, as the chat's guest
 * count does: the backstops still hold, and nobody is refused for our
 * outage. The ceiling's sum is cached for `CEILING_TTL_MS`, so it is one
 * small read every few seconds and not one per request; it can overshoot by
 * what the requests in flight cost, which is cents.
 */
type Env = Record<string, string | undefined>;

export const TEASER_LIMIT_HEADER = "x-heidi-limit";
export type TeaserLimit = "guest" | "paused";
const CEILING_TTL_MS = 10_000;

export type TeaserDeps = { store?: UsageStore; env?: Env; now?: Date; newId?: () => string; secure?: boolean };

/** The refusal. `signUp`: the way on is a free account (a guest); otherwise there is none but tomorrow. */
export function teaserRefused(limit: TeaserLimit, feature: AiFeature, signUp: boolean): Response {
  const error = limit === "guest" ? "Make a free account to keep going." : "The free answers are resting for today.";
  return Response.json({ error, limit, feature, signUp, operator: false }, { status: 429, headers: { [TEASER_LIMIT_HEADER]: limit } });
}

const cached = new WeakMap<UsageStore, { key: string; at: number; spent: number }>();

/** Has today's teaser spending reached the ceiling? False when there is none or it cannot be read. */
export async function ceilingReached(deps: TeaserDeps = {}): Promise<boolean> {
  const { micro, basis } = teaserCeiling(deps.env);
  if (micro === null) return false;
  const now = deps.now ?? new Date();
  const key = `${dayOf(now)}:${basis}`;
  try {
    const store = deps.store ?? (await appUsageStore());
    const hit = cached.get(store);
    const fresh = hit && hit.key === key && now.getTime() - hit.at < CEILING_TTL_MS;
    const spent = fresh ? hit.spent : await store.teaserSpent(dayOf(now), basis);
    if (!fresh) cached.set(store, { key, at: now.getTime(), spent });
    return spent >= micro;
  } catch (error) {
    console.error("[heidi/teaser] the ceiling could not be read; letting the use through", (error as Error).name);
    return false;
  }
}

/** Step 2 alone, for a route with a guest count of its own (the chat's `chat/guest.ts`). Null: go on. */
export async function teaserPaused(who: { tier: Tier; ownKey: boolean; signedIn: boolean }, feature: AiFeature, deps: TeaserDeps = {}): Promise<Response | null> {
  if (who.ownKey || who.tier !== "free") return null;
  return (await ceilingReached(deps)) ? teaserRefused("paused", feature, !who.signedIn) : null;
}

export type TeaserPass = {
  ok: true;
  /** Whom the use is written under; null for nobody known. */
  actor: Actor | null;
  /** The guest's id, for `metered`'s `Who`. */
  guestId: string | null;
  /** Put the guest's new cookie on the answer, when the browser had none. */
  seal: (response: Response) => Response;
};
export type TeaserVerdict = TeaserPass | { ok: false; response: Response };

const asIs = (response: Response) => response;

/** Steps 1 to 4. `accountId` null: a guest. */
export async function teaserGate(
  request: Request,
  ask: { feature: AiFeature; accountId: string | null; tier: Tier; ownKey: boolean },
  deps: TeaserDeps = {},
): Promise<TeaserVerdict> {
  const { feature, accountId, tier, ownKey } = ask;
  if (accountId) {
    const paused = await teaserPaused({ tier, ownKey, signedIn: true }, feature, deps);
    if (paused) return { ok: false, response: paused };
    return { ok: true, actor: { kind: "account", id: accountId, tier: ownKey ? "own-key" : tier }, guestId: null, seal: asIs };
  }
  // A guest on their own key spends nothing of ours: no count, no ceiling, nothing written.
  if (ownKey) return { ok: true, actor: null, guestId: null, seal: asIs };

  const cap = guestAllowance(feature, deps.env);
  if (cap === 0) return { ok: false, response: teaserRefused("guest", feature, true) };
  const paused = await teaserPaused({ tier: "free", ownKey: false, signedIn: false }, feature, deps);
  if (paused) return { ok: false, response: paused };

  const existing = readGuestId(request);
  const id = existing ?? (deps.newId ?? randomUUID)();
  const actor: Actor = { kind: "guest", id, tier: "guest" };
  if (existing) {
    const used = await (deps.store ? Promise.resolve(deps.store) : appUsageStore())
      .then((store) => store.usesOf(actor, feature))
      .catch((error: Error) => {
        console.error("[heidi/teaser] a guest's uses could not be read; letting the use through", error.name);
        return 0;
      });
    if (used >= cap) return { ok: false, response: teaserRefused("guest", feature, true) };
  }
  if (!(await allow(guestPerAddress, request, `teaser-${feature}`)).allowed) return { ok: false, response: teaserRefused("guest", feature, true) };

  const secure = deps.secure ?? new URL(request.url).protocol === "https:";
  const seal = existing
    ? asIs
    : (response: Response) => {
        response.headers.append("set-cookie", guestCookie(id, secure));
        return response;
      };
  return { ok: true, actor, guestId: id, seal };
}
