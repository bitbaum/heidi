import { randomInt } from "node:crypto";
import { sessionSecret } from "../../auth/secret.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";
import { run } from "../../db/run.ts";
import { SCENES } from "../../situations/display.ts";
import { VARIETY } from "../../variety/active.ts";
import { tierOf, type Tier } from "../../pay/tier.ts";
import { reportServerError } from "../errors/report.ts";
import { logFailure, nameOnly } from "../exchange/error-name.ts";
import { llmHealth, modelChain, withoutBanned } from "../model/chain.ts";
import { heidiLine, mediate } from "./mediate.ts";
import { metered } from "../spend/gate.ts";
import { DEFAULT_RULEBOOK, parseRulebook, type Rulebook } from "./rulebook.ts";
import type { Deps } from "./service.ts";
import { readRules } from "./store.ts";
import type { TopicScene } from "./topics.ts";

/**
 * The Stammtisch wired to this deployment: the course's situations, the
 * model chain, the database, and the rulebook the owner set. The one place
 * the routes get their `Deps` from; `service.ts` itself imports none of it.
 */

/** The course's situations as a table needs them: their lines in the variety, and who says each. */
export const TOPIC_SCENES: readonly TopicScene[] = SCENES.map((scene) => ({
  id: scene.id,
  lines: scene.phrases.map((p) => ({ text: p.target, say: p.direction === "say" })),
}));

/** The situation an own topic borrows its lines from: small talk, where the build has it. */
export const FALLBACK_SCENE = TOPIC_SCENES.some((s) => s.id === "small-talk") ? "small-talk" : (TOPIC_SCENES[0]?.id ?? "");

/**
 * The rulebook, read at most every few seconds: a phone at a table asks once
 * a second and a half, and the rules change when the owner presses save.
 */
const RULES_TTL_MS = 5_000;
let cached: { at: number; rules: Rulebook } | null = null;

export async function currentRules(now = Date.now()): Promise<Rulebook> {
  if (cached && now - cached.at < RULES_TTL_MS) return cached.rules;
  try {
    cached = { at: now, rules: parseRulebook(await readRules(run, ACTIVE_COURSE.id)) };
    return cached.rules;
  } catch {
    // The rules could not be read: the last ones known, or the defaults. Never no rules.
    return cached?.rules ?? DEFAULT_RULEBOOK;
  }
}

/** After a save, so the next request reads what was saved. */
export function forgetRules(): void {
  cached = null;
}

/** A failed model call at a table: the error's NAME only, to the console and the sink (`exchange/error-name.ts`): a vendor error can echo the line. */
export const tableOnError = (where: string) => (error: unknown) => {
  logFailure("stammtisch", where, error);
  void reportServerError(`/api/stammtisch#${where}`, nameOnly(error));
};

/**
 * What a request needs, for somebody of this tier. Heidi's calls take the route their tier buys (`chainFor`).
 *
 * THE SHARED TABLE CHAIN: the Stammtisch's filter and Heidi's line read it
 * here, and the exchange's writing help and tone rewrite read it through
 * `safeFreeChain`. No Grok and no auto-router in it for any tier, whatever the
 * environment names: `chainFor` already removes them for every caller, and it
 * is said again here so this chain does not depend on how it was built.
 */
export function tableChain(tier: Tier, env: Record<string, string | undefined> = process.env) {
  const routed = modelChain(null, env, tier);
  const chain = withoutBanned(routed.chain);
  // A free person's table talk is paid for by the free pool and never by the capped paid fallback the free
  // chain keeps for chat turns: a screen of one line is not worth the day's paid calls (`mediate.ts`).
  return { ...routed, chain: tier === "free" ? chain.filter((link) => !link.provider.paid) : chain };
}

export function depsFor(tier: Tier, signal?: AbortSignal, actorId?: string): Deps {
  const chain = tableChain(tier);
  // The plan's franc meter (`spend/gate.ts`): a call on a billed link is held first; at a spent meter the same
  // call runs on the free table chain. Free, and a tier whose chain bills nothing, are not counted.
  const onTier = <T>(work: (links: typeof chain) => Promise<T>) =>
    metered({ actorId, tier }, "table", (served) => work(served === tier ? chain : tableChain("free")), { chain: chain.chain }).then((ran) => ran.result);
  return {
    run,
    course: ACTIVE_COURSE.id,
    pack: VARIETY,
    scenes: TOPIC_SCENES,
    fallbackScene: FALLBACK_SCENE,
    secret: sessionSecret(),
    mediate: (text, ask) => onTier((links) => mediate(text, ask, { pack: VARIETY, chain: links, health: llmHealth, signal, onError: tableOnError("mediate") })),
    heidi: (topic, lines) => onTier((links) => heidiLine(topic, lines, { pack: VARIETY, chain: links, health: llmHealth, signal, onError: tableOnError("heidi") })),
    paid: async () => tier !== "free",
    seed: () => randomInt(0, 2 ** 31 - 1),
  };
}

export async function depsOf(actorId: string, signal?: AbortSignal): Promise<Deps> {
  return depsFor(await tierOf(actorId), signal, actorId);
}
