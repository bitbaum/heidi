import { AsyncLocalStorage } from "node:async_hooks";
import type { UsageEvent } from "@bitbaum/ai-kit";
import type { AiFeature, CeilingBasis } from "../../config/ai-allowances.ts";
import type { Run } from "../../db/run.ts";
import { FRESH_WALK, recordModelDays, walkStep, type ModelTally, type WalkState } from "../metrics/model-days.ts";
import { costMicro, microOf, rateOf } from "./price.ts";
import { listenToUsage } from "./sink.ts";

/**
 * WHAT EVERY VISITOR'S AI USE COST, per feature and day (`ai_usage`).
 *
 * The franc meter (`gate.ts`, `spend_ledger`) holds and refuses for paying
 * people; it never saw a guest or a free account, because their calls bill
 * Heidi nothing. But a sign-up costs what its teasers cost, and the owner
 * computes customer acquisition cost from it, so every use is written here,
 * whoever made it: an account, a guest (the `heidi_guest` cookie's id), or
 * the system (work nobody asked for in person).
 *
 * TWO PRICES per call, in millionths of a franc:
 *
 *   billed  what Heidi is really billed (`price.ts` `costMicro`): a free
 *           link is 0, a paid link its price, a reader's own key 0.
 *   list    what the same tokens cost at the vendor's list price
 *           (`price.ts` `rateOf`: the owner's table, then the kit's list,
 *           then the dearest row, so an unpriced model is never counted as
 *           free). The exposure if the free tiers started billing. Set
 *           `HEIDI_METER_USD_PER_M` for the free models to make it exact.
 *
 * Writing never fails the request: a lost row is an analytics gap, a failed
 * answer is a learner let down.
 */
type Env = Record<string, string | undefined>;

/** `system`: work nobody asked for in person (the reading batch); never a teaser, never a person's. */
export type UsageTier = "guest" | "free" | "plus" | "max" | "own-key" | "system";
export type Actor = { kind: "account" | "guest" | "system"; id: string; tier: UsageTier };
export type UsageCost = { uses: number; calls: number; input: number; output: number; units: number; billed: number; list: number };

/** The tiers whose use is a teaser: what the free ceiling counts and the CAC sums. */
export const TEASER_TIERS: readonly UsageTier[] = ["guest", "free"];

export const ZERO: UsageCost = { uses: 0, calls: 0, input: 0, output: 0, units: 0, billed: 0, list: 0 };

/** The UTC day of a moment, `yyyy-mm-dd`: one boundary for every server. */
export function dayOf(now: Date): string {
  return now.toISOString().slice(0, 10);
}

/**
 * Who is using this, as one row names them. `ownKey` wins (their vendor
 * bills them), then an account, then a guest id; nobody known is null and
 * nothing is written.
 */
export function actorOf(who: { accountId?: string | null; guestId?: string | null; tier: "free" | "plus" | "max"; ownKey?: boolean }): Actor | null {
  const tier: UsageTier = who.ownKey ? "own-key" : who.accountId ? who.tier : "guest";
  if (who.accountId) return { kind: "account", id: who.accountId, tier };
  if (who.guestId) return { kind: "guest", id: who.guestId, tier };
  return null;
}

/** One served call's two prices. Tokens the vendor did not report count as 0 here; the meter's own hold is the bound. */
export function priceCall(event: Pick<UsageEvent, "provider" | "model" | "paid" | "byok" | "inputTokens" | "outputTokens">, env: Env = process.env): { billed: number; list: number } {
  const tokens = { input: event.inputTokens ?? 0, output: event.outputTokens ?? 0 };
  const billed = costMicro({ ...event, byok: event.byok ?? false }, { input: 0, output: 0 }, env);
  // A reader's own key is their bill at every price: not an exposure of Heidi's.
  const list = event.byok ? 0 : microOf(rateOf(event.provider, event.model, env), tokens, env);
  return { billed, list };
}

export type UsageStore = {
  add(day: string, actor: Actor, feature: AiFeature, cost: UsageCost): Promise<void>;
  /** This actor's uses of a feature, every tier together: ever, or from the day `since` on. */
  usesOf(actor: Pick<Actor, "kind" | "id">, feature: AiFeature, since?: string): Promise<number>;
  /** What the teasers (guest and free) cost on this day, on this basis. */
  teaserSpent(day: string, basis: CeilingBasis): Promise<number>;
};

