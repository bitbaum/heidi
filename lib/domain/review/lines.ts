import type { Run } from "../../db/run.ts";

/**
 * A native speaker's reading of the situations, line by line (`line_reviews`
 * in the schema for why).
 *
 * The rules, apart from the screen and the route: what a verdict may be,
 * what is kept of what a reader typed, and what the owner reads back.
 */
export const VERDICTS = ["ok", "wrong", "unsure"] as const;
export type Verdict = (typeof VERDICTS)[number];

/** Long enough for the line said another way and a few words why; not an essay. */
export const MAX_SUGGESTION = 300;

/** "Zürcher Oberland", "Winterthur, nurse": a few words, never a biography. */
export const MAX_ORIGIN = 80;

/** What a browser calls itself: a random UUID it made up, and nothing else passes. */
const READER = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function readReader(raw: unknown): string | null {
  return typeof raw === "string" && READER.test(raw) ? raw : null;
}

export type ReviewInput = { scene: string; line: number; verdict: Verdict; suggestion?: string; origin?: string };

const tidy = (raw: unknown, max: number): string => (typeof raw === "string" ? raw.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** What a client sent, as a review of a line that exists — or null. */
export function readReview(raw: unknown, lineOf: (scene: string, line: number) => string | undefined): (ReviewInput & { shown: string }) | null {
  if (!raw || typeof raw !== "object") return null;
  const v = raw as Record<string, unknown>;
  if (typeof v.scene !== "string" || typeof v.line !== "number" || !Number.isInteger(v.line)) return null;
  if (!(VERDICTS as readonly string[]).includes(v.verdict as string)) return null;
  const shown = lineOf(v.scene, v.line);
  if (shown === undefined) return null;
  const verdict = v.verdict as Verdict;
  // "That is how we say it" needs no other wording; anything typed with it is dropped.
  const typed = verdict === "ok" ? "" : tidy(v.suggestion, MAX_SUGGESTION);
  const origin = tidy(v.origin, MAX_ORIGIN);
  return { scene: v.scene, line: v.line, verdict, ...(typed ? { suggestion: typed } : {}), ...(origin ? { origin } : {}), shown };
}

export async function saveReview(run: Run, reader: string, review: ReviewInput & { shown: string }, now: Date): Promise<void> {
  await run(
    `insert into line_reviews (reader, scene, line, verdict, suggestion, origin, shown, updated_at)
     values ($1, $2, $3, $4, $5, $6, $7, $8)
     on conflict (reader, scene, line) do update
       set verdict = excluded.verdict, suggestion = excluded.suggestion, origin = excluded.origin, shown = excluded.shown, updated_at = excluded.updated_at`,
    [reader, review.scene, review.line, review.verdict, review.suggestion ?? null, review.origin ?? null, review.shown, now.toISOString()],
  );
}

export type ReviewedLine = {
  scene: string;
  line: number;
  /** The line as the readers saw it; more than one when it changed between readings. */
  shown: string[];
  ok: number;
  wrong: number;
  unsure: number;
  suggestions: string[];
  /** Where the readers of this line said their dialect is from. */
  origins: string[];
};

/**
 * Everything every reader said, per line, for the owner: counts, the
 * wordings they offered and where they said they are from. Disputed lines
 * first, because those are the ones to correct.
 */
export async function allReviews(run: Run): Promise<{ readers: number; lines: ReviewedLine[] }> {
  const rows = await run(`select scene, line, verdict, suggestion, origin, shown from line_reviews order by scene, line, updated_at`, []);
  const [count] = await run(`select count(distinct reader)::int as readers from line_reviews`, []);
  const by = new Map<string, ReviewedLine>();
  for (const r of rows) {
    const key = `${String(r.scene)}:${Number(r.line)}`;
    const entry = by.get(key) ?? { scene: String(r.scene), line: Number(r.line), shown: [], ok: 0, wrong: 0, unsure: 0, suggestions: [], origins: [] };
    entry[String(r.verdict) as Verdict] += 1;
    if (!entry.shown.includes(String(r.shown))) entry.shown.push(String(r.shown));
    if (r.suggestion !== null && !entry.suggestions.includes(String(r.suggestion))) entry.suggestions.push(String(r.suggestion));
    if (r.origin !== null && !entry.origins.includes(String(r.origin))) entry.origins.push(String(r.origin));
    by.set(key, entry);
  }
  const lines = [...by.values()].sort((a, b) => b.wrong - a.wrong || b.unsure - a.unsure);
  return { readers: Number(count?.readers ?? 0), lines };
}
