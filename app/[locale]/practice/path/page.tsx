import type { Metadata } from "next";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { pageMetadata } from "@/lib/config/seo";
import { pageDictionary } from "@/lib/course/request";
import { GuidedPathSection } from "../../_components/profile/guided-path-section";
import { LevelAsk } from "../../_components/profile/level-ask";
import { Shell } from "../../_components/shell/page-shell";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "practice/path", { title: dict.learning.path.title, noindex: true });
}

/** The whole learning path, on a screen of its own: on a phone the practice screen shows its next lesson only. */
export default async function PathPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  return (
    <Shell>
      {/* `group/path`: with the maker open, only the maker shows, not the old path and the level question above it. */}
      <div className="group/path">
      <h1 className="headline pt-8 text-title">{dict.learning.path.title}</h1>
      <div className="mt-6 group-has-[[data-path-maker]]/path:hidden"><LevelAsk t={dict.profile.hears} /></div>
      <GuidedPathSection locale={locale} titles={dict.situations.scenes} />
      </div>
    </Shell>
  );
}