const ADD = `
  insert into ai_usage (day, actor_kind, actor_id, feature, tier, uses, calls, input_tokens, output_tokens, units, billed_micro, list_micro)
  values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
  on conflict (day, actor_kind, actor_id, feature, tier) do update set
    uses = ai_usage.uses + excluded.uses, calls = ai_usage.calls + excluded.calls,
    input_tokens = ai_usage.input_tokens + excluded.input_tokens, output_tokens = ai_usage.output_tokens + excluded.output_tokens,
    units = ai_usage.units + excluded.units, billed_micro = ai_usage.billed_micro + excluded.billed_micro,
    list_micro = ai_usage.list_micro + excluded.list_micro, last_at = now()`;

export function postgresUsageStore(run: Run): UsageStore {
  return {
    async add(day, actor, feature, c) {
      await run(ADD, [day, actor.kind, actor.id, feature, actor.tier, c.uses, c.calls, c.input, c.output, c.units, c.billed, c.list]);
    },
    async usesOf(actor, feature, since = "2000-01-01") {
      const [row] = await run(`select coalesce(sum(uses), 0) as uses from ai_usage where actor_kind = $1 and actor_id = $2 and feature = $3 and day >= $4::date`, [actor.kind, actor.id, feature, since]);
      return Number(row?.uses ?? 0);
    },
    async teaserSpent(day, basis) {
      // The column is chosen from two literals, never from the caller's text.
      const column = basis === "billed" ? "billed_micro" : "list_micro";
      const [row] = await run(`select coalesce(sum(${column}), 0) as spent from ai_usage where day = $1 and tier = any($2)`, [day, [...TEASER_TIERS]]);
      return Number(row?.spent ?? 0);
    },
  };
}

/** For a test, and for a deployment without a database (kept until the process restarts). */
export function memoryUsageStore(): UsageStore & { rows: Map<string, { day: string; actor: Actor; feature: AiFeature } & UsageCost> } {
  const rows = new Map<string, { day: string; actor: Actor; feature: AiFeature } & UsageCost>();
  return {
    rows,
    async add(day, actor, feature, c) {
      const key = [day, actor.kind, actor.id, feature, actor.tier].join("|");
      const row = rows.get(key) ?? { day, actor, feature, ...ZERO };
      rows.set(key, { ...row, uses: row.uses + c.uses, calls: row.calls + c.calls, input: row.input + c.input, output: row.output + c.output, units: row.units + c.units, billed: row.billed + c.billed, list: row.list + c.list });
    },
    async usesOf(actor, feature, since = "") {
      let uses = 0;
      for (const row of rows.values()) if (row.day >= since && row.actor.kind === actor.kind && row.actor.id === actor.id && row.feature === feature) uses += row.uses;
      return uses;
    },
    async teaserSpent(day, basis) {
      let spent = 0;
      for (const row of rows.values()) if (row.day === day && TEASER_TIERS.includes(row.actor.tier)) spent += basis === "billed" ? row.billed : row.list;
      return spent;
    },
  };
}

const memory = memoryUsageStore();

/** The app's store: Postgres when there is one. Imported lazily, so a test never opens the pool. */
export async function appUsageStore(): Promise<UsageStore> {
  const { dbConfigured } = await import("../../db/index.ts");
  if (!dbConfigured()) return memory;
  const { run } = await import("../../db/run.ts");
  return postgresUsageStore(run);
}

/** `modelRun`: where the models that served are written (`metrics/model-days.ts`); the app's database by default. */
export type UsageDeps = { store?: UsageStore; now?: Date; env?: Env; modelRun?: Run };

/** Add one cost to the store, never throwing. */
export async function recordUsage(actor: Actor | null, feature: AiFeature, cost: Partial<UsageCost>, deps: UsageDeps = {}): Promise<void> {
  if (!actor) return;
  try {
    const store = deps.store ?? (await appUsageStore());
    await store.add(dayOf(deps.now ?? new Date()), actor, feature, { ...ZERO, ...cost });
  } catch (error) {
    console.error("[heidi/usage] a use could not be written", { feature, error: (error as Error).name });
  }
}

