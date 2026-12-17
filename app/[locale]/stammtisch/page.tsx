import type { Metadata } from "next";
import Link from "next/link";
import { exchangeEnabled } from "@/lib/domain/exchange/enabled";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { dbConfigured } from "@/lib/db";
import { currentName } from "@/lib/domain/play/who";
import { PageHeader, Shell } from "../_components/shell/page-shell";
import { situationKit } from "../_components/situations/situation-kit";
import { Lobby } from "../_components/stammtisch/lobby";
import { SignInGate } from "./gate";
import { debateDeck, promptsToday } from "@/lib/domain/debate/deck";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "stammtisch", { title: dict.stammtisch.title, description: dict.stammtisch.lead });
}

/**
 * The Stammtisch: talk with other learners in Zurich German, in a pair or a
 * group, about a situation you have learned or a topic of your own
 * (`lib/domain/stammtisch`). This page is the way to a table.
 *
 * An account is required, unlike the quiz rounds next door: a table is a
 * conversation between strangers, and a report or a block has to mean a
 * person, not a nickname.
 */
export default async function StammtischPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.stammtisch;
  const data = await pageCourseData();
  const kit = situationKit(locale, data);
  // I02: one prompt card per topic, the deck's card of the day for it.
  const prompts = promptsToday(debateDeck(data));
  const signedIn = dbConfigured() ? await currentName() : null;

  return (
    <Shell>
      <PageHeader eyebrow={dict.play.title} title={t.title} lead={t.lead} />
      <div className="pb-12">
        {!dbConfigured() ? (
          <p className="text-base text-fg-secondary">{t.unavailable}</p>
        ) : signedIn ? (
          <Lobby t={t} locale={locale} outlines={kit.outlines} titles={kit.titles} interestNames={dict.profile.interests.options} exchange={exchangeEnabled()} prompts={prompts} lang={data.display.tag} />
        ) : (
          <SignInGate dict={dict} back={href(locale, "stammtisch")} />
        )}
        <p className="mb-0 mt-10 max-w-measure text-sm leading-relaxed text-fg-muted">
          {t.stored}{" "}
          <Link href={href(locale, "privacy")} className="text-link underline underline-offset-4 hover:text-accent">
            {t.privacyLink}
          </Link>
        </p>
      </div>
    </Shell>
  );
}
