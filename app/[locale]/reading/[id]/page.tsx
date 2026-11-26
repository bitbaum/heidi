import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, LOCALES, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { SHELF, readingText } from "@/lib/domain/reading/shelf";
import { exerciseWords } from "../../_components/exercises/words-of";
import { shelfRows, shownText } from "../../_components/reading/reading-kit";
import { ReadingRun } from "../../_components/reading/reading-run";

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => SHELF.map((text) => ({ locale, id: text.id })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }): Promise<Metadata> {
  const { locale: raw, id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const row = shelfRows(locale).find((r) => r.id === id);
  // A sitting, not a page: the shelf is the one to find.
  return pageMetadata(raw, `reading/${id}`, { title: row?.title ?? getDictionary(locale).reading.title, noindex: true });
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
  const dict = getDictionary(locale);
  const text = readingText(id);
  if (!text) notFound();

  return (
    <ReadingRun
      key={text.id}
      text={shownText(text, locale)}
      shelf={shelfRows(locale)}
      t={dict.reading}
      sessionT={dict.session}
      words={exerciseWords(dict, locale)}
      locale={locale}
      listHref={href(locale, "reading")}
      situationsHref={href(locale, "situations")}
    />
  );
}
