import { run } from "../../db/run.ts";
import { VARIETY } from "../../variety/active.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import { reportServerError } from "../errors/report.ts";
import { askModel } from "../model/ask.ts";
import { bannedLink, llmHealth, type ModelChain } from "../model/chain.ts";
import { meteredOn } from "../spend/gate.ts";
import { tableChain } from "../stammtisch/wired.ts";
import { writingCap, type AssistDeps, type WritingTier } from "./assist.ts";
import { logCode, logFailure, nameOnly } from "./error-name.ts";
import { sessionSecret } from "../../auth/secret.ts";
import { rewriter, toneCap, toneCheckCap, toneRewriteEnabled, type Rewriter, type ToneCode } from "./tone.ts";

/**
 * The exchange's model calls, wired to this deployment: the database, the
 * variety, and the chains: `safeFreeChain` (free, no auto-router)
 * and, cut from it, `groqOnlyChain`.
 *
 * FREE: the Stammtisch's free table chain removes every paid link, whatever the person
 * pays for. The paid route is never asked from here.
 *
 * Never an auto-router (`openrouter/free`, `openrouter/auto`): that rule lives in the shared chain (`model/chain.ts`, `bannedLink`,
 * applied by `chainFor` and again by the table chain), so the Stammtisch and
 * the chat cannot reach one either. It is asked once more here, on the
 * finished chain, so these two calls do not depend on anybody else's filter.
 */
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
 * Groq is the company that hosts open models; it is not Grok, xAI's model.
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
 * SMALLEST MODEL FIRST, for the gate: reading one line and writing two short
 * ones is a small job, and the small models are the ones the free tier has
 * most of. The size is the `<n>b` in a model's name (`gpt-oss-20b` before
 * `gpt-oss-120b`); a name without one keeps its place after those with one.
 * The order within a size is the chain's own.
 */
const sizeOf = (model: string) => {
  const found = /(?:^|[-_/.:])(\d+(?:\.\d+)?)b(?:$|[-_/.:])/i.exec(model);
  return found ? Number(found[1]) : Number.POSITIVE_INFINITY;
};

export function smallestFirst(chain: ModelChain): ModelChain {
  return { ...chain, chain: chain.chain.map((link, i) => ({ link, i })).sort((a, b) => sizeOf(a.link.model) - sizeOf(b.link.model) || a.i - b.i).map(({ link }) => link) };
}

/** The gate's coded events on the console, to be counted: a code and nothing else (`tone.ts`, `ToneCode`). */
const toneCode = (code: ToneCode) => logCode("exchange", "tone", code);

/** Signs the gate's options. Without a secret no ticket is valid, and a picked option is simply read again. */
const ticketSecret = () => {
  try {
    return sessionSecret();
  } catch {
    return "";
  }
};

/**
 * THE GATE ITSELF (`tone.ts`, `check`), wired: Groq only, smallest model
 * first, both meters, the ticket secret. Handed to the send route while the
 * switch is on (`toneRewriter`), and to the writing buttons always
 * (`assistDeps`): what Heidi writes on a tap is read by the same gate.
 */
function toneGate(pack: VarietyPack, signal: AbortSignal | undefined, env: Record<string, string | undefined>): Rewriter {
  const deps = {
    pack,
    chain: smallestFirst(groqOnlyChain(env)),
    cap: toneCap(env),
    checkCap: toneCheckCap(env),
    secret: ticketSecret(),
    complete: askModel,
    health: llmHealth,
    signal,
    onError: exchangeOnError("tone"),
    onCode: toneCode,
  };
  const gate = rewriter(deps);
  // The franc meter's kind `tone` (`spend/gate.ts`, `meteredOn`): counted in the one ledger, and never refused by
  // it. Reading a line and making a rude one kind stays free at a spent meter and at no writing taps left.
  return (run, actorId, text, now, context) => meteredOn(actorId, "tone", deps.chain.chain, () => gate(run, actorId, text, now, context), { env });
}

/**
 * Help writing (`assist.ts`): only from the route the two buttons call.
 * Both buttons, «fix my text» and «suggest a reply», ask Groq and nobody else
 * (`groqOnlyChain`). Without a Groq key, or with Groq failing, the tap gets
 * the ordinary «could not check» answer and its unit back; it is never
 * retried at OpenRouter. What comes back is read by the tone gate before it
 * reaches the box (`tone`): a rude draft is fixed into its kind version.
 * The plan (`tier`) changes how many taps a day there are (`writingCap`),
 * never the chain: Plus and Max ask the same free Groq models. `pack` is the
 * course the learner writes in (the request's, A06): «fix my …» rewrites in
 * that course's language, never in another's.
 */
export function assistDeps(pack: VarietyPack, signal?: AbortSignal, env: Record<string, string | undefined> = process.env, tier: WritingTier = "free"): AssistDeps {
  return { run, pack, chain: groqOnlyChain(env), cap: writingCap(env, tier), complete: askModel, health: llmHealth, signal, onError: exchangeOnError("assist"), tone: toneGate(pack, signal, env) };
}

/**
 * The send-time tone gate (`tone.ts`): only from the route that sends a
 * private message, and only while `HEIDI_TONE_REWRITE_ENABLED` says so
 * (`toneRewriteEnabled`). OFF, which is the default, there is no gate at
 * all: `service.send` is handed nothing, so no model is asked, the line goes
 * through the contact and payment filter as it was written, and nothing is
 * tagged or logged for tone. ON, the gate is always handed over, key or no
 * key: without Groq it HOLDS every line, it never lets one through unread.
 * The environment is read on every call.
 */
export function toneRewriter(signal?: AbortSignal, env: Record<string, string | undefined> = process.env): Rewriter | undefined {
  if (!toneRewriteEnabled(env)) return undefined;
  // A private message between two people of the exchange, whatever course their pages are in: read against the deployment's own variety, as before courses could be chosen.
  return toneGate(VARIETY, signal, env);
}
