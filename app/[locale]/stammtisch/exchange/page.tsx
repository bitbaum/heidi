import type { Metadata } from "next";
import { callsEnabled } from "@/lib/domain/exchange/call";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { pageCourseData } from "@/lib/course/request";
import { dbConfigured } from "@/lib/db";
import { currentName } from "@/lib/domain/play/who";
import { exchangeEnabled } from "@/lib/domain/exchange/enabled";
import { tutorsEnabled } from "@/lib/domain/exchange/tutors";
import { PageHeader, Shell } from "../../_components/shell/page-shell";
import { Exchange } from "../../_components/stammtisch/exchange/exchange";
import { ExchangeLegal } from "../../_components/stammtisch/exchange/legal";
import { DIALECT_LOCALE, dialectName } from "../../_components/stammtisch/exchange/names";
import { SignInGate } from "../gate";

export const dynamic = "force-dynamic";

/** Profiles are people: out of every index, no canonical address to copy. */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: dict.stammtisch.exchange.title, description: dict.stammtisch.exchange.lead, noindex: true });
}

/**
 * Language exchange (`lib/domain/exchange`): adults who opted in find
 * partners by language and write to each other in the app. Next to the
 * Stammtisch, under its gate and its moderation. 404 while
 * `HEIDI_EXCHANGE_ENABLED` is off, which is the default
 * (`lib/domain/exchange/enabled.ts`).
 */
export default async function ExchangePage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ activity?: string | string[] }> }) {
  if (!exchangeEnabled()) notFound();
  const { locale: raw } = await params;
  const { activity } = await searchParams;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.stammtisch.exchange;
  const signedIn = dbConfigured() ? await currentName() : null;

  const header = <PageHeader eyebrow={dict.stammtisch.title} title={t.title} lead={t.lead} />;
  // The legal adviser's text, not this page's: the warning about what not to
  // put in a profile, and the way to the terms and to the privacy section
  // (`lib/config/stammtisch-legal.ts`).
  const legal = <ExchangeLegal locale={locale} privacyLink={dict.stammtisch.privacyLink} />;

  if (dbConfigured() && signedIn) {
    return <Exchange t={dict.stammtisch} challengeLabel={dict.play.challengeCreate} chatT={dict.chat} locale={locale} dialect={dialectName(dict)} dialectOwn={dialectName(getDictionary(DIALECT_LOCALE))} tutors={tutorsEnabled()} header={header} legal={legal} activities={(await pageCourseData()).guided.activities ?? []} activity={typeof activity === "string" ? activity : null} speakingT={dict.speaking} calls={callsEnabled()} />;
  }
  return (
    <Shell>
      {header}
      <div className="pb-12">
        {!dbConfigured() ? <p className="text-base text-fg-secondary">{dict.stammtisch.unavailable}</p> : <SignInGate dict={dict} back={href(locale, "stammtisch/exchange")} />}
        {legal}
      </div>
    </Shell>
  );
}
