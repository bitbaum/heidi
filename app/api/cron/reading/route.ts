import type { QuotaReading } from "@bitbaum/ai-kit";
import { dbConfigured } from "../../../../lib/db/index.ts";
import { publicFetch } from "../../../../lib/channels/public-fetch.ts";
import { askModel } from "../../../../lib/domain/model/ask.ts";
import { llmHealth, modelChain } from "../../../../lib/domain/model/chain.ts";
import { recordingUsage, type Actor } from "../../../../lib/domain/spend/usage.ts";
import { redact } from "../../../../lib/domain/model/byok.ts";
import { FIELDS } from "../../../../lib/domain/interests/fields.ts";
import { ingest, type ArticleStore } from "../../../../lib/domain/reading/ingest.ts";
import { NEWS, fetchFeed, perDay as dayBatch, poolLow } from "../../../../lib/server/news/index.ts";
import { readerOf } from "../../../../lib/domain/reading/reader.ts";
import { PUBLISHED } from "../../../../lib/domain/reading/shelf.ts";
import type { Ask, Reader } from "../../../../lib/domain/reading/written.ts";
import { VARIETY } from "../../../../lib/variety/active.ts";
import { authorised } from "../../../../lib/domain/cron/authorised.ts";

export const dynamic = "force-dynamic";

/**
 * POST — the sourced-article ingest (`lib/domain/reading/ingest.ts`).
 *
 * Called by the box's app-cron timer with the app's `CRON_SECRET` as a bearer
 * token, like `/api/cron/channels`; without the secret it refuses everything.
 * Suggested schedule: once a day (the feeds it reads change once a day).
 *
 * READING IS FREE, RETELLING IS BUDGETED. Every run reads the allowed feeds
 * and stores what the source filter lets through: no model. Retelling spends
 * the free model chain (`modelChain`, no paid key) as ONE BATCH a day for
 * everybody: up to `READING_RETELL_PER_DAY` retellings (default 6, the
 * owner's decision of 2026-12-06; at most 12), counted in the database,
 * cached per article and level and shared by every reader. Nothing is
 * generated per reader or per request.
 *
 * THE FREE POOL GOES TO PEOPLE FIRST (fleet rule; `BACKGROUND_POLICY` in
 * `@bitbaum/ai-kit`: a background job never takes the last half of the day).
 * The vendors' own counters, read from the answers of this batch (`onQuota`),
 * decide: once one shows a day's allowance at half or less, or any counter
 * empty, the batch stops (`poolLow`). The first refused or failed call stops
 * it too (`ingest`). Groq meters requests per day and per model; its header is
 * what this reads.
 *
 * Meanings are written for English and Russian readers (German readers read
 * the bridge line): two extra languages keep the prompt small.
 */
const READERS: readonly Reader[] = ["en", "ru"].map((tag) => readerOf(tag)!).filter(Boolean);
const TIMEOUT_MS = 30_000;

export const RETELL_DEFAULT = 6;
export const RETELL_CAP = 12;

/** The day's batch: `READING_RETELL_PER_DAY` (0 turns it off), else 6; never above 12. */
export function perDay(env: Record<string, string | undefined> = process.env): number {
  return dayBatch(env.READING_RETELL_PER_DAY, { fallback: RETELL_DEFAULT, cap: RETELL_CAP });
}

type Deps = {
  store: () => Promise<ArticleStore>;
  fetchText: (url: string) => Promise<string | null>;
  /** The model, telling what the vendors' counters said after each call. */
  model: (onQuota: (readings: QuotaReading[]) => void) => Ask | null;
  budget: () => number;
};

const BATCH: Actor = { kind: "system", id: "reading-batch", tier: "system" };

const realDeps: Deps = {
  store: async () => {
    const mod = await import("../../../../lib/domain/reading/article-store.ts");
    return { ...mod.articleStore, retoldSince: mod.retoldSince };
  },
  fetchText: (url) => fetchFeed(url, (u, init) => publicFetch(u, { ...init, headers: { ...(init.headers as Record<string, string>), "user-agent": "heidi-reading/1.0" } })),
  model: (onQuota) => {
    const { chain, env } = modelChain(undefined, process.env, "free");
    if (chain.length === 0) return null;
    // Written as the system's use (`spend/usage.ts`), so the admin side sees what the batch costs beside the teasers.
    // Nobody waits for a retelling: the batch says so, and steps back while the free models are short
    // (`model/ask.ts`). A call that stepped back throws, and the run stops there like on a refusal (`news/runner.ts`).
    return async (messages) =>
      (await recordingUsage(BATCH, "retell", () => askModel({ feature: "retell", priority: "background", chain, env, health: llmHealth, temperature: 0.5, maxTokens: 1600, timeoutMs: TIMEOUT_MS, messages, onQuota }))).text;
  },
  budget: () => perDay(),
};

export async function handle(request: Request, deps: Deps, now = new Date()): Promise<Response> {
  if (!authorised(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!dbConfigured()) return Response.json({ error: "No database" }, { status: 503 });
  try {
    const store = await deps.store();
    // The day's batch; the plumbing takes off what was told since midnight UTC.
    const retell = deps.budget();
    const seen: QuotaReading[] = [];
    const report = await ingest({
      sources: NEWS.readable(),
      fetchText: deps.fetchText,
      store,
      model: retell > 0 ? deps.model((readings) => seen.push(...readings)) : null,
      retell,
      poolLow: () => poolLow(seen),
      pack: VARIETY,
      published: PUBLISHED,
      fields: FIELDS,
      readers: READERS,
      now,
    });
    return Response.json({ ok: true, ...report });
  } catch (error) {
    console.error("[cron/reading]", redact(error instanceof Error ? error.message : String(error)));
    return Response.json({ ok: false }, { status: 500 });
  }
}

export async function POST(request: Request) {
  return handle(request, realDeps);
}
