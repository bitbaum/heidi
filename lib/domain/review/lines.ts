import type { Run } from "../../db/run.ts";
import type { CourseId } from "../../course/registry.ts";

/**
 * A native speaker's reading of the situations, line by line (`line_reviews`
 * in the schema for why).
 *
 * The rules, apart from the screen and the route: what a verdict may be,
 * what is kept of what a reader typed, and what the owner reads back.
 */
/**
 * `other` is not `wrong`, and the difference is the point. A dialect has no
 * one right sentence: the Oberland says it one way, the city another, a
 * grandmother a third. A reader who would put it differently but hears
 * nothing false in the line says `other`; `wrong` is kept for a line nobody
 * would say. Two readers who answer `ok` and `other` AGREE that the line
 * stands, and the second has given a variant worth knowing.
 */
export const VERDICTS = ["ok", "other", "wrong", "unsure"] as const;
export type Verdict = (typeof VERDICTS)[number];

/** Long enough for the line said another way and a few words why; not an essay. */
export const MAX_SUGGESTION = 300;

/** Why a player disagrees with a challenge question: the rest of `MAX_SUGGESTION` after the answer they chose. */
export const MAX_REASON = 240;

/** "Zürcher Oberland", "Winterthur, nurse": a few words, never a biography. */
export const MAX_ORIGIN = 80;

/** What a browser calls itself: a random UUID it made up, and nothing else passes. */
const READER = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function readReader(raw: unknown): string | null {
  return typeof raw === "string" && READER.test(raw) ? raw : null;
}

/** An invitation's code: what the sender put after `?via=`. Lower case, short, no spaces. */
const VIA = /^[a-z0-9][a-z0-9-]{0,39}$/;

export function readVia(raw: unknown): string | null {
  return typeof raw === "string" && VIA.test(raw) ? raw : null;
}

export type ReviewInput = { scene: string; line: number; verdict: Verdict; suggestion?: string; origin?: string; via?: string };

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
  const via = readVia(v.via);
  return { scene: v.scene, line: v.line, verdict, ...(typed ? { suggestion: typed } : {}), ...(origin ? { origin } : {}), ...(via ? { via } : {}), shown };
}

/**
 * A scene id names a moment, not a language (`lib/course/readiness.ts`):
 * `handover` line 0 in one course is another sentence in the next. So a
 * verdict is kept under the course whose line was shown, and read back only
 * for that course.
 */
export async function saveReview(run: Run, course: CourseId, reader: string, review: ReviewInput & { shown: string }, now: Date): Promise<void> {
  await run(
    `insert into line_reviews (reader, course, scene, line, verdict, suggestion, origin, via, shown, updated_at)
     values ($1, $10, $2, $3, $4, $5, $6, $7, $8, $9)
     on conflict (reader, course, scene, line) do update
       set verdict = excluded.verdict, suggestion = excluded.suggestion, origin = excluded.origin, via = excluded.via, shown = excluded.shown, updated_at = excluded.updated_at`,
    [reader, review.scene, review.line, review.verdict, review.suggestion ?? null, review.origin ?? null, review.via ?? null, review.shown, now.toISOString(), course],
  );
}

/**
 * Where a reader's dialect is from, said AFTER the lines: the question comes
 * last on the page, because asking somebody about themselves before they
 * have read a sentence is how the page gets closed. It is written onto the
 * verdicts they already gave.
 */
export async function saveOrigin(run: Run, reader: string, origin: unknown): Promise<void> {
  const said = tidy(origin, MAX_ORIGIN);
  await run(`update line_reviews set origin = $2 where reader = $1`, [reader, said || null]);
}

/**
 * Where a line stands once several people have read it.
 *
 *   confirmed  at least two readers accept it (`ok` or `other`), nobody rejects it
 *   rejected   at least two reject it, and they outnumber those who accept it
 *   disputed   somebody accepts it and somebody rejects it
 *   thin       too few readers to say: one voice is one voice
 *
 * `unsure` counts for nothing either way. TWO, not one, because one reader
 * is one idiolect; and no number here publishes anything — it tells the
 * owner which lines to look at first.
 */
export type Standing = "confirmed" | "rejected" | "disputed" | "thin";

export const MIN_READERS = 2;

export function standingOf(count: { ok: number; other: number; wrong: number }): Standing {
  const accept = count.ok + count.other;
  if (accept > 0 && count.wrong > 0) return count.wrong >= MIN_READERS && count.wrong > accept ? "rejected" : "disputed";
  if (count.wrong >= MIN_READERS) return "rejected";
  if (accept >= MIN_READERS) return "confirmed";
  return "thin";
}

/** A wording a reader offered, and what they said of the line it replaces. */
export type Wording = { text: string; verdict: Verdict; origin?: string };

export type ReviewedLine = {
  scene: string;
  line: number;
  /** The line as the readers saw it; more than one when it changed between readings. */
  shown: string[];
  ok: number;
  other: number;
  wrong: number;
  unsure: number;
  standing: Standing;
  /**
   * What readers would say instead. With `other` it is a VARIANT (the line
   * stands, this is said too); with `wrong` it is a CORRECTION.
   */
  wordings: Wording[];
  /** Where the readers of this line said their dialect is from. */
  origins: string[];
};

const ORDER: Record<Standing, number> = { rejected: 0, disputed: 1, thin: 2, confirmed: 3 };

/**
 * Everything every reader said, per line, for the owner: counts, where the
 * line stands, the wordings offered and where the readers are from. No
 * reader id is in it. Rejected and disputed lines first, because those are
 * the ones to act on.
 */
export async function allReviews(run: Run, course: CourseId): Promise<{ readers: number; invitations: Record<string, number>; lines: ReviewedLine[] }> {
  const rows = await run(`select scene, line, verdict, suggestion, origin, shown from line_reviews where course = $1 order by scene, line, updated_at`, [course]);
  const [count] = await run(`select count(distinct reader)::int as readers from line_reviews where course = $1`, [course]);
  const vias = await run(`select coalesce(via, '') as via, count(distinct reader)::int as readers from line_reviews where course = $1 group by 1 order by 2 desc`, [course]);
  const by = new Map<string, ReviewedLine>();
  for (const r of rows) {
    const key = `${String(r.scene)}:${Number(r.line)}`;
    const entry = by.get(key) ?? { scene: String(r.scene), line: Number(r.line), shown: [], ok: 0, other: 0, wrong: 0, unsure: 0, standing: "thin" as Standing, wordings: [], origins: [] };
    const verdict = String(r.verdict) as Verdict;
    if ((VERDICTS as readonly string[]).includes(verdict)) entry[verdict] += 1;
    if (!entry.shown.includes(String(r.shown))) entry.shown.push(String(r.shown));
    const origin = r.origin === null ? undefined : String(r.origin);
    if (r.suggestion !== null && !entry.wordings.some((w) => w.text === String(r.suggestion))) {
      entry.wordings.push({ text: String(r.suggestion), verdict, ...(origin ? { origin } : {}) });
    }
    if (origin && !entry.origins.includes(origin)) entry.origins.push(origin);
    by.set(key, entry);
  }
  const lines = [...by.values()].map((entry) => ({ ...entry, standing: standingOf(entry) }));
  lines.sort((a, b) => ORDER[a.standing] - ORDER[b.standing] || b.wrong - a.wrong);
  // "" is a reader who came by no invitation: the plain link.
  const invitations = Object.fromEntries(vias.map((v) => [String(v.via) || "(direct)", Number(v.readers)]));
  return { readers: Number(count?.readers ?? 0), invitations, lines };
}
