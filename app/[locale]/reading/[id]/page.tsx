import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { DEFAULT_LOCALE, LOCALES, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { readingText } from "@/lib/domain/reading/shelf";
import { defaultCourseData } from "@/lib/course/data";
import { exerciseWords } from "../../_components/exercises/words-of";
import { shelfRows, shownText } from "../../_components/reading/reading-kit";
import { ReadingRun } from "../../_components/reading/reading-run";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => defaultCourseData().reading.shelf.map((text) => ({ locale, id: text.id })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }): Promise<Metadata> {
  const { locale: raw, id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const row = shelfRows(locale, await pageCourseData()).find((r) => r.id === id);
  // A sitting, not a page: the shelf is the one to find.
  return pageMetadata(raw, `reading/${id}`, { title: row?.title ?? (await pageDictionary(locale)).reading.title, noindex: true });
}

/**
 * One text, on the session screen — no site header or footer
 * (`session/frame.tsx`). `/reading` is where its close button goes.
 *
 * Only this text travels to the browser: its sentences, the meanings of the
 * words the vocabulary knows, and its questions (`shownText`).
 */
export default async function ReadingTextPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: raw, id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const course = await pageCourseData();
  const text = readingText(id, course.reading.shelf);
  if (!text) notFound();

  return (
    <ReadingRun
      key={text.id}
      text={shownText(text, locale, course)}
      shelf={shelfRows(locale, course)}
      t={dict.reading}
      sessionT={dict.session}
      words={exerciseWords(dict, locale)}
      locale={locale}
      listHref={href(locale, "reading")}
      situationsHref={href(locale, "situations")}
    />
  );
}
