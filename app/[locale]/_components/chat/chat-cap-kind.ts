import type { Dictionary } from "@/lib/i18n";

/**
 * Which failures of a chat turn are the free allowance's caps (`chat-cap.tsx`
 * draws them): states, not errors.
 */
export type ChatCapKind = "guest" | "limit" | "paused" | "crowded";

const CAPS: readonly string[] = ["guest", "limit", "paused", "crowded"];

/** A failure kind (`chat-app.ts`) that is a cap, or null. */
export function capOf(kind: unknown): ChatCapKind | null {
  return typeof kind === "string" && CAPS.includes(kind) ? (kind as ChatCapKind) : null;
}

/** The dock keeps only the sentence of a failure: which cap it is, by the dictionary's own sentence. */
export function capOfSentence(sentence: string, t: Dictionary["chat"]): ChatCapKind | null {
  return sentence === t.guest.limit ? "guest" : sentence === t.dailyLimit ? "limit" : sentence === t.caps.paused ? "paused" : sentence === t.caps.crowded ? "crowded" : null;
}
