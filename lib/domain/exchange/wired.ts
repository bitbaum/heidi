import { complete } from "@bitbaum/ai-kit";
import { run } from "../../db/run.ts";
import { VARIETY } from "../../variety/active.ts";
import { reportServerError } from "../errors/report.ts";
import { NEVER_MODEL, bannedLink, llmHealth, type ModelChain } from "../model/chain.ts";
import { tableChain } from "../stammtisch/wired.ts";
import { writingCap, type AssistDeps } from "./assist.ts";
import { logFailure, nameOnly } from "./error-name.ts";
import { rewriter, toneCap, type Rewriter } from "./tone.ts";

/**
 * The exchange's model calls, wired to this deployment: the database, the
 * variety, and ONE chain for both of them (the writing buttons and the
 * send-time tone rewrite): `safeFreeChain`.
 *
 * FREE: the Stammtisch's free table chain removes every paid link, whatever the person
 * pays for. The paid route is never asked from here.
 *
 * NEVER GROK, and never an auto-router (`openrouter/free`, `openrouter/auto`):
 * that rule now lives in the shared chain (`model/chain.ts`, `bannedLink`,
 * applied by `chainFor` and again by the table chain), so the Stammtisch and
 * the chat cannot reach one either. It is asked once more here, on the
 * finished chain, so these two calls do not depend on anybody else's filter.
 */
export { NEVER_MODEL };

type ChainLink = ModelChain["chain"][number];

export function allowedLink(link: ChainLink): boolean {
  return !(link.provider as { paid?: unknown }).paid && !bannedLink(link);
}

export function safeFreeChain(env: Record<string, string | undefined> = process.env): ModelChain {
  const free = tableChain("free", env);
  return { ...free, chain: free.chain.filter(allowedLink) };
}

/**
 * A failed model call on either path: the error's NAME to the console and to
 * the error sink, never its message or stack, which can quote the private
 * message that was sent (`error-name.ts`).
 */
export const exchangeOnError = (where: string) => (error: unknown) => {
  logFailure("exchange", where, error);
  void reportServerError(`/api/stammtisch/${where}`, nameOnly(error));
};

/** Help writing (`assist.ts`): only from the route the two buttons call. */
export function assistDeps(signal?: AbortSignal, env: Record<string, string | undefined> = process.env): AssistDeps {
  return { run, pack: VARIETY, chain: safeFreeChain(env), cap: writingCap(env), complete, health: llmHealth, signal, onError: exchangeOnError("assist") };
}

/** The send-time tone rewrite (`tone.ts`): only from the route that sends a private message. */
export function toneRewriter(signal?: AbortSignal, env: Record<string, string | undefined> = process.env): Rewriter {
  return rewriter({ pack: VARIETY, chain: safeFreeChain(env), cap: toneCap(env), complete, health: llmHealth, signal, onError: exchangeOnError("tone") });
}
