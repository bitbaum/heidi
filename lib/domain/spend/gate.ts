import { AsyncLocalStorage } from "node:async_hooks";
import type { UsageEvent } from "@bitbaum/ai-kit";
import { dbConfigured } from "../../db/index.ts";
import type { Tier } from "../../pay/tier.ts";
import { readByok, type ByokConfig } from "../model/byok.ts";
import { chainFor } from "../model/chain.ts";
import { lossBudget } from "@bitbaum/adminkit/spend";
import { capFor, type CapOf } from "./cap.ts";
import { moneyPolicy, type PolicyOf } from "./policy.ts";
import { costMicro, holdMicro, type Tokens } from "./price.ts";
import { spendMeter, type SpendKind, type SpendMeter } from "./meter.ts";
import { DEFAULT_OWN_CAP_USD, ownCapMicro, ownCostMicro, ownHoldMicro, ownKeyId } from "./own-key.ts";
import { poolsForHold, type PoolsOf } from "./pools.ts";
import { listenToUsage } from "./sink.ts";
import { actorOf, recordingUsage, type UsageStore } from "./usage.ts";

/**
 * THE GATE IN FRONT OF EVERY BILLED CALL A PAYING PERSON MAKES.
 *
 * `metered` is the whole of it for a caller:
 *
 *   const { result, meter } = await metered(who, "chat", (tier) => work(tier));
 *
 * 0. Somebody with their OWN KEY (`who.byok`): the key bills them, not
 *    Heidi, and it is held against THEIR limit (`own-key.ts`) the same way.
 *    Over it, the key is not used: the work runs as if no key had been
 *    brought, and `meter` says so.
 * 1. Somebody on Free: the work runs as it always did. Nothing is reserved,
 *    because nothing of theirs bills Heidi. ONLY when the owner has set a loss
 *    budget (`policy.ts`: 0 until then) does an account on Free walk the Plus
 *    route, held against its own share of that budget and the whole of it;
 *    without room it is Free as ever, and nothing is said. A paying tier with no person or
 *    no database to count on: a billed link is NOT asked (step 4).
 * 2. A paying person whose route has no billed link today (no pass model is
 *    named, the pass key is the shared free one): the same. Nothing can cost
 *    anything, so there is nothing to count.
 * 3. Otherwise the most this work can cost is held first (`meter.ts`). It
 *    fits: the work runs on their tier, every billed call it makes is priced
 *    as it finishes (`price.ts`), and the hold is settled to that sum.
 * 4. It does not fit, or the meter could not be asked: THE BILLED CALL IS NOT
 *    MADE. The work runs on `free`, the route every free learner has, and
 *    the caller is handed `meter` to say so: what happened and from when
 *    there is room again. Nothing fails silently and nothing is billed.
 *
 * HOW A CALL IS PRICED WITHOUT TOUCHING EVERY CALLER. `@bitbaum/ai-kit`
 * reports each finished call to one sink (`setUsageSink`): provider, model,
 * whether it was paid, the tokens. The sink here adds the call's cost to the
 * piece of work it ran inside (an `AsyncLocalStorage` scope opened by
 * `metered`), then passes the event on to whoever was listening before, the
 * fleet's own usage log included. A call outside any scope is only passed on.
 */
import type { MeterNote } from "./note.ts";

export type { MeterNote };

export type Budget = { tokens: Tokens; calls: number };

/**
 * The most each kind of work can use: the tokens of ONE call at its largest,
 * and how many calls one piece of work can make. Upper bounds, on purpose
 * above what the routes allow (the chat: 21 messages of 2,000 characters,
 * its instructions, pictures, and up to two more asks when an answer is
 * rejected), because the hold has to cover the worst turn, not the usual one.
 */
