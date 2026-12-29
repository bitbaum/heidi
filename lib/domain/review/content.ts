import type { Run } from "../../db/run.ts";
import { ACTIVE_COURSE, type CourseId } from "../../course/registry.ts";
import type { CourseData } from "../../course/data.ts";
import { gridOf } from "../../dialects/grid-active.ts";
import { cellOf, headline } from "../../dialects/grid.ts";
import { LEXICON } from "../../lexicon/all.ts";
import { MAX_ORIGIN, MAX_REASON, MAX_SUGGESTION, readVia, VERDICTS, type Verdict } from "./lines.ts";
import { playItem } from "../play/subject.ts";
import { answerOf, optionLabels, promptLine, type PlayItem } from "../play/questions.ts";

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
 *
 * `question`: «I don't agree» under a challenge question the player got
 * wrong (owner, 2026-12-16: German has no strict rules, and a player who
 * would have said it their way must be able to say so). The key is the
 * practice item's id; what is stored as shown is the question and the
 * answer Heidi counts as right, both from the course's own items. What the
 * player chose (one of that question's own answers, or nothing) and why
 * goes into the suggestion.
 */
export type ContentKind = "word" | "atlas" | "lexicon" | "question";

const KINDS: readonly string[] = ["word", "atlas", "lexicon", "question"] satisfies ContentKind[];

/** «Yes» and «no» of a yes-or-no question, as the owner's portal reads them. */
const YES_NO = { yes: "yes", no: "no" };

const ARROW = " → ";

/** A question in one line with the answer Heidi counts as right. */
export function questionShown(item: PlayItem): string {
  const relation = item.kind === "meaning" && item.relation ? `${item.relation}: ` : "";
  return `${relation}${promptLine(item)}${ARROW}${optionLabels(item, YES_NO)[answerOf(item)] ?? ""}`;
}

/** `questionShown`, read back into its two halves for the owner's portal. */
export function readQuestionShown(shown: string): { question: string; right: string } {
  const at = shown.lastIndexOf(ARROW);
  return at < 0 ? { question: shown, right: "" } : { question: shown.slice(0, at), right: shown.slice(at + ARROW.length) };
}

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

/**
 * What a review is about is looked up in the course it was given in (A06):
 * a word in that course's vocabulary, a question in that course's bank, a
 * dialect form in that course's atlas, if it has one.
 */
export type ReviewedCourse = Pick<CourseData, "pack" | "bank">;

/** What the reader was shown for this key in this course, or undefined when there is no such word or form. */
export function shownFor(kind: unknown, key: unknown, data: ReviewedCourse): string | undefined {
  if (typeof key !== "string") return undefined;
  if (kind === "word") return data.pack.vocabulary?.find((w) => w.target === key)?.target;
  const grid = kind === "atlas" ? gridOf(data.pack) : undefined;
  if (grid) {
    const [map, area] = key.split(":");
    const word = grid.atlas.words.find((m) => m.id === map);
    if (!word || !area) return undefined;
    const cell = cellOf(word, area, grid.atlas.source);
    return cell.kind === "forms" ? `${word.title}: ${cell.forms.map((f) => headline(f.form)).join(" / ")}` : undefined;
  }
  if (kind === "question") {
    const item = playItem(key, data);
    if (item) return questionShown(item);
    const translation = data.bank.items.find((entry) => entry.id === key && entry.kind === "translate");
    if (translation?.kind === "translate") return `${translation.prompt}${ARROW}${translation.answer}`;
    return undefined;
  }
  if (kind === "lexicon") {
    const concept = LEXICON.find((c) => c.id === key);
    return concept ? `${concept.meaning}: ${concept.forms.map((f) => (f.place ? `${f.text} (${f.place})` : f.text)).join(" / ")}` : undefined;
  }
  return undefined;
}

export function readContentReview(raw: unknown, data: ReviewedCourse): ContentReviewInput | null {
  if (!raw || typeof raw !== "object") return null;
  const v = raw as Record<string, unknown>;
  if (!KINDS.includes(v.kind as string)) return null;
  const kind = v.kind as ContentKind;
  if (!(VERDICTS as readonly string[]).includes(v.verdict as string)) return null;
  const shown = shownFor(kind, v.key, data);
  if (shown === undefined) return null;
  const verdict = v.verdict as Verdict;
  const typed = verdict === "ok" ? "" : kind === "question" ? disagreement(v.key as string, v.chose, v.written, v.suggestion, data) : tidy(v.suggestion, MAX_SUGGESTION);
  const origin = tidy(v.origin, MAX_ORIGIN);
  const via = readVia(v.via);
  return { kind, key: v.key as string, verdict, ...(typed ? { suggestion: typed } : {}), ...(origin ? { origin } : {}), ...(via ? { via } : {}), shown };
}

/**
 * What a player who disagrees with a question said: the answer they chose,
 * only when it is one of that question's own answers (a client cannot put
 * words in their mouth), and their reason, if they gave one.
 */
function disagreement(key: string, chose: unknown, written: unknown, reason: unknown, data: ReviewedCourse): string {
  const item = playItem(key, data);
  // A challenge may lay a question out with another set of wrong answers
  // (`withWrongs`, `practice/present.ts`): those are its answers too.
  const alternatives = item && "alternatives" in item ? ((item as { alternatives?: readonly (readonly string[])[] }).alternatives ?? []) : [];
  const labels = item ? [...optionLabels(item, YES_NO), ...alternatives.flat()] : [];
  const picked = typeof chose === "string" && labels.includes(chose) ? chose : "";
  const typed = tidy(written, MAX_SUGGESTION - MAX_REASON - 10);
  const why = tidy(reason, MAX_REASON);
  const answer = typed ? `wrote: ${typed}` : picked ? `chose: ${picked}` : "";
  return [answer, why].filter(Boolean).join(" · ").slice(0, MAX_SUGGESTION);
}

export async function saveContentReview(run: Run, reader: string, review: ContentReviewInput, now: Date, course: CourseId): Promise<void> {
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
