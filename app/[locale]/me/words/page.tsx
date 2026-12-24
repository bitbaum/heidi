import type { Metadata } from "next";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { pageMetadata } from "@/lib/config/seo";
import { pageDictionary } from "@/lib/course/request";
import { WordsPart } from "../../_components/dashboard/parts";
import { Shell } from "../../_components/shell/page-shell";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "me/words", { title: dict.saved.title, noindex: true });
}

/** The learner's words on a screen of their own. Opened from «Me» (`/me`). */
export default async function WordsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  return (
    <Shell>
      <h1 className="sr-only">{dict.saved.title}</h1>
      <div className="flex flex-col gap-12 py-6 md:py-12">
        <WordsPart locale={locale} />
      </div>
    </Shell>
  );
}
