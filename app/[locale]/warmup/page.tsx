import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { PageHeader, Shell } from "../_components/shell/page-shell";
import { WarmupSession } from "../_components/warmup/warmup-session";
import { exerciseWords } from "../_components/exercises/words-of";
import { WARMUP_ITEMS } from "./items";
import { situationKit } from "../_components/situations/situation-kit";
import { pageMetadata } from "@/lib/config/seo";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "warmup", { title: dict.warmup.title, description: dict.warmup.metaDescription });
}

/**
 * «Wie viel Züridütsch verstehen Sie schon?» — eight lines, no grade, and
 * where starting pays off. See `lib/domain/warmup/run.ts` for the rules and
 * why there is no level. The lines themselves are asked on the session
 * screen, `/warmup/session`; this page is the invitation and the result.
 */
export default async function WarmupPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.warmup;
  const page = href(locale, "warmup");

  return (
    <Shell>
      <PageHeader eyebrow={dict.nav.warmup} title={t.title} lead={t.lead} measure="24ch" />
      <div className="pb-16 pt-8">
        <WarmupSession
          items={WARMUP_ITEMS}
          t={t}
          words={exerciseWords(dict, locale)}
          sessionT={dict.session}
          meaningT={dict.meaning}
          surface="page"
          sessionHref={`${page}/session`}
          closeHref={page}
          kit={situationKit(locale, await pageCourseData())}
        />
      </div>
    </Shell>
  );
}
