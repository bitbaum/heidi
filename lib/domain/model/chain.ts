import { createHealthTracker, freeChain, usableChain, type Link } from "@bitbaum/ai-kit";
import { byokChain, readByok } from "./byok.ts";
import { fallbackLinks, maxLinks, passLinks } from "./pass-model.ts";
import type { Tier } from "../../pay/tier.ts";
import { isWeakFallback } from "./stats.ts";
import { isDropped } from "./link-health.ts";
import { belowFloor } from "./measured.ts";
import { VARIETY } from "../../variety/active.ts";

/**
 * Which models answer a request, decided once.
 *
 * The four lines below were copied into four files (the chat, the speaking
 * take twice, the listening questions), each with its own copy of the rule,
 * and three routes imported the health tracker from the chat's route file:
 * a route importing another route to share a variable.
 */

/** One per process, so a future /api/health/ai reports the tracker every model call feeds. */
export const llmHealth = createHealthTracker();

type Env = Record<string, string | undefined>;

export type ModelChain = {
  chain: ReturnType<typeof usableChain>;
  env: Env;
  /** The learner's own key answers, not the free tier. */
  own: boolean;
};

/**
 * The chain for a request that may carry the learner's own key.
 *
 * A BROUGHT KEY REPLACES THE FREE CHAIN rather than extending it: falling
 * through to ours after their paid model failed would spend our budget
 * answering a turn they are paying for, and would silently downgrade the
 * answer they chose.
 *
 * An empty chain is a deployment without a model, which every caller treats
 * as "this one extra is not available", never as an error.
 *
 * `pass` puts the model a pass buys in front of the free chain
 * (`pass-model.ts`); it changes nothing for somebody with their own key.
 */
/**
 * THE PASS ROUTE: the free chain's own providers, read through the pass's own
 * names, so a pass holder's turns can leave the shared free pool without a
 * release. With none of these set it IS the free chain, link for link.
 *
 *   HEIDI_PASS_GROQ_API_KEY     a Groq key used only for pass holders' chat, for
 *                               the day that key is a paid one. Unset: the
 *                               shared GROQ_API_KEY. Set, the link is `groq-pass`,
 *                               so its rate-limit bookkeeping is not shared with
 *                               the free key's.
 *   HEIDI_PASS_GROQ_MODELS      the models for that route, in order (same shape
 *                               as `HEIDI_GROQ_MODELS`). Likewise
 *                               `HEIDI_PASS_<VENDOR>_API_KEY` and `_MODELS` for
 *                               any other vendor of the free chain.
 *
 * No key is added by this change. Paid OpenRouter stays where it was
 * (`pass-model.ts`, `AI_PAID_DISABLED`, `HEIDI_AI_PAID_OK`).
 */
function passFreeProviders(env: Env) {
  return freeChain("HEIDI").map((provider) => {
    const slug = provider.id.toUpperCase().replace(/[^A-Z0-9]+/g, "_");
    const keyEnv = `HEIDI_PASS_${slug}_API_KEY`;
    const modelsEnv = `HEIDI_PASS_${slug}_MODELS`;
    let out = provider;
    if (env[modelsEnv]?.trim()) out = { ...out, modelsEnv };
    if (env[keyEnv]?.trim()) out = { ...out, id: `${provider.id}-pass`, keyEnv };
    return out;
  });
}

/**
 * WHAT A CHAIN MAY NEVER HOLD, decided on the FINISHED chain (`chainFor`),
 * after the environment has had its say:
 *
 *   an auto-router  `openrouter/free`, `openrouter/auto`: it picks a model per
 *                   call from whatever is in the catalogue that day, so nobody
 *                   can say which model answered. Never, in any chain.
 *   Grok / xAI      never on a FREE link and never in the free tier: the
 *                   owner's rule (2026-12-14) is that nothing free runs on it.
 *                   A PAID link in the Plus or Max route may name it, if the
 *                   deployment configures one (`HEIDI_PASS_MODELS`,
 *                   `HEIDI_MAX_MODELS`): somebody is paying for that turn.
 *
 * History: the exchange's review (#498, 2026-12-06) asked for "never Grok" on
 * its free chain, and it was then widened to every chain and every tier. On
 * 2026-12-14 the owner said that was never their rule for paying users; the
 * exchange, the Stammtisch and the free tier keep the strict form.
 *
 * A learner's OWN key (`byokChain`) is not our chain and is not filtered: it
 * is their account with their vendor, and it never serves anybody else.
 */
export const NEVER_MODEL = /grok|x[-.\s]?ai/i;
const AUTO_ROUTER = /^openrouter\/(?:free|auto)$/i;

/**
 * Is this link one that may not be asked here? An auto-router never; Grok
 * unless `paidGrok` and the link is a paid one.
 */
