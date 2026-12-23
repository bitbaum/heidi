import type { Metadata } from "next";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { pageMetadata } from "@/lib/config/seo";
import { pageDictionary } from "@/lib/course/request";
import { HabitsPart } from "../../_components/dashboard/parts";
import { Shell } from "../../_components/shell/page-shell";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "me/habits", { title: dict.profile.usage.title, noindex: true });
}

/** Where the learner stands and how the weeks went, on a screen of its own. Opened from «Me» (`/me`). */
export default async function HabitsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  return (
    <Shell>
      <h1 className="sr-only">{dict.profile.usage.title}</h1>
      <div className="flex flex-col gap-12 py-6 md:py-12">
        <HabitsPart locale={locale} />
      </div>
    </Shell>
  );
}
