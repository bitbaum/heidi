import { turnFailureMessage } from "@bitbaum/chatkit";
import type { Dictionary } from "@/lib/i18n";

/**
 * Which failures of a chat turn are the free allowance's caps (`chat-cap.tsx`
 * draws them): states, not errors.
 */
export type ChatCapKind = "guest" | "limit" | "plan" | "paused" | "crowded";

const CAPS: readonly string[] = ["guest", "limit", "plan", "paused", "crowded"];

/** A failure kind (`chat-app.ts`) that is a cap, or null. */
export function capOf(kind: unknown): ChatCapKind | null {
  return typeof kind === "string" && CAPS.includes(kind) ? (kind as ChatCapKind) : null;
}

/** The dock keeps only the sentence of a failure: which cap it is, by the dictionary's own sentence. */
export function capOfSentence(sentence: string, t: Dictionary["chat"]): ChatCapKind | null {
  return sentence === t.guest.limit ? "guest" : sentence === t.dailyLimit ? "limit" : sentence === t.caps.plan ? "plan" : sentence === t.caps.paused ? "paused" : isCrowdedSentence(sentence, t.caps) ? "crowded" : null;
}

type CrowdedWords = { crowded: string; crowdedSeconds?: string; crowdedMinutes?: string };

/**
 * "The free answers are all taken": with the time when the first model is
 * back, if a vendor said one (`respond.ts`, `backAt`), else "later". The rule
 * for seconds, minutes and "too far to say" is the chat package's
 * (`turnFailureMessage`), the same in every product.
 */
export function crowdedSentence(caps: CrowdedWords, retryAt?: number, now = Date.now()): string {
  return turnFailureMessage(
    { kind: "crowded", ...(retryAt ? { retryAt } : {}) },
    { crowded: caps.crowded, crowdedSeconds: caps.crowdedSeconds ?? caps.crowded, crowdedMinutes: caps.crowdedMinutes ?? caps.crowded },
    now,
  );
}

const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Any of the crowded sentences, with whatever number is in it. */
export function isCrowdedSentence(sentence: string, caps: CrowdedWords): boolean {
  if (sentence === caps.crowded) return true;
  return [caps.crowdedSeconds, caps.crowdedMinutes].some(
    (template) => !!template && new RegExp(`^${escaped(template).replace(/\\\{(seconds|minutes)\\\}/, "\\d+")}$`).test(sentence),
  );
}
