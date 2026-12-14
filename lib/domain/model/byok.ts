/**
 * Bring your own key — the shared contract between the browser and the route.
 *
 * Why this exists at all: a brought key buys a better answer than the free
 * chain can give, and some people would rather spend their own money on one.
 *
 * IT IS NO LONGER WHAT MAKES PICTURES POSSIBLE, and the sentence that used to
 * stand here said otherwise: "the free chain has no model that can read a
 * picture". That was stated as a fact about free models and it was never one.
 * `google/gemma-4-26b-a4b-it:free` was already in the chain this app installs,
 * and loki probed it live on 2026-08-13 reading an image correctly. What was
 * actually true is that the chain is ordered for TEXT, so a screenshot met
 * four Groq links that could not read it before reaching one that could — a
 * routing gap, fixed in ai-kit 1.11 in one place for the whole fleet, rather
 * than a property of being free.
 *
 * The cost of that mistake was not theoretical: every visitor who attached a
 * screenshot got a 400 and a sentence telling them to go and get an API key
 * for something Heidi could already do. A screenshot of a WhatsApp thread is
 * the single most valuable thing someone can hand this product, and it was
 * refused for months on the strength of a comment nobody re-read.
 *
 * What a key still buys, honestly: sharper answers on a dense screenshot, and
 * a vendor whose budget is theirs rather than ours. What it no longer buys is
 * permission.
 *
 * WHERE THE KEY LIVES, precisely, because a user deserves a straight answer:
 *
 *   - It is held in THEIR browser's localStorage. Not in a cookie, so it is
 *     never attached to a request they did not choose to make.
 *   - It is sent to our route with each message, over TLS, and used to call the
 *     vendor they picked.
 *   - It is never written to our disk, never put in a database, never logged,
 *     and never returned in a response. The route holds it for the life of one
 *     request. What IS kept is a one-way hash of it beside what Heidi spent on
 *     it (`spend/own-key.ts`), so the reader's own spending limit holds across
 *     requests; the key cannot be read back from the hash.
 *
 * That posture is defensible and explainable. The alternative — storing keys
 * server-side — buys a marginally smoother experience and makes us the
 * custodian of other people's money, which is a promise this project is not
 * ready to make.
 */

import { byokChain as kitChain } from "@bitbaum/ai-kit/byok";
import { DEFAULT_OWN_CAP_USD, OWN_CAP_RANGE_USD } from "../spend/own-key-limits.ts";
import { findProvider, type ProviderId } from "./providers.ts";

export type ByokConfig = {
  provider: ProviderId;
  key: string;
  /** The model id to call. Chosen by the person, defaulted from the provider. */
  model: string;
  /**
   * The most Heidi may spend on this key in thirty days, in dollars: the
   * reader's own limit (`spend/own-key.ts`). Absent in what arrived: the
   * default, so nobody who never opened the setting can be surprised.
   * `readByok` always sets it.
   */
  capUsd?: number;
};

export type ByokCheck = { ok: true; config: ByokConfig } | { ok: false; reason: string };

/** Anything longer than this is a paste accident, not a key. */
const MAX_KEY = 400;
const MAX_MODEL = 120;

/**
 * Validate what arrived, on the server, before any of it reaches a fetch.
 *
 * The provider is looked up in the allowlist rather than trusted, which is the
 * whole defence against being pointed at an internal address.
 */
export function readByok(raw: unknown): ByokCheck {
  if (raw === undefined || raw === null) return { ok: false, reason: "absent" };
  if (typeof raw !== "object") return { ok: false, reason: "malformed" };

  const v = raw as Record<string, unknown>;
  const key = typeof v.key === "string" ? v.key.trim() : "";
  const model = typeof v.model === "string" ? v.model.trim() : "";
  const providerId = typeof v.provider === "string" ? v.provider : "";

  if (!key) return { ok: false, reason: "no key" };
  if (key.length > MAX_KEY) return { ok: false, reason: "key is implausibly long" };
  // A newline in a credential is how a header injection starts.
  if (/[\r\n]/.test(key)) return { ok: false, reason: "key contains a line break" };

  const provider = findProvider(providerId);
  if (!provider) return { ok: false, reason: "unknown provider" };

  if (!model) return { ok: false, reason: "no model" };
  if (model.length > MAX_MODEL) return { ok: false, reason: "model id is implausibly long" };

  const asked = typeof v.capUsd === "number" && Number.isFinite(v.capUsd) ? v.capUsd : DEFAULT_OWN_CAP_USD;
  const capUsd = Math.min(OWN_CAP_RANGE_USD.max, Math.max(OWN_CAP_RANGE_USD.min, asked));

  return { ok: true, config: { provider: provider.id, key, model, capUsd } };
}

/**
 * The ai-kit chain for someone's own key.
 *
 * One link, no fallback: falling through to OUR free models after their paid
 * model failed would silently answer a vision question with a model that
 * cannot see, and bill our budget for the privilege. Better to fail and say so.
 */
export function byokChain(config: ByokConfig) {
  if (!findProvider(config.provider)) return null;
  // ai-kit builds the link: the host from its allowlist, the key in an env
  // var, and (since 1.18) `byok: true` with `dailyTokens: 0`, so its shared
  // bookkeeping — capacity, cooldown, health — never counts a reader's key.
  const { chain, env } = kitChain({ vendor: config.provider, apiKey: config.key, model: config.model });
  return { chain, env };
}

export function redact(text: string): string {
  return text.replace(
    /\b(sk-[A-Za-z0-9-_]{8,}|gsk_[A-Za-z0-9]{8,}|sk-or-[A-Za-z0-9-_]{8,}|xai-[A-Za-z0-9-_]{8,}|csk-[A-Za-z0-9-_]{8,}|AIza[0-9A-Za-z-_]{20,})\b/g,
    "<key>",
  );
}