type Open = { cost: UsageCost; env: Env };
const scope = new AsyncLocalStorage<Open>();

/**
 * WHICH MODELS SERVED THIS USE (`metrics/model-days.ts`). A scope of its own,
 * opened by EVERY recorded use, the innermost one counting: a use with
 * nobody to bill (no actor, or nested in another) still has models, and
 * the innermost feature is the most precise. A use without its own actor
 * takes the tier of the one around it.
 */
type Models = { feature: string; tier: string; tally: ModelTally; walk: WalkState };
const models = new AsyncLocalStorage<Models>();

/**
 * Calls made outside any recorded use (an owner's tool, a check run by
 * hand): counted under ai-kit's own feature tag, tier unknown, one write per
 * served call. Their walks share one state, so two of them at once can
 * blur which one fell back; they are few, and every learner-facing feature
 * is inside a use.
 */
let looseWalk: WalkState = FRESH_WALK;

function countInto(open: Open, event: Pick<UsageEvent, "provider" | "model" | "paid" | "byok" | "inputTokens" | "outputTokens">) {
  const { billed, list } = priceCall(event, open.env);
  const c = open.cost;
  open.cost = { ...c, calls: c.calls + 1, input: c.input + (event.inputTokens ?? 0), output: c.output + (event.outputTokens ?? 0), billed: c.billed + billed, list: c.list + list };
}

/** What the one listener does with each link ai-kit reports. */
function hear(event: Pick<UsageEvent, "outcome" | "feature" | "provider" | "model" | "paid" | "byok" | "inputTokens" | "outputTokens">): void {
  const open = scope.getStore();
  if (open && event.outcome === "served") countInto(open, event);
  const counting = models.getStore();
  if (counting) {
    counting.walk = walkStep(counting.walk, counting.tally, event);
    return;
  }
  const tally: ModelTally = new Map();
  looseWalk = walkStep(looseWalk, tally, event);
  void recordModelDays(dayOf(new Date()), event.feature ?? "other", "unknown", tally);
}

/**
 * Run one use of a feature and write what its model calls cost. Nested
 * inside another recording scope (a route that records and then calls the
 * franc meter, which records too), only the outer one writes, so a use is
 * never counted twice.
 *
 * The calls are always written: they were made, and cost what they cost.
 * The USE is counted only when the work brought something (`used`, by
 * default anything that did not throw), so a guest whose one text failed
 * still has it.
 *
 * Which models served is written for every use, actor or not (`Models`).
 */
export async function recordingUsage<T>(
  actor: Actor | null,
  feature: AiFeature,
  work: () => Promise<T>,
  deps: UsageDeps & { used?: (result: T) => boolean } = {},
): Promise<T> {
  listenToUsage("heidi.usage.sink", hear);
  const counting: Models = { feature, tier: actor?.tier ?? models.getStore()?.tier ?? "unknown", tally: new Map(), walk: FRESH_WALK };
  const counted = () => models.run(counting, work);
  try {
    if (!actor || scope.getStore()) return await counted();
    const open: Open = { cost: { ...ZERO }, env: deps.env ?? process.env };
    let uses = 0;
    try {
      const result = await scope.run(open, counted);
      uses = (deps.used ?? (() => true))(result) ? 1 : 0;
      return result;
    } finally {
      await recordUsage(actor, feature, { ...open.cost, uses }, deps);
    }
  } finally {
    await recordModelDays(dayOf(deps.now ?? new Date()), feature, counting.tier, counting.tally, { run: deps.modelRun });
  }
}

/** For a test: report one link as ai-kit's sink does (cost and model both). */
export function reportLinkForTest(event: Pick<UsageEvent, "outcome" | "feature" | "provider" | "model" | "paid" | "byok" | "inputTokens" | "outputTokens">): void {
  hear(event);
}

/** For a test: count a call into the open scope, as the sink does. */
export function recordUsageCallForTest(event: Pick<UsageEvent, "provider" | "model" | "paid" | "byok" | "inputTokens" | "outputTokens">): void {
  const open = scope.getStore();
  if (open) countInto(open, event);
}