export const BUDGETS: Record<SpendKind, Budget> = {
  chat: { tokens: { input: 30_000, output: 4_000 }, calls: 3 },
  speaking: { tokens: { input: 8_000, output: 2_000 }, calls: 2 },
  reading: { tokens: { input: 12_000, output: 4_000 }, calls: 2 },
  table: { tokens: { input: 8_000, output: 1_000 }, calls: 2 },
  writing: { tokens: { input: 4_000, output: 400 }, calls: 2 },
  tone: { tokens: { input: 4_000, output: 400 }, calls: 2 },
  // A plan reads up to 7,000 characters of somebody's own text beside the course's list of conversations (`made/plan.ts`).
  path: { tokens: { input: 20_000, output: 3_000 }, calls: 1 },
  // Fourteen lines in two or three languages, and once more when the gate asks for it (`made/write.ts`).
  scene: { tokens: { input: 10_000, output: 5_000 }, calls: 2 },
  voice: { tokens: { input: 0, output: 0 }, calls: 0 },
  dictation: { tokens: { input: 0, output: 0 }, calls: 0 },
};

/** One piece of work being counted: what its calls cost so far, priced by `price`, and which models answered. */
type Scope = { micro: number; perCall: Tokens; env: Record<string, string | undefined>; models: string[]; price: (event: UsageEvent, scope: Scope) => number };
const heidiPrice = (event: UsageEvent, open: Scope) => costMicro(event, open.perCall, open.env);
const ownPrice = (event: UsageEvent, open: Scope) => (event.byok ? ownCostMicro(event, open.perCall, open.env) : 0);
const scope = new AsyncLocalStorage<Scope>();

/** One served call into the scope it ran in: its cost, and the model if it cost anything. */
function count(open: Scope, event: UsageEvent): void {
  const cost = open.price(event, open);
  open.micro += cost;
  if (cost > 0) open.models.push(event.model);
}

/** One listener per process (`sink.ts`): a served call inside an open scope is counted into it. */
function install() {
  listenToUsage("heidi.spend.sink", (event) => {
    const open = scope.getStore();
    if (open && event.outcome === "served") count(open, event);
  });
}

/**
 * `byok`: the reader's own key as it arrived (`readByok` reads it here); `ownKey` alone, for a caller that only knows one was brought.
 * `guestId`: a visitor without an account (`heidi_guest`), so their use is written under that id (`usage.ts`).
 */
export type Who = { actorId: string | null | undefined; tier: Tier; ownKey?: boolean; byok?: unknown; guestId?: string | null };

export type MeteredDeps = {
  meter?: SpendMeter;
  /** The chain this work walks on the person's tier: what the hold is sized from. Default: the tier's chat chain. */
  chain?: readonly { model: string; provider: object }[];
  env?: Record<string, string | undefined>;
  now?: Date;
  database?: boolean;
  /** This person's franc cap (`cap.ts`): a share of what they pay. */
  capOf?: CapOf;
  /** The shared pools the hold must also fit in (`pools.ts`): their organisation's cap, the global cap. */
  poolsOf?: PoolsOf;
  /** The owner's money policy (`policy.ts`). */
  policyOf?: PolicyOf;
  /** Where the use is written (`usage.ts`); the app's store by default. */
  usage?: UsageStore;
};

export async function metered<T>(
  who: Who,
  kind: SpendKind,
  work: (tier: Tier, byok?: unknown) => Promise<T>,
  deps: MeteredDeps = {},
): Promise<{ result: T; meter: MeterNote | null }> {
  // Whoever it is and whatever it costs, the use is written per person and feature (`usage.ts`): the CAC's numbers.
  const ownKey = Boolean(who.ownKey) || (who.byok !== undefined && who.byok !== null && readByok(who.byok).ok);
  const actor = actorOf({ accountId: who.actorId, guestId: who.guestId, tier: who.tier, ownKey });
  return recordingUsage(actor, kind, () => meteredWork(who, kind, work, deps), { env: deps.env, now: deps.now, store: deps.usage });
}

/**
 * Will this turn really run on the reader's own key?
 *
 * The routes exempt an own-key turn from the day's allowance, the guest count
 * and the teaser ceiling, because it spends nothing of ours. They used to ask
 * only whether the key was WELL-FORMED (`readByok`), while `ownKeyMetered`
 * below answers on the free route whenever the key's own limit has no room.
 * Together: a made-up key with a one-cent limit was exempt from every count
 * and then served free, without end (found 2026-12-31). The exemption is now
 * for a key that will be used: well-formed, countable, and with room for this
 * turn inside its own limit. Anything else is an ordinary turn, counted as one.
 *
 * A read, not a hold: `ownKeyMetered` still reserves. A turn that passes here
 * and loses the reserve to a concurrent one runs free once; it cannot repeat.
 */
