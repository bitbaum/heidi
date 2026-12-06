import { complete } from "@bitbaum/ai-kit";
import { run } from "../../db/run.ts";
import { VARIETY } from "../../variety/active.ts";
import { reportServerError } from "../errors/report.ts";
import { NEVER_MODEL, bannedLink, llmHealth, type ModelChain } from "../model/chain.ts";
import { tableChain } from "../stammtisch/wired.ts";
import { writingCap, type AssistDeps } from "./assist.ts";
import { logFailure, nameOnly } from "./error-name.ts";
import { rewriter, toneCap, toneRewriteEnabled, type Rewriter } from "./tone.ts";

/**
 * The exchange's model calls, wired to this deployment: the database, the
 * variety, and the chains: `safeFreeChain` (free, no Grok, no auto-router)
 * and, cut from it, `groqOnlyChain`.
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
 * GROQ AND NOTHING ELSE (`groqOnlyChain`): the chain of every model call
 * the exchange makes: the send-time tone rewrite, which nobody taps for, and
 * the two writing buttons.
 *
 * The privacy text names one company for the check at send time, Groq in the
 * United States, under standard contractual clauses. So no link of this chain
 * may leave for anybody else: not OpenRouter (no processing agreement, and it
 * hands the line to whichever provider answers), not any other vendor a later
 * change adds to the free chain. The writing buttons take the same chain: a
 * private conversation's lines, the other person's included, go to the one
 * company too. A link is Groq's when its provider is the
 * free chain's `groq` AND its address is Groq's own API; both, so a renamed
 * provider or a redirected address is out rather than in.
 *
 * Groq is the company that hosts open models. It is not Grok, xAI's model,
 * which stays banned in every chain (`bannedLink`): `allowedLink` runs first,
 * so a Grok name set in `HEIDI_GROQ_MODELS` is still removed.
 *
 * NO FALLBACK: without a Groq key, or with Groq down, this chain is empty or
 * fails, and the caller does what it does with no model. Nothing here ever
 * reaches for another company instead.
 */
const GROQ_API = /^https:\/\/api\.groq\.com\//i;

export function groqLink(link: ChainLink): boolean {
  const provider = link.provider as { id?: unknown; baseUrl?: unknown };
  return provider.id === "groq" && typeof provider.baseUrl === "string" && GROQ_API.test(provider.baseUrl);
}

export function groqOnlyChain(env: Record<string, string | undefined> = process.env): ModelChain {
  const free = safeFreeChain(env);
  return { ...free, chain: free.chain.filter(groqLink) };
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

/**
 * Help writing (`assist.ts`): only from the route the two buttons call.
 * Both buttons, «fix my text» and «suggest a reply», ask Groq and nobody else
 * (`groqOnlyChain`). Without a Groq key, or with Groq failing, the tap gets
 * the ordinary «could not check» answer and its unit back; it is never
 * retried at OpenRouter.
 */
export function assistDeps(signal?: AbortSignal, env: Record<string, string | undefined> = process.env): AssistDeps {
  return { run, pack: VARIETY, chain: groqOnlyChain(env), cap: writingCap(env), complete, health: llmHealth, signal, onError: exchangeOnError("assist") };
}

/**
 * The send-time tone rewrite (`tone.ts`): only from the route that sends a
 * private message, and only while `HEIDI_TONE_REWRITE_ENABLED` says so
 * (`toneRewriteEnabled`). OFF, which is the default, there is no rewriter at
 * all: `service.send` is handed nothing, so no model is asked, the line goes
 * through the contact and payment filter as it was written, and nothing is
 * tagged or logged for tone. The environment is read on every call.
 */
export function toneRewriter(signal?: AbortSignal, env: Record<string, string | undefined> = process.env): Rewriter | undefined {
  if (!toneRewriteEnabled(env)) return undefined;
  return rewriter({ pack: VARIETY, chain: groqOnlyChain(env), cap: toneCap(env), complete, health: llmHealth, signal, onError: exchangeOnError("tone") });
}
