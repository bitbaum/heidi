import { createHealthTracker, freeChain, usableChain, type Link } from "@bitbaum/ai-kit";
import { byokChain, readByok } from "./byok.ts";
import { passLinks } from "./pass-model.ts";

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
/** The chain for one turn without a brought key: the pass model first for a pass holder, the free chain for everybody. */
export function chainFor(pass: boolean, env: Env = process.env): Link[] {
  const free = usableChain(freeChain("HEIDI"), env);
  return pass ? [...passLinks(env), ...free] : free;
}

export function modelChain(byok: unknown, env: Env = process.env, pass = false): ModelChain {
  const own = readByok(byok);
  const links = own.ok ? byokChain(own.config) : null;
  if (links) return { chain: links.chain, env: { ...env, ...links.env }, own: true };
  return { chain: chainFor(pass, env), env, own: false };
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
