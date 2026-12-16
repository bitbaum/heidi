import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { dbConfigured } from "@/lib/db";
import { exerciseWords } from "../../../_components/exercises/words-of";
import { articleShown, shelfRows } from "../../../_components/reading/reading-kit";
import { ReadingRun } from "../../../_components/reading/reading-run";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { defaultCourseData } from "@/lib/course/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }): Promise<Metadata> {
  const { locale: raw, id } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, `reading/article/${id}`, { title: dict.reading.title, noindex: true });
}

/**
 * An article from an openly licensed source, retold by Heidi in the dialect
 * at the reader's level (`?level=`), on the session screen: tap a word, then
 * three to five questions. Its attribution, the link to the original and the
 * licence are under the text (`articleShown`).
 */
export default async function ArticlePage({ params, searchParams }: { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ level?: string }> }) {
  const { locale: raw, id } = await params;
  const { level: rawLevel } = await searchParams;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  if (!dbConfigured() || !/^a-[0-9a-f]{16}$/.test(id)) notFound();
  const { retoldArticle } = await import("@/lib/domain/reading/article-store");
  const wanted = rawLevel === "2" ? 2 : rawLevel === "3" ? 3 : 1;
  const article = await retoldArticle(id, wanted);
  if (!article) notFound();
  // Articles are retold in the deployment's own course (`api/cron/reading`) and
  // carry no course: in another course there is no article to show.
  const course = await pageCourseData();
  if (course.pack !== defaultCourseData().pack) notFound();
  const dict = await pageDictionary(locale);
  return (
    <ReadingRun
      key={`${article.id}-${article.level}`}
      text={articleShown(article, locale, course)}
      shelf={shelfRows(locale, course)}
      t={dict.reading}
      sessionT={dict.session}
      words={exerciseWords(dict, locale)}
      locale={locale}
      listHref={href(locale, "reading")}
      situationsHref={href(locale, "situations")}
      micT={dict.chat}
    />
  );
}
