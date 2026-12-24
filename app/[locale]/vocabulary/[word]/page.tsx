import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import { pageMetadata } from "@/lib/config/seo";
import { SOURCES, type SourceId } from "@/lib/research/sources";
import { defaultCourseData } from "@/lib/course/data";
import { glossaryOf } from "@/lib/variety/gloss";
import { learnerLanguage } from "@/lib/domain/meaning/meaning";
import { glossLocales, loadGlosses } from "@/lib/variety/packs/glosses";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import type { Course } from "@/lib/course/registry";
import { wordByPath, wordPath } from "@/lib/domain/practice/slug";
import { WordDialects } from "../../_components/dialect/word-dialects";
import { NotRight } from "../../_components/review/not-right";
import { Shell } from "../../_components/shell/page-shell";
import { WordDetail } from "../../_components/vocabulary/word-list";
import { WordRecord } from "../../_components/vocabulary/word-record";
import { CountView } from "../../_components/shared/count-view";
import { ForBridgeReaders } from "../../_components/shared/meaning";
import { vocabRows } from "../rows";
import { articleBefore } from "@/lib/variety/elision";

/**
 * One word, as a page of its own.
 *
 * WHY. "Was heisst verbiluege" is what somebody types the evening a message
 * arrived with a word they do not know. The list (`/vocabulary`) answers it,
 * but as one row among 262 behind a client-side filter, which no search
 * engine reads as an answer to that question. Each word now has an address,
 * a title that is the question, the meaning in the reader's language in the
 * page itself, and the same detail the list opens — so it looks the same
 * wherever it is met, and leads to the same two things: practise it, or ask
 * Heidi about the message it came in.
 *
 * Nothing on it is new: word, meaning, forms, sentence and situations are the
 * course's own, the way the list shows them.
 */
export function generateStaticParams() {
  // German and English at build time; the other five render on first visit.
  return (["de", "en"] as const).flatMap((locale) => defaultCourseData().display.vocabulary.map((word) => ({ locale, word: wordPath(word.target) })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; word: string }> }): Promise<Metadata> {
  const { locale: raw, word: path } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const data = await pageCourseData();
  const word = wordByPath(data.display.vocabulary, path);
  if (!word) return pageMetadata(raw, `vocabulary/${path}`, { title: dict.vocabulary.title, noindex: true });
  const gloss = await glossIn(locale, word.bridge, data.course);
  return pageMetadata(raw, `vocabulary/${wordPath(word.target)}`, {
    title: fill(dict.vocabulary.wordTitle, { word: word.target }),
    description: fill(dict.vocabulary.wordDescription, { word: word.target, meaning: gloss ?? word.bridge }),
  });
}

/** The meaning in the reader's language, from the course's own glosses; none where the course has none (a German reader). */
async function glossIn(locale: Locale, bridge: string, course: Course): Promise<string | undefined> {
  const language = learnerLanguage(locale, glossLocales(course.id));
  if (!language) return undefined;
  const set = await loadGlosses(course.id, language).catch(() => null);
  const gloss = set ? glossaryOf(set)[bridge]?.trim() : undefined;
  return gloss || undefined;
}

export default async function WordPage({ params }: { params: Promise<{ locale: string; word: string }> }) {
  const { locale: raw, word: path } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.vocabulary;
  // The request's course (A06).
  const data = await pageCourseData();
  const DISPLAY = data.display;
  const row = wordByPath(vocabRows(locale, dict, data), path);
  if (!row) notFound();
  const gloss = await glossIn(locale, row.bridge, data.course);
  const source = sourceOf(DISPLAY.vocabulary.find((w) => w.target === row.target)?.source);

  return (
    <Shell>
      <CountView step="word:view" />
      <div className="max-w-measure py-10 sm:py-14">
        <p className="kicker mb-2">
          <Link href={href(locale, "vocabulary")} className="underline underline-offset-4 hover:text-fg-primary">
            {t.title}
          </Link>
        </p>
        <h1 lang={DISPLAY.tag} dir={DISPLAY.dir} className="font-heading text-display font-semibold leading-tight tracking-display text-dialect">
          {row.article && <span className="font-normal text-fg-muted">{articleBefore(row.article)}</span>}
          {row.target}
        </h1>
        <p className="mt-3 text-xl leading-snug text-fg-primary">
          {/* The reader's own language; Standard German beside it only for a reader
              who has it on (QA on 9f8de40: «müesse» on /en read «to have to · müssen»). */}
          {gloss ? (
            <>
              <span lang={locale}>{gloss}</span>
              <ForBridgeReaders>
                <span className="text-fg-muted"> · </span>
                <span lang={DISPLAY.bridgeTag} className="text-fg-secondary">{row.bridge}</span>
              </ForBridgeReaders>
            </>
          ) : (
            <span lang={DISPLAY.bridgeTag}>{row.bridge}</span>
          )}
        </p>
        {row.mistakenFor && (
          <ForBridgeReaders>
            <p className="mt-2 text-base text-fg-muted">{fill(t.mistakenForLabel, { assumed: row.mistakenFor })}</p>
          </ForBridgeReaders>
        )}
        <WordRecord target={row.target} t={t.history} locale={locale} />
        {source && (
          <p className="mt-4 text-sm text-fg-muted" data-word-source>
            {t.sourceLabel}:{" "}
            <a href={SOURCES[source.id].url} rel="noreferrer" className="text-link underline underline-offset-4 hover:text-accent">
              {SOURCES[source.id].title.split(":")[0]}
            </a>
            {source.entry && (
              <>
                {" · "}
                <a href={source.entry} rel="noreferrer" className="text-link underline underline-offset-4 hover:text-accent">
                  {t.sourceEntry}
                </a>
              </>
            )}
          </p>
        )}
        <WordDetail row={row} t={t} persons={dict.practice.persons} locale={locale} className="mt-6 border-t border-border-subtle pt-6" />
        <WordDialects target={row.target} t={dict.dialect.grid} mine={dict.profile.dialect.mine} />
        <NotRight target={{ kind: "word", key: row.target }} t={dict.notRight} whyHref={`${href(locale, "dialect")}/how-we-know`} />
        <p className="mt-10 text-sm">
          <Link href={href(locale, "vocabulary")} className="text-link underline underline-offset-4 hover:text-accent">
            {fill(t.allWords, { count: String(DISPLAY.vocabulary.length) })}
          </Link>
        </p>
      </div>
    </Shell>
  );
}

/**
 * Where a word is attested, for a reader who wants to go further: the source
 * the entry names first (`idiotikon`, `sds-atlas`, …; a bare entry inherits
 * the pack's `vocabularySources`, which is the Idiotikon), and the Idiotikon
 * article itself where the entry quotes its address.
 */
function sourceOf(raw: string | undefined): { id: SourceId; entry?: string } | null {
  const id = (raw ?? "idiotikon").split(/[;:\s]/)[0]!.trim();
  if (!(id in SOURCES)) return null;
  const article = raw?.match(/digital\.idiotikon\.ch\/p\/lem\/\d+/)?.[0];
  return { id: id as SourceId, ...(article ? { entry: `https://${article}` } : {}) };
}