export async function ownKeyServes(byok: unknown, kind: SpendKind, deps: Pick<MeteredDeps, "meter" | "env" | "now" | "database"> = {}): Promise<boolean> {
  if (byok === undefined || byok === null) return false;
  const own = readByok(byok);
  if (!own.ok) return false;
  if (!(deps.database ?? dbConfigured())) return false;
  const state = await (deps.meter ?? spendMeter).state(ownKeyId(own.config.key), deps.now, "own-key").catch(() => null);
  if (!state) return false;
  return state.spent + ownHoldMicro(own.config, BUDGETS[kind], deps.env ?? process.env) <= ownCapMicro(own.config);
}

/** `metered` without the usage record: the hold, the work, the settle. */
async function meteredWork<T>(
  who: Who,
  kind: SpendKind,
  work: (tier: Tier, byok?: unknown) => Promise<T>,
  deps: MeteredDeps,
): Promise<{ result: T; meter: MeterNote | null }> {
  const env = deps.env ?? process.env;
  const own = who.byok === undefined || who.byok === null ? null : readByok(who.byok);
  if (own?.ok) return ownKeyMetered(own.config, who, kind, work, deps);
  // A caller that knows only that a key was brought, not the key: it is the reader's bill, not Heidi's.
  if (who.ownKey && who.byok === undefined) return { result: await work(who.tier, undefined), meter: null };
  const counted = Boolean(who.actorId) && (deps.database ?? dbConfigured());
  // What the owner lets free accounts cost, if anything; a policy that cannot be read is no loss.
  const policy = who.tier === "free" && counted ? await (deps.policyOf ?? moneyPolicy)().catch(() => null) : null;
  const loss = policy ? { total: lossBudget(policy, deps.now), person: policy.perPersonMicro } : null;
  if (who.tier === "free" && !loss?.total) return { result: await work(who.tier, undefined), meter: null };
  /** The route walked if the hold fits: a free account on the loss budget gets Plus's. */
  const route: Tier = who.tier === "free" ? "plus" : who.tier;
  /** Only somebody who pays is told that their plan has no room; for Free the free route is the plan. */
  const told = (note: MeterNote) => (who.tier === "free" ? null : note);
  const budget = BUDGETS[kind];
  const hold = holdMicro(deps.chain ?? chainFor(route, env), budget, env);
  if (hold === 0) return { result: await work(who.tier), meter: null };
  // A billed call nobody can count is not made: without a person or a database there is no ledger to hold it on.
  if (!who.actorId || !counted) return { result: await work("free"), meter: { state: "unavailable", resetsAt: null } };

  const meter = deps.meter ?? spendMeter;
  const cap = loss ? loss.person : await (deps.capOf ?? capFor)(who.actorId, who.tier, deps.now).catch(() => null);
  const shared = await poolsForHold(who.actorId, deps);
  const pools = shared && loss ? [...shared, { kind: "loss" as const, cap: loss.total }] : shared;
  const reserved = cap === null || pools === null ? null : await meter.reserve(who.actorId, kind, hold, cap, deps.now, { tier: who.tier, pools }).catch(() => null);
  if (!reserved) return { result: await work("free"), meter: told({ state: "unavailable", resetsAt: null }) };
  if (!reserved.ok) return { result: await work("free"), meter: told({ state: "spent", resetsAt: reserved.resetsAt.toISOString() }) };

  install();
  const open: Scope = { micro: 0, perCall: budget.tokens, env, models: [], price: heidiPrice };
  try {
    return { result: await scope.run(open, () => work(route)), meter: null };
  } finally {
    // Whatever happened to the work, the calls that were made are paid for. A settle that fails leaves the full hold counting.
    await meter.settle(reserved.id, open.micro, deps.now, open.models).catch(() => undefined);
  }
}

