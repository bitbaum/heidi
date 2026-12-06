import { complete } from "@bitbaum/ai-kit";
import { dbConfigured } from "../../../../lib/db/index.ts";
import { publicFetch } from "../../../../lib/channels/public-fetch.ts";
import { llmHealth, modelChain } from "../../../../lib/domain/model/chain.ts";
import { redact } from "../../../../lib/domain/model/byok.ts";
import { FIELDS } from "../../../../lib/domain/interests/fields.ts";
import { ingest, type ArticleStore } from "../../../../lib/domain/reading/ingest.ts";
import { readerOf } from "../../../../lib/domain/reading/reader.ts";
import { PUBLISHED } from "../../../../lib/domain/reading/shelf.ts";
import { readableSources } from "../../../../lib/domain/reading/sources.ts";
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
 * and stores what the licence filter lets through: no model. Retelling spends
 * the free model chain (`modelChain`, no paid key), so it runs only up to
 * `READING_RETELL_PER_DAY` retellings a day, counted in the database. The
 * default is 0: the fleet's rule is that no background job spends the shared
 * free AI pool unless the owner turns it on, so until that variable is set
 * this route reads and stores and calls no model. Each retelling is cached per
 * article and level and never made twice.
 *
 * Meanings are written for English and Russian readers (German readers read
 * the bridge line): two extra languages keep the prompt small.
 */
const READERS: readonly Reader[] = ["en", "ru"].map((tag) => readerOf(tag)!).filter(Boolean);
const TIMEOUT_MS = 30_000;

export function perDay(env: Record<string, string | undefined> = process.env): number {
  const n = Number.parseInt(env.READING_RETELL_PER_DAY ?? "", 10);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 12) : 0;
}

type Deps = {
  store: () => Promise<ArticleStore & { retoldSince: (since: Date) => Promise<number> }>;
  fetchText: (url: string) => Promise<string | null>;
  model: () => Ask | null;
  budget: () => number;
};

const realDeps: Deps = {
  store: async () => {
    const mod = await import("../../../../lib/domain/reading/article-store.ts");
    return { ...mod.articleStore, retoldSince: mod.retoldSince };
  },
  fetchText: async (url) => {
    const response = await publicFetch(url, { headers: { accept: "application/rss+xml, text/xml", "user-agent": "heidi-reading/1.0" }, signal: AbortSignal.timeout(10_000) });
    return response.ok ? await response.text() : null;
  },
  model: () => {
    const { chain, env } = modelChain(undefined, process.env, "free");
    if (chain.length === 0) return null;
    return async (messages) => (await complete({ chain, env, health: llmHealth, temperature: 0.4, maxTokens: 1400, timeoutMs: TIMEOUT_MS, messages })).text;
  },
  budget: () => perDay(),
};

export async function handle(request: Request, deps: Deps, now = new Date()): Promise<Response> {
  if (!authorised(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!dbConfigured()) return Response.json({ error: "No database" }, { status: 503 });
  try {
    const store = await deps.store();
    const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const retell = Math.max(0, deps.budget() - (await store.retoldSince(day)));
    const report = await ingest({
      sources: readableSources(),
      fetchText: deps.fetchText,
      store,
      model: retell > 0 ? deps.model() : null,
      retell,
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
