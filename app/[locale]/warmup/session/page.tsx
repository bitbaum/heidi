import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { BACK_PARAM, closeTarget } from "@/lib/domain/practice/sitting";
import { WarmupSession } from "../../_components/warmup/warmup-session";
import { exerciseWords } from "../../_components/exercises/words-of";
import { WARMUP_ITEMS } from "../items";
import { situationKit } from "../../_components/situations/situation-kit";
import { pageMetadata } from "@/lib/config/seo";
import { authEnabled, getSession } from "@/lib/auth";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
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
  // A guest finishing their first eight lines has something to keep, and it
  // is in this browser only: that is when an account means something.
  const guest = authEnabled && !(await getSession());

  return (
    <WarmupSession
      items={WARMUP_ITEMS}
      t={dict.warmup}
      words={exerciseWords(dict, locale)}
      sessionT={dict.session}
      meaningT={dict.meaning}
      surface="session"
      sessionHref={`${page}/session`}
      closeHref={closeTarget((await searchParams)[BACK_PARAM], page)}
      kit={situationKit(locale, await pageCourseData())}
      keep={guest ? { href: href(locale, "sign-up"), lead: dict.mySituations.welcomeLead, label: dict.mySituations.keep } : undefined}
    />
  );
}