export function bannedLink(link: { model: string; provider: object }, { paidGrok = false } = {}): boolean {
  const provider = link.provider as { id?: unknown; baseUrl?: unknown; paid?: unknown };
  if (AUTO_ROUTER.test(link.model.trim())) return true;
  const grok = [link.model, provider.id, provider.baseUrl].some((part) => typeof part === "string" && NEVER_MODEL.test(part));
  // «:free» is OpenRouter's free variant of a model, whatever row it sits on.
  return grok && !(paidGrok && provider.paid === true && !/:free$/i.test(link.model.trim()));
}

/** The chain without the links that may not be asked here. Idempotent. */
export function withoutBanned<L extends { model: string; provider: object }>(chain: readonly L[], rule: { paidGrok?: boolean } = {}): L[] {
  return chain.filter((link) => !bannedLink(link, rule));
}

/** Below the course's measured floor (`measured.ts`): it still answers, after the models that cleared it. */
function belowCourseFloor(model: string): boolean {
  return belowFloor(model, VARIETY.measuredModels);
}

/**
 * The named free models that cleared the course's floor, then those below it,
 * then the paid fallback, then the weak routed one. A model below the floor
 * still answers before anything is paid for: the owner is never charged to
 * skip a free model that works.
 */
function arranged(free: Link[], env: Env): Link[] {
  const live = free.filter((link) => !isDropped(link.model));
  const strong = live.filter((link) => !isWeakFallback(link.model));
  const weak = live.filter((link) => isWeakFallback(link.model));
  return [...strong.filter((l) => !belowCourseFloor(l.model)), ...strong.filter((l) => belowCourseFloor(l.model)), ...fallbackLinks(env), ...weak];
}

/**
 * The chain for one turn without a brought key, by tier (`lib/pay/tier.ts`):
 * the free chain for free; the pass route for Plus (the pass model first);
 * for Max the Max model first (`HEIDI_MAX_MODELS`) and then exactly Plus's
 * route, so an unset Max model is Plus's route link for link. No tier's chain
 * holds an auto-router, and no free link holds Grok (`withoutBanned`).
 *
 * `true`/`false` are read as Plus/free, for callers that only know "pass".
 */
export function chainFor(tier: Tier | boolean, env: Env = process.env): Link[] {
  const t: Tier = tier === true ? "plus" : tier === false ? "free" : tier;
  // `withoutBanned` last, on the whole chain: no Grok, no auto-router, for any tier and whatever the environment names.
  if (t === "free") return withoutBanned(arranged(usableChain(freeChain("HEIDI"), env), env));
  const plus = [...passLinks(env), ...arranged(usableChain(passFreeProviders(env), env), env)];
  // A paying tier: a paid link may name Grok; free links in its fallback may not.
  return withoutBanned(t === "max" ? [...maxLinks(env), ...plus] : plus, { paidGrok: true });
}

/**
 * The models a reader may pick first: the free ones that cleared the course's
 * measured floor. A paid row is never a pick; a model below the floor still
 * answers as a last resort, but nobody is invited to choose it.
 */
export function pickable(env: Env = process.env): string[] {
  return [...new Set(chainFor(false, env).filter((link) => !link.provider.paid && !isWeakFallback(link.model) && !belowCourseFloor(link.model)).map((link) => link.model))];
}

export function modelChain(byok: unknown, env: Env = process.env, tier: Tier | boolean = "free", prefer?: unknown): ModelChain {
  const own = readByok(byok);
  const links = own.ok ? byokChain(own.config) : null;
  if (links) return { chain: links.chain, env: { ...env, ...links.env }, own: true };
  return { chain: preferred(chainFor(tier, env), prefer), env, own: false };
}

/**
 * The chain with the reader's chosen model tried first.
 *
 * The chat names its models and lets the reader pick one (the model sheet,
 * `/models`). A pick only REORDERS: the rest of the chain still stands behind
 * it, so a chosen model that is down or rate-limited costs a fallback, not an
 * unanswered turn. Matched against the links this deployment actually has,
 * so a client cannot name a model we do not run — an unknown pick is ignored.
 */
export function preferred<L extends { model: string }>(chain: L[], prefer: unknown): L[] {
  if (typeof prefer !== "string" || !prefer) return chain;
  // A paid link is never moved to the front, whatever the client names.
  const first = chain.filter((link) => link.model === prefer && !(link as { provider?: { paid?: boolean } }).provider?.paid);
  if (first.length === 0) return chain;
  return [...first, ...chain.filter((link) => link.model !== prefer)];
}

/**
 * The learner's OWN key only, or null. For a call nobody asked for (an example
 * sentence fetched after a word is kept): a side effect must not spend the
 * free tier every app on the box shares.
 */
export function ownChain(byok: unknown, env: Env = process.env): ModelChain | null {
  const own = readByok(byok);
  const links = own.ok ? byokChain(own.config) : null;
  if (!links || links.chain.length === 0) return null;
  return { chain: links.chain, env: { ...env, ...links.env }, own: true };
}
