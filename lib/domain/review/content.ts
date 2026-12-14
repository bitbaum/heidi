import type { Run } from "../../db/run.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";
import { VARIETY } from "../../variety/active.ts";
import { GRID } from "../../dialects/grid-active.ts";
import { cellOf, headline } from "../../dialects/grid.ts";
import { LEXICON } from "../../lexicon/all.ts";
import { MAX_ORIGIN, MAX_SUGGESTION, readVia, VERDICTS, type Verdict } from "./lines.ts";

/**
 * «That is not how we say it», from anybody, about a course word or a
 * dialect form (`content_reviews` in the schema).
 *
 * WHY EVERYBODY. The owner, 2026-12-14: these are spoken dialects with thin
 * written evidence, so mistakes will be in Heidi, and the people who notice
 * are the ones using it. An invited reader and a learner who taps «not
 * right?» are both heard; `via` tells them apart for the owner.
 *
 * What the reader saw is looked up here, never taken from the client: a
 * word must be one of the course's words, an atlas form one of the atlas's
 * cells, and the stored text is the server's own.
 */
export type ContentKind = "word" | "atlas" | "lexicon";

export type ContentReviewInput = {
  kind: ContentKind;
  key: string;
  verdict: Verdict;
  suggestion?: string;
  origin?: string;
  via?: string;
  shown: string;
};

const tidy = (raw: unknown, max: number): string => (typeof raw === "string" ? raw.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** What the reader was shown for this key, or undefined when there is no such word or form. */
export function shownFor(kind: unknown, key: unknown): string | undefined {
  if (typeof key !== "string") return undefined;
  if (kind === "word") return VARIETY.vocabulary?.find((w) => w.target === key)?.target;
  if (kind === "atlas" && GRID) {
    const [map, area] = key.split(":");
    const word = GRID.atlas.words.find((m) => m.id === map);
    if (!word || !area) return undefined;
    const cell = cellOf(word, area, GRID.atlas.source);
    return cell.kind === "forms" ? `${word.title}: ${cell.forms.map((f) => headline(f.form)).join(" / ")}` : undefined;
  }
  if (kind === "lexicon") {
    const concept = LEXICON.find((c) => c.id === key);
    return concept ? `${concept.meaning}: ${concept.forms.map((f) => (f.place ? `${f.text} (${f.place})` : f.text)).join(" / ")}` : undefined;
  }
  return undefined;
}

export function readContentReview(raw: unknown): ContentReviewInput | null {
  if (!raw || typeof raw !== "object") return null;
  const v = raw as Record<string, unknown>;
  if (v.kind !== "word" && v.kind !== "atlas" && v.kind !== "lexicon") return null;
  if (!(VERDICTS as readonly string[]).includes(v.verdict as string)) return null;
  const shown = shownFor(v.kind, v.key);
  if (shown === undefined) return null;
  const verdict = v.verdict as Verdict;
  const typed = verdict === "ok" ? "" : tidy(v.suggestion, MAX_SUGGESTION);
  const origin = tidy(v.origin, MAX_ORIGIN);
  const via = readVia(v.via);
  return { kind: v.kind, key: v.key as string, verdict, ...(typed ? { suggestion: typed } : {}), ...(origin ? { origin } : {}), ...(via ? { via } : {}), shown };
}

export async function saveContentReview(run: Run, reader: string, review: ContentReviewInput, now: Date, course = ACTIVE_COURSE.id): Promise<void> {
  await run(
    `insert into content_reviews (reader, course, kind, key, verdict, suggestion, origin, via, shown, updated_at)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     on conflict (reader, course, kind, key) do update
       set verdict = excluded.verdict, suggestion = excluded.suggestion, origin = excluded.origin, via = excluded.via, shown = excluded.shown, updated_at = excluded.updated_at`,
    [reader, course, review.kind, review.key, review.verdict, review.suggestion ?? null, review.origin ?? null, review.via ?? null, review.shown, now.toISOString()],
  );
}

export type ContentFinding = { kind: ContentKind; key: string; shown: string; verdict: Verdict; suggestion?: string; origin?: string; invited: boolean };

/** For the owner: who has said something, and every report that was not «ok», newest first. */
export async function contentReviewSummary(run: Run, course = ACTIVE_COURSE.id): Promise<{ readers: number; learners: number; findings: ContentFinding[] }> {
  const [counts] = await run(
    `select count(distinct reader)::int as readers, count(distinct reader) filter (where via is null)::int as learners from content_reviews where course = $1`,
    [course],
  );
  const rows = await run(
    `select kind, key, shown, verdict, suggestion, origin, via from content_reviews where course = $1 and verdict <> 'ok' order by updated_at desc limit 300`,
    [course],
  );
  return {
    readers: Number(counts?.readers ?? 0),
    learners: Number(counts?.learners ?? 0),
    findings: rows.map((r) => ({
      kind: String(r.kind) as ContentKind,
      key: String(r.key),
      shown: String(r.shown),
      verdict: String(r.verdict) as Verdict,
      ...(r.suggestion ? { suggestion: String(r.suggestion) } : {}),
      ...(r.origin ? { origin: String(r.origin) } : {}),
      invited: r.via !== null,
    })),
  };
}
