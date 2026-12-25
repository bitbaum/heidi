import { FREE_THINKING_ROOM, createTurnMemory, thinksFirst, type Link, type TurnMemory } from "@bitbaum/ai-kit";

/**
 * What this process remembers about its models between turns: which just said
 * "busy" and until when, which answered empty or timed out, how fast each
 * served, what output limit a refusal named, and whether the day's free
 * requests are spent.
 *
 * The logic is `@bitbaum/ai-kit`'s (`turn.ts`); it was written here first
 * (DHE-19, and the four chat faults of 24 December 2026) and moved there so
 * every product has it. Here only the one memory lives, on `globalThis`
 * because Next bundles routes apart, and two copies would each remember half.
 */
const KEY = Symbol.for("heidi.turn-memory");
export const turnMemory: TurnMemory = ((globalThis as Record<symbol, TurnMemory | undefined>)[KEY] ??= createTurnMemory({
  // Groq's qwen refuses more than 1,000 output tokens a minute: known, so not learned by a refusal after every restart.
  caps: { "groq/qwen/qwen3.8-27b": 1000 },
}));

/** What to ask this link for: room to think first where it does, inside the limit it named. */
export function capFor(link: Link, requested: number | undefined): number | undefined {
  if (requested === undefined) return requested;
  return turnMemory.cap(link, thinksFirst(link) ? Math.max(requested, FREE_THINKING_ROOM) : requested);
}