/** Step 0 of `metered`: the reader's own key, held against the reader's own limit. */
async function ownKeyMetered<T>(
  config: ByokConfig,
  who: Who,
  kind: SpendKind,
  work: (tier: Tier, byok?: unknown) => Promise<T>,
  deps: MeteredDeps,
): Promise<{ result: T; meter: MeterNote | null }> {
  const env = deps.env ?? process.env;
  const budget = BUDGETS[kind];
  const without = async (note: MeterNote) => {
    // As if no key had been brought: their tier, metered as that tier is.
    const rest = await meteredWork({ actorId: who.actorId, tier: who.tier }, kind, (tier) => work(tier, undefined), deps);
    return { result: rest.result, meter: rest.meter ?? note };
  };
  const capUsd = config.capUsd ?? DEFAULT_OWN_CAP_USD;
  // Without a database the limit cannot hold across requests, so the key is not used: a promise kept by refusing.
  if (!(deps.database ?? dbConfigured())) return without({ state: "own-unavailable", resetsAt: null, capUsd });
  const meter = deps.meter ?? spendMeter;
  const reserved = await meter
    .reserve(ownKeyId(config.key), kind, ownHoldMicro(config, budget, env), ownCapMicro(config), deps.now, { payer: "own-key", tier: "own-key" })
    .catch(() => null);
  if (!reserved) return without({ state: "own-unavailable", resetsAt: null, capUsd });
  if (!reserved.ok) return without({ state: "own-spent", resetsAt: reserved.resetsAt.toISOString(), capUsd });

  install();
  const open: Scope = { micro: 0, perCall: budget.tokens, env, models: [], price: ownPrice };
  try {
    return { result: await scope.run(open, () => work(who.tier, who.byok)), meter: null };
  } finally {
    await meter.settle(reserved.id, open.micro, deps.now, open.models).catch(() => undefined);
  }
}

/**
 * The tier a person is SERVED AS for an allowance that only a paying tier
 * has more of (writing help: 20 / 100 / 300 taps a day): their own while
 * the franc meter has room, `free` once the window is spent. The extra taps
 * count against the same meter, not on top of it.
 */
export async function servedTier(who: Who, deps: { meter?: SpendMeter; now?: Date; database?: boolean; capOf?: CapOf } = {}): Promise<Tier> {
  if (who.tier === "free" || !who.actorId || !(deps.database ?? dbConfigured())) return who.tier;
  const state = await (deps.meter ?? spendMeter).state(who.actorId, deps.now).catch(() => null);
  const cap = await (deps.capOf ?? capFor)(who.actorId, who.tier, deps.now).catch(() => 0);
  return state && state.spent >= cap ? "free" : who.tier;
}

/**
 * `metered` for work whose chain is fixed whatever the person pays for (the
 * writing buttons and the tone gate: Groq's free models only, `exchange/
 * wired.ts`). The work never changes with the tier, so it is NEVER REFUSED
 * here: at a spent meter it simply runs, as it does for somebody on Free.
 * Should a billed link ever be put there, its cost lands in the same ledger
 * under this kind. The use is written per person either way (`usage.ts`),
 * under their tier, which is why the tier is read here at all.
 */
export async function meteredOn<T>(
  actorId: string,
  kind: SpendKind,
  chain: readonly { model: string; provider: object }[],
  work: () => Promise<T>,
  deps: MeteredDeps & { tierOf?: (actorId: string) => Promise<Tier> } = {},
): Promise<T> {
  const env = deps.env ?? process.env;
  const tier = await (deps.tierOf ?? (async (id: string) => (await import("../../pay/tier.ts")).tierOf(id)))(actorId).catch(() => "free" as const);
  if (holdMicro(chain, BUDGETS[kind], env) === 0) return recordingUsage(actorOf({ accountId: actorId, tier }), kind, work, { env, now: deps.now, store: deps.usage });
  return (await metered({ actorId, tier }, kind, () => work(), { ...deps, chain })).result;
}

/** For a test: add a call's cost to the scope it runs in, as the sink does. */
export function recordCallForTest(event: UsageEvent): void {
  const open = scope.getStore();
  if (open && event.outcome === "served") count(open, event);
}
