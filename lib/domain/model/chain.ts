import { createHealthTracker, freeChain, providerModels, usableChain, type Link, thinksFirst } from "@bitbaum/ai-kit";
import { byokChain, readByok } from "./byok.ts";
import { fallbackLinks, maxLinks, passLinks } from "./pass-model.ts";
import type { Tier } from "../../pay/tier.ts";
import { isWeakFallback } from "./stats.ts";
import { isDropped } from "./link-health.ts";
import { UNMEASURED, belowFloor, standing } from "./measured.ts";
import { turnMemory } from "./turn-memory.ts";
import type { VarietyPack } from "../../variety/pack.ts";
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
 *
 * No vendor is banned. The rule is about money, not about who made the
 * model (owner, 2026-12-14): the free tier runs on free links only, ordered
 * by our own Swiss German rating (`measured.ts`); a paid model runs only when
 * somebody pays for that turn (Plus, Max, or the reader's own key), inside a
 * cap (`lib/config/spend.ts`). History: a review of the exchange (#498,
 * 2026-12-06) had added "never Grok" to every chain; the owner never asked
 * for it, and it is gone.
 *
 * A learner's OWN key (`byokChain`) is not our chain and is not filtered: it
 * is their account with their vendor, and it never serves anybody else.
 */
const AUTO_ROUTER = /^openrouter\/(?:free|auto)$/i;

/** Is this link an auto-router, which no chain may ask (it cannot be rated)? */
export function bannedLink(link: { model: string; provider: object }): boolean {
  return AUTO_ROUTER.test(link.model.trim());
}

/** The chain without the links that may not be asked here. Idempotent. */
export function withoutBanned<L extends { model: string; provider: object }>(chain: readonly L[]): L[] {
  return chain.filter((link) => !bannedLink(link));
}

/** Below the course's measured floor (`measured.ts`): it still answers, after the models that cleared it. */
function belowCourseFloor(model: string): boolean {
  return belowFloor(model, VARIETY.measuredModels);
}

/** Where a model stands in the active course's Swiss German rating (`measured.standing`): lower is better. */
export function courseStanding(model: string): number {
  return standing(model, VARIETY.measuredModels);
}

/**
 * The order while somebody waits for a line in a conversation: the course's
 * rating, but every link that thinks first (`thinksFirst`) after all the quick
 * ones, also after those below the floor. Those slow links were never rated,
 * and stood before two smaller models that answer in a second: when the first
 * model was at its minute limit, a role play sat 20 s on a link that then
 * failed (live 2026-12-25). The dialect gate judges the line whoever wrote it.
 */
export function talkStanding(model: string): number {
  return courseStanding(model) + (model.endsWith(":free") ? 10_000 : 0);
}

/** A chain for one short answer somebody waits for: the links that think first go last, the rest keep their order. A chain with a paid link keeps its own: no free link may move behind one that bills. */
export function quickFirst<L extends Link>(chain: readonly L[]): L[] {
  if (chain.some((l) => l.provider.paid)) return [...chain];
  return [...chain.filter((l) => !thinksFirst(l)), ...chain.filter((l) => thinksFirst(l))];
}

/**
 * A chain for a whole conversation somebody waits for (`made/write.ts`). The chain's order is one
 * course's rating (`measured.ts`), which says nothing about how a model writes another language: there
 * the quick links go first. In the course that measured its models the rating stands, because the
 * lines are what is learned. Live 2026-12-31: a French conversation took over a minute, most of it on slow links.
 */
export function writingChain<L extends Link>(chain: readonly L[], pack: Pick<VarietyPack, "measuredModels">): L[] {
  return pack.measuredModels ? [...chain] : quickFirst(chain);
}

/**
 * May this link CORRECT a learner of this course? Writing a line is one thing:
 * the dialect gate judges it. A correction is learned on purpose, and the gate
 * cannot tell a wrong one: a model below the floor turned «geschter» into
 * «gschter» and left the real mistake (live 2026-12-25). So where the course has measured
 * its models, only one that cleared the floor corrects; a course that measured
 * none, and a paid model, are as before.
 */
export function mayCorrect(link: Link, pack: Pick<VarietyPack, "measuredModels">): boolean {
  return !pack.measuredModels || !!link.provider.paid || standing(link.model, pack.measuredModels) < UNMEASURED;
}

/**
 * The named free models that cleared the course's floor, then those below it,
 * then the paid fallback (paying tiers only), then the weak routed one. A model below the floor
 * still answers before anything is paid for: the owner is never charged to
 * skip a free model that works.
 */
function arranged(free: Link[], env: Env, { paid }: { paid: boolean }): Link[] {
  const live = free.filter((link) => !isDropped(link.model));
  const strong = live.filter((link) => !isWeakFallback(link.model));
  const weak = live.filter((link) => isWeakFallback(link.model));
  // Best to worst by the course's rating; a stable sort keeps the kit's order between equals (the unmeasured).
  const rated = [...strong].sort((a, b) => courseStanding(a.model) - courseStanding(b.model));
  return [...rated.filter((l) => !belowCourseFloor(l.model)), ...rated.filter((l) => belowCourseFloor(l.model)), ...(paid ? fallbackLinks(env) : []), ...weak];
}

/**
 * The order the free tier asks its models in, whether or not this process
 * holds their keys: the same `arranged` and `withoutBanned` as `chainFor(false)`,
 * read from the chain's definition rather than from `usableChain`, which skips
 * a provider with no key. `/technology` publishes this order, so it must be the
 * chat's order and not a second copy of the rule (`engine.test.ts` checks both
 * agree when every key is set).
 */
export function freeOrder(env: Env = process.env): Link[] {
  const links = freeChain("HEIDI")
    .filter((provider) => !provider.paid)
    .flatMap((provider) => providerModels(provider, env).map((model) => ({ provider, model })));
  return withoutBanned(arranged(links, env, { paid: false }));
}

/**
 * The chain for one turn without a brought key, by tier (`lib/pay/tier.ts`):
 * the free chain for free; the pass route for Plus (the pass model first);
 * for Max the Max model first (`HEIDI_MAX_MODELS`) and then exactly Plus's
 * route, so an unset Max model is Plus's route link for link. No tier's chain
 * holds an auto-router (`withoutBanned`), and the free tier holds no paid link.
 *
 * `true`/`false` are read as Plus/free, for callers that only know "pass".
 */
export function chainFor(tier: Tier | boolean, env: Env = process.env): Link[] {
  const t: Tier = tier === true ? "plus" : tier === false ? "free" : tier;
  // `withoutBanned` last, on the whole chain: no auto-router, for any tier and whatever the environment names.
  // The free tier runs on free links only: nobody pays for its turns, so nothing is billed for them.
  if (t === "free") return withoutBanned(arranged(usableChain(freeChain("HEIDI"), env), env, { paid: false }));
  const plus = [...passLinks(env), ...arranged(usableChain(passFreeProviders(env), env), env, { paid: true })];
  return withoutBanned(t === "max" ? [...maxLinks(env), ...plus] : plus);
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
  // Every caller, not only the chat: a spent day is not asked again by the speaking check or the coach either.
  return { chain: preferred(chainFor(tier, env), prefer).filter((link) => !turnMemory.freeDaySpent(link)), env, own: false };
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
