import type { Metadata } from "next";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { BACK_PARAM, closeTarget } from "@/lib/domain/practice/sitting";
import { WarmupSession } from "../../_components/warmup/warmup-session";
import { PracticeInstead } from "../../_components/shared/practice-instead";
import { PageHeader, Shell } from "../../_components/shell/page-shell";
import { exerciseWords } from "../../_components/exercises/words-of";
import { warmupItems } from "../items";
import { situationKit } from "../../_components/situations/situation-kit";
import { pageMetadata } from "@/lib/config/seo";
import { authEnabled, getSession } from "@/lib/auth";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "warmup/session", { title: dict.warmup.title, noindex: true });
}

/** The warm-up's eight lines, on the session screen. `/warmup` is the page. */
export default async function WarmupSessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const page = href(locale, "warmup");
  const course = await pageCourseData();
  const items = warmupItems(course);
  // A course whose bank has none of the warm-up's lines has no warm-up (`items.ts`): practice instead.
  if (items.length === 0) {
    return (
      <Shell>
        <PageHeader eyebrow={dict.nav.warmup} title={dict.warmup.title} measure="24ch" />
        <PracticeInstead practiceHref={href(locale, "practice")} label={dict.nav.quickPractice} />
      </Shell>
    );
  }
  // A guest finishing their first eight lines has something to keep, and it
  // is in this browser only: that is when an account means something.
  const guest = authEnabled && !(await getSession());

  return (
    <WarmupSession
      items={items}
      t={dict.warmup}
      words={exerciseWords(dict, locale)}
      sessionT={dict.session}
      meaningT={dict.meaning}
      surface="session"
      sessionHref={`${page}/session`}
      closeHref={closeTarget((await searchParams)[BACK_PARAM], page)}
      kit={situationKit(locale, course)}
      keep={guest ? { href: href(locale, "sign-up"), lead: dict.mySituations.welcomeLead, label: dict.mySituations.keep } : undefined}
    />
  );
}
