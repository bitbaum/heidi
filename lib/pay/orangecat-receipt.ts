import { createPublicKey, verify, type webcrypto } from "node:crypto";
import { isSubscriptionPlan, type SubscriptionPlanId } from "../config/payments.ts";

/**
 * OrangeCat's signed receipt for a plan somebody paid for there.
 *
 * NO SHARED SECRET. OrangeCat signs with the same RSA key it signs its
 * sign-ins with and publishes the public half at `/oauth/jwks.json`, so there
 * is nothing to copy between two servers and nothing here that could leak.
 *
 * A RECEIPT IS NOT A SIGN-IN. It has an issuer (`…/receipts`) and a type
 * (`purchase+jwt`) of its own, and it is made out to one shop (`aud`): a
 * sign-in token sent here is refused, and so is another shop's receipt.
 */
export const RECEIPT_TYPE = "purchase+jwt";
export const RECEIPT_ISSUER_PATH = "/receipts";

/** Clocks of two servers may differ by this much. */
const LEEWAY_S = 60;
/** The longest a plan can run: ten years and a bit, as OrangeCat's own limit. */
const MAX_DAYS = 3660;

export type Receipt = {
  /** OrangeCat's payment, the idempotency key: a receipt sent twice grants once. */
  paymentId: string;
  /** The order made here before we sent the buyer there. */
  order: string;
  plan: SubscriptionPlanId;
  days: number;
  /** What it cost, in rappen. */
  amountRappen: number;
  paidAt: Date;
};

export type Jwk = webcrypto.JsonWebKey & { kid?: string };
type Keys = (kid: string) => Promise<Jwk | null>;

const json = (part: string): Record<string, unknown> | null => {
  try {
    const value: unknown = JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
};

/** The receipt in this token, or null for anything that is not a genuine one for this shop. */
export async function readReceipt(token: unknown, opts: { issuer: string; /** The addresses this shop answers to. */ audience: readonly string[]; keys: Keys; now?: Date }): Promise<Receipt | null> {
  if (typeof token !== "string" || token.length > 4096) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [head, body, signature] = parts as [string, string, string];
  const header = json(head);
  // The algorithm is ours to say, never the token's.
  if (!header || header.alg !== "RS256" || header.typ !== RECEIPT_TYPE || typeof header.kid !== "string") return null;
  const jwk = await opts.keys(header.kid);
  if (!jwk || jwk.kty !== "RSA") return null;
  try {
    const key = createPublicKey({ key: jwk, format: "jwk" });
    if (!verify("RSA-SHA256", Buffer.from(`${head}.${body}`), key, Buffer.from(signature, "base64url"))) return null;
  } catch {
    return null;
  }

  const c = json(body);
  if (!c || c.iss !== opts.issuer || typeof c.aud !== "string" || !opts.audience.includes(c.aud)) return null;
  const now = (opts.now ?? new Date()).getTime() / 1000;
  if (typeof c.exp !== "number" || c.exp < now - LEEWAY_S) return null;
  if (typeof c.iat !== "number" || c.iat > now + LEEWAY_S) return null;

  const paidAt = typeof c.paid_at === "string" ? new Date(c.paid_at) : null;
  if (typeof c.jti !== "string" || !c.jti || typeof c.order !== "string" || !c.order) return null;
  if (typeof c.plan !== "string" || !isSubscriptionPlan(c.plan)) return null;
  if (typeof c.days !== "number" || !Number.isInteger(c.days) || c.days < 1 || c.days > MAX_DAYS) return null;
  if (typeof c.price !== "number" || !(c.price > 0) || c.currency !== "CHF") return null;
  if (!paidAt || Number.isNaN(paidAt.getTime())) return null;
  return { paymentId: c.jti, order: c.order, plan: c.plan, days: c.days, amountRappen: Math.round(c.price * 100), paidAt };
}

const KEYS_FRESH_MS = 60 * 60_000;
/** An unknown key id asks again at most this often, so made-up ids cannot make this server call OrangeCat at will. */
const KEYS_RETRY_MS = 30_000;

/** OrangeCat's published keys, kept for an hour and read again when a new key id appears. */
export function orangeCatKeys(baseUrl: string, fetcher: typeof fetch = fetch, clock: () => number = Date.now): Keys {
  let held: { at: number; keys: Jwk[] } | null = null;
  return async (kid) => {
    const find = () => held?.keys.find((key) => key.kid === kid) ?? null;
    const age = held ? clock() - held.at : Infinity;
    const known = find();
    if ((known && age < KEYS_FRESH_MS) || (!known && age < KEYS_RETRY_MS)) return known;
    const response = await fetcher(`${baseUrl}/oauth/jwks.json`, { signal: AbortSignal.timeout(5_000), cache: "no-store" });
    if (!response.ok) throw new Error(`OrangeCat's keys: ${response.status}`);
    const answer = (await response.json()) as { keys?: Jwk[] };
    held = { at: clock(), keys: Array.isArray(answer.keys) ? answer.keys : [] };
    return find();
  };
}
