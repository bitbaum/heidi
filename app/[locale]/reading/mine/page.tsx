import type { Metadata } from "next";
import { Suspense } from "react";
import { pageMetadata } from "@/lib/config/seo";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { exerciseWords } from "../../_components/exercises/words-of";
import { shelfRows } from "../../_components/reading/reading-kit";
import { MineRun } from "../../_components/reading/mine-run";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "reading/mine", { title: dict.reading.title, noindex: true });
}

/**
 * A text Heidi wrote for this learner, on the session screen: the same
 * reading run as a text of the shelf (tap a word, then three to five
 * questions). The text itself is in this browser (`mineStore`), named by
 * `?id=`; nothing about it is on the server.
 */
export default async function MineTextPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  return (
    <Suspense>
      <MineRun
        shelf={shelfRows(locale, await pageCourseData())}
        t={dict.reading}
        sessionT={dict.session}
        words={exerciseWords(dict, locale)}
        locale={locale}
        listHref={href(locale, "reading")}
        situationsHref={href(locale, "situations")}
      />
    </Suspense>
  );
}
