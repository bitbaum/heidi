import type { Run } from "../../db/run.ts";
import { getDictionary } from "../../i18n/index.ts";
import { LOCALES, type Locale } from "../../i18n/locales.ts";
import { MAX_SUGGESTION, readVia, VERDICTS, type Verdict } from "./lines.ts";

/**
 * Heidi's own wording in each interface language, read by people who speak
 * it (`ui_reviews` in the schema).
 *
 * WHY. Six of the seven interface languages were translated without anyone
 * who speaks them reading the result; the Romansh dictionary says so in its
 * own header. This is the same tap-per-sentence check the course lines have
 * (`lines.ts`), pointed at the buttons, help and explanations instead.
 *
 * A SENTENCE is a string leaf of the dictionary, keyed by its path
 * (`nativeReview.title`, `home.steps[2]`). The text stored with a verdict is
 * the server's own, never the client's, and a verdict on wording that has
 * since changed stays attached to the old wording (`shown`).
 */

export type Sentence = { key: string; text: string };

/** Fewer letters than this is a symbol, a number or a single word with no context to judge. */
const MIN_LETTERS = 3;

/** Every sentence of a dictionary, in dictionary order. Functions (counts with plurals) are left out: they are code, not wording. */
export function sentencesOf(dictionary: unknown): Sentence[] {
  const out: Sentence[] = [];
  const walk = (value: unknown, path: string) => {
    if (typeof value === "string") {
      if ((value.match(/\p{L}/gu) ?? []).length >= MIN_LETTERS) out.push({ key: path, text: value });
    } else if (Array.isArray(value)) {
      value.forEach((item, i) => walk(item, `${path}[${i}]`));
    } else if (value && typeof value === "object") {
      for (const [k, v] of Object.entries(value)) walk(v, path ? `${path}.${k}` : k);
    }
  };
  walk(dictionary, "");
  return out;
}

const CACHE = new Map<Locale, { list: Sentence[]; byKey: Map<string, string> }>();

export function interfaceSentences(locale: Locale): { list: Sentence[]; byKey: Map<string, string> } {
  let hit = CACHE.get(locale);
  if (!hit) {
    const list = sentencesOf(getDictionary(locale));
    hit = { list, byKey: new Map(list.map((s) => [s.key, s.text])) };
    CACHE.set(locale, hit);
  }
  return hit;
}

/**
 * The language a reader is shown beside each sentence as "meant": German for
 * every language of Switzerland, English for German itself. A reader of the
 * Romansh interface reads German far more surely than English.
 */
export function referenceLocale(locale: Locale): Locale {
  return locale === "de" ? "en" : "de";
}

export function isInterfaceLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** One round: how many sentences a page asks at once. */
export const ROUND = 20;

/**
 * The next round: sentences fewest people have answered, in dictionary order
 * between equals, so a round mostly stays on one page of the site.
 */
export function nextRound(sentences: readonly Sentence[], answered: ReadonlyMap<string, number>, size = ROUND): Sentence[] {
  return sentences
    .map((s, i) => ({ s, i, n: answered.get(s.key) ?? 0 }))
    .sort((a, b) => a.n - b.n || a.i - b.i)
    .slice(0, size)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.s);
}

export type UiReviewInput = { locale: Locale; key: string; verdict: Verdict; suggestion?: string; via?: string; shown: string };

const tidy = (raw: unknown, max: number): string => (typeof raw === "string" ? raw.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** What a client sent, as a verdict on a sentence that exists in that language — or null. */
export function readUiReview(raw: unknown): UiReviewInput | null {
  if (!raw || typeof raw !== "object") return null;
  const v = raw as Record<string, unknown>;
  if (!isInterfaceLocale(v.locale) || typeof v.key !== "string") return null;
  if (!(VERDICTS as readonly string[]).includes(v.verdict as string)) return null;
  const shown = interfaceSentences(v.locale).byKey.get(v.key);
  if (shown === undefined) return null;
  const verdict = v.verdict as Verdict;
  const typed = verdict === "ok" ? "" : tidy(v.suggestion, MAX_SUGGESTION);
  const via = readVia(v.via);
  return { locale: v.locale, key: v.key, verdict, ...(typed ? { suggestion: typed } : {}), ...(via ? { via } : {}), shown };
}

export async function saveUiReview(run: Run, reader: string, review: UiReviewInput, now: Date): Promise<void> {
  await run(
    `insert into ui_reviews (reader, locale, key, verdict, suggestion, via, shown, updated_at)
     values ($1, $2, $3, $4, $5, $6, $7, $8)
     on conflict (reader, locale, key) do update
       set verdict = excluded.verdict, suggestion = excluded.suggestion, via = excluded.via, shown = excluded.shown, updated_at = excluded.updated_at`,
    [reader, review.locale, review.key, review.verdict, review.suggestion ?? null, review.via ?? null, review.shown, now.toISOString()],
  );
}

/** How many readers answered each sentence of one language. */
export async function answeredIn(run: Run, locale: Locale): Promise<Map<string, number>> {
  const rows = await run(`select key, count(*)::int as n from ui_reviews where locale = $1 group by key`, [locale]);
  return new Map(rows.map((r) => [String(r.key), Number(r.n)]));
}

export type UiFinding = { key: string; shown: string; verdict: Verdict; suggestion?: string };

/** For the owner, per language: readers, sentences answered of all, and what was not «ok», newest first. */
export async function uiReviewSummary(run: Run): Promise<{ locale: Locale; readers: number; answered: number; total: number; findings: UiFinding[] }[]> {
  const counts = await run(`select locale, count(distinct reader)::int as readers, count(distinct key)::int as answered from ui_reviews group by locale`, []);
  const notOk = await run(
    `select locale, key, shown, verdict, suggestion from ui_reviews where verdict <> 'ok' order by updated_at desc limit 200`,
    [],
  );
  return LOCALES.map((locale) => {
    const row = counts.find((r) => r.locale === locale);
    return {
      locale,
      readers: Number(row?.readers ?? 0),
      answered: Number(row?.answered ?? 0),
      total: interfaceSentences(locale).list.length,
      findings: notOk
        .filter((r) => r.locale === locale)
        .map((r) => ({ key: String(r.key), shown: String(r.shown), verdict: String(r.verdict) as Verdict, ...(r.suggestion ? { suggestion: String(r.suggestion) } : {}) })),
    };
  });
}
