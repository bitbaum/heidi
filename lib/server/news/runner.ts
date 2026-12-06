import { parseFeed, type Candidate } from "./feed.ts";
import { copiesSource, varied } from "./rules.ts";
import type { NewsSource, Registry } from "./sources.ts";

/**
 * The daily run: read every feed the registry lets through, store each new
 * story once (content hash), then tell up to the day's batch, varied across
 * sources, breadth first across levels, while the free pool allows.
 *
 * The app owns storage and the telling; this owns the order, the budget, the
 * pool guard and the own-words copy check.
 */

/** Where stories and their tellings are kept. `L` is the app's level type. */
export type NewsStore<A extends Candidate, L> = {
  hasHash(hash: string): Promise<boolean>;
  saveArticle(candidate: Candidate): Promise<void>;
  /** Stories that lack a telling at some level, newest first, with the levels they lack, easiest first. */
  unretold(limit: number): Promise<{ article: A; missing: L[] }[]>;
  /** Tellings made since this moment: what the day's batch is counted against. Absent: none. */
  retoldSince?(since: Date): Promise<number>;
};

/**
 * Tells one story at one level. Returns the lines it wrote (the copy check
 * reads them) and how to keep it; null when the app's own gate refused it.
 * Throws when the model call failed or was refused: the run then stops.
 */
export type Teller<A extends Candidate, L> = {
  tell(article: A, level: L): Promise<{ lines: readonly string[]; save: () => Promise<void> } | null>;
};

export type RunReport = {
  read: number;
  stored: number;
  refused: number;
  retold: number;
  gated: number;
  failed: string[];
  skipped?: "pool-low";
};

/** How many unretold stories a run looks at to pick its varied batch from. */
export const LOOK_AT = 40;

export async function runNews<A extends Candidate, L>(opts: {
  registry: Registry;
  /** Defaults to every readable source of the registry. */
  sources?: readonly NewsSource[];
  fetchText: (url: string) => Promise<string | null>;
  store: NewsStore<A, L>;
  /** Null: read and store only, no model. */
  teller: Teller<A, L> | null;
  /** The day's batch (`perDay`); what was told since UTC midnight is taken off. */
  perDay: number;
  /** Checked before every telling; true stops the batch. */
  poolLow?: () => boolean;
  /** Levels per story, at most. */
  levelsPerStory?: number;
  now: Date;
}): Promise<RunReport> {
  const report: RunReport = { read: 0, stored: 0, refused: 0, retold: 0, gated: 0, failed: [] };
  for (const source of opts.sources ?? opts.registry.readable()) {
    if (!source.feed) continue;
    if (!opts.registry.retellDecision(source.id, source.licence).retell) {
      report.refused += 1;
      continue;
    }
    let xml: string | null = null;
    try {
      xml = await opts.fetchText(source.feed);
    } catch {
      xml = null;
    }
    if (!xml) {
      report.failed.push(source.id);
      continue;
    }
    for (const candidate of parseFeed(xml, source, opts.registry, opts.now)) {
      report.read += 1;
      if (await opts.store.hasHash(candidate.contentHash)) continue;
      await opts.store.saveArticle(candidate);
      report.stored += 1;
    }
  }

  if (!opts.teller || opts.perDay <= 0) return report;
  const day = new Date(Date.UTC(opts.now.getUTCFullYear(), opts.now.getUTCMonth(), opts.now.getUTCDate()));
  let left = opts.perDay - ((await opts.store.retoldSince?.(day)) ?? 0);
  const batch = varied(await opts.store.unretold(LOOK_AT));
  const passes = Array.from({ length: opts.levelsPerStory ?? 2 }, (_, i) => i);
  const jobs = passes.flatMap((pass) => batch.flatMap(({ article, missing }) => (missing[pass] !== undefined ? [{ article, level: missing[pass]! }] : [])));
  for (const { article, level } of jobs) {
    if (left <= 0) break;
    if (opts.poolLow?.()) {
      report.skipped = "pool-low";
      break;
    }
    left -= 1;
    let told: Awaited<ReturnType<Teller<A, L>["tell"]>>;
    try {
      told = await opts.teller.tell(article, level);
    } catch {
      // A refused or failed call (a quota, a timeout): the pool is not pressed further today.
      report.failed.push("model");
      break;
    }
    if (!told || (article.licence === "retell-own-words" && copiesSource(told.lines, `${article.title} ${article.excerpt}`))) {
      report.gated += 1;
      continue;
    }
    await told.save();
    report.retold += 1;
  }
  return report;
}
