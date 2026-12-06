import { complete } from "@bitbaum/ai-kit";
import { run } from "../../db/run.ts";
import { VARIETY } from "../../variety/active.ts";
import { reportServerError } from "../errors/report.ts";
import { redact } from "../model/byok.ts";
import { llmHealth, type ModelChain } from "../model/chain.ts";
import { tableChain } from "../stammtisch/wired.ts";
import { writingCap, type AssistDeps } from "./assist.ts";
import { rewriter, toneCap, type Rewriter } from "./tone.ts";

/**
 * The exchange's model calls, wired to this deployment: the database, the
 * variety, and ONE chain for both of them (the writing buttons and the
 * send-time tone rewrite): `safeFreeChain`.
 *
 * FREE: the Stammtisch's free table chain removes every paid link, whatever the person
 * pays for. The paid route is never asked from here.
 *
 * NEVER GROK: a link whose model or provider names Grok or xAI is removed,
 * and so is every auto-router (`openrouter/free`, `openrouter/auto`), which
 * picks a model per call from whatever is in the catalogue that day and so
 * cannot be said not to be one. The filter runs on the finished chain, after
 * the environment has had its say, so naming one in `HEIDI_GROQ_MODELS` or
 * `HEIDI_OPENROUTER_MODELS` does not bring it back.
 */
export const NEVER_MODEL = /grok|x[-.\s]?ai/i;
const AUTO_ROUTER = /^openrouter\/(?:free|auto)$/i;

type ChainLink = ModelChain["chain"][number];

export function allowedLink(link: ChainLink): boolean {
  const provider = link.provider as { id?: unknown; baseUrl?: unknown; paid?: unknown };
  if (provider.paid) return false;
  if (AUTO_ROUTER.test(link.model.trim())) return false;
  return ![link.model, provider.id, provider.baseUrl].some((part) => typeof part === "string" && NEVER_MODEL.test(part));
}

export function safeFreeChain(env: Record<string, string | undefined> = process.env): ModelChain {
  const free = tableChain("free", env);
  return { ...free, chain: free.chain.filter(allowedLink) };
}

const onError = (where: string) => (error: unknown) => {
  console.error(`[exchange/${where}]`, redact(error instanceof Error ? error.message : String(error)));
  void reportServerError(`/api/stammtisch/${where}`, error);
};

/** Help writing (`assist.ts`): only from the route the two buttons call. */
export function assistDeps(signal?: AbortSignal, env: Record<string, string | undefined> = process.env): AssistDeps {
  return { run, pack: VARIETY, chain: safeFreeChain(env), cap: writingCap(env), complete, health: llmHealth, signal, onError: onError("assist") };
}

/** The send-time tone rewrite (`tone.ts`): only from the route that sends a private message. */
export function toneRewriter(signal?: AbortSignal, env: Record<string, string | undefined> = process.env): Rewriter {
  return rewriter({ pack: VARIETY, chain: safeFreeChain(env), cap: toneCap(env), complete, health: llmHealth, signal, onError: onError("tone") });
}
