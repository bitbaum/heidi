import { freeChain, usableChain, type Link, type Provider } from "@bitbaum/ai-kit";

/**
 * The model a pass buys.
 *
 * WHY THIS EXISTS. A pass used to change one number: three times the chat
 * allowance. Nobody reaches the allowance, so the pass sold nothing. What a
 * learner would pay for is a better answer, and a better answer costs money
 * per call, which is exactly what a pass can carry and the open chat cannot.
 *
 * WHAT IT IS. One more row in front of the free chain: the models named in
 * `HEIDI_PASS_MODELS`, on the deployment's own OpenRouter key. No model is
 * named in this repository; which one a pass buys is the deployment's
 * decision, and it changes without a release.
 *
 * WHAT KEEPS IT FROM COSTING MORE THAN A PASS BRINGS IN. Nothing here: the
 * row is marked `paid`, and every rule about paid calls is `@bitbaum/ai-kit`'s
 * (its `spend` module). The row is in the chain only when the fleet's kill
 * switch is off and Heidi has opted in, and a call is made only inside
 * Heidi's and the fleet's daily caps:
 *
 *   HEIDI_PASS_MODELS          model ids at OpenRouter, in order
 *   AI_PAID_DISABLED=0         the fleet's kill switch, off
 *   HEIDI_AI_PAID_OK=1         Heidi opts in
 *   HEIDI_DAILY_PAID_CALLS     Heidi's daily cap (with _INPUT_TOKENS, _OUTPUT_TOKENS)
 *
 * A call the rules refuse is not made, and the walk goes on to the free
 * links behind it. So a pass holder on a day the cap is spent gets the answer
 * everybody gets, never an error.
 *
 * THE ROW IS BUILT BY HAND, not with `withEnvPrefix`. That helper would name
 * its override `HEIDI_OPENROUTER_MODELS`, which is already the free OpenRouter
 * row's: one variable would then set both, and a free id put there to route
 * round a retired model would be gated as paid.
 */

const PASS_MODELS_ENV = "HEIDI_PASS_MODELS";

type Env = Record<string, string | undefined>;

function passProvider(): Provider {
  // The vendor's address and key name are the package's free OpenRouter row's:
  // the same account, asked for other models.
  const free = freeChain().find((p) => p.id === "openrouter");
  if (!free) throw new Error("@bitbaum/ai-kit has no OpenRouter row to build the pass on");
  return {
    id: free.id,
    baseUrl: free.baseUrl,
    keyEnv: free.keyEnv,
    models: [],
    modelsEnv: PASS_MODELS_ENV,
    // Not part of the free pool that fair-share rations.
    dailyTokens: 0,
    routed: true,
    paid: true,
    envPrefix: "HEIDI",
  };
}

/**
 * The links a pass adds. Empty when no model is named, the key is absent, or
 * paid calls are not let through for Heidi: `usableChain` itself leaves a
 * paid row out until the kill switch is off and the app has opted in.
 */
export function passLinks(env: Env = process.env): Link[] {
  return usableChain([passProvider()], env);
}

/**
 * HEIDI MAX: «the best AI models» (the owner, 2026-12-03). One more row in
 * front of the pass row, the models named in `HEIDI_MAX_MODELS`, on the same
 * key and under exactly the same rules (the fleet's kill switch, Heidi's
 * opt-in, the daily caps, all ai-kit's).
 *
 * UNSET, MAX IS ANSWERED ON THE PASS ROUTE, link for link: nothing spends
 * money until the owner names a model (the fleet's rule: no spending without
 * the owner's say). Its own provider id, for the reason `fallbackLinks` has
 * one: a day spent on one row must not drop the next.
 */
const MAX_MODELS_ENV = "HEIDI_MAX_MODELS";

export function maxLinks(env: Env = process.env): Link[] {
  return usableChain([{ ...passProvider(), id: "openrouter-max", modelsEnv: MAX_MODELS_ENV }], env);
}

/** Has the owner named a Max model that can be used here. */
export function maxModelConfigured(env: Env = process.env): boolean {
  return maxLinks(env).length > 0;
}

/**
 * Is there a pass model on this deployment, as far as configuration can say.
 *
 * This is what a page may promise from: a model is named, its key is here,
 * and paid calls are let through for Heidi. Whether today's cap still has
 * room is not asked; a spent cap falls back to the free chain, and the page
 * says "whenever one is available", not "always".
 */
export function passModelConfigured(env: Env = process.env): boolean {
  return passLinks(env).length > 0;
}

/**
 * The paid fallback: a model that answers when every free one is busy.
 *
 * WHY. Measured live 2026-11-26/27: the free models answer a few turns and
 * are then rate-limited together; what is left is an error, or
 * `openrouter/free`, which translated «Chunnsch au no verbi hüt Abig?» as
 * "Das Kind arbeitet auch noch heute Abend?". A chat that fails cannot keep
 * a learner, and a few paid calls a day are the cheapest way to never fail.
 *
 * WHAT IT IS. One more row, for everybody, AFTER the named free models and
 * BEFORE the weak routed one (`chainFor`): the models in
 * `HEIDI_FALLBACK_MODELS`, on the deployment's OpenRouter key. Off until a
 * model is named, and then under exactly the rules a pass model is under —
 * the fleet's kill switch, Heidi's opt-in and the daily caps
 * (`HEIDI_DAILY_PAID_CALLS`, `_INPUT_TOKENS`, `_OUTPUT_TOKENS`), all
 * `@bitbaum/ai-kit`'s. A call the caps refuse is not made, and the walk goes
 * on to the link behind it.
 *
 * ITS OWN PROVIDER ID, on purpose. ai-kit drops every remaining link of a
 * vendor once one of them refuses for the DAY, keyed on the provider id. The
 * free OpenRouter row does exactly that when its day is spent, which is the
 * moment this row exists for; under the same id it would be skipped with it.
 *
 * Never offered in the model picker (`pickable`): a reader's pick goes first,
 * and a paid model picked first would spend the day's cap in an hour.
 */
const FALLBACK_MODELS_ENV = "HEIDI_FALLBACK_MODELS";

export function fallbackLinks(env: Env = process.env): Link[] {
  return usableChain([{ ...passProvider(), id: "openrouter-paid", modelsEnv: FALLBACK_MODELS_ENV }], env);
}
