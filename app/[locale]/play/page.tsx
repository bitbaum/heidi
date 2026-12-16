import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { dbConfigured } from "@/lib/db";
import { currentName } from "@/lib/domain/play/who";
import { DEFAULT_ROUND_SIZE } from "@/lib/domain/play/room";
import { PageHeader, Shell } from "../_components/shell/page-shell";
import { exerciseWords } from "../_components/exercises/words-of";
import { PlayerRoom } from "../_components/play/player-room";
import { MadeChallenges } from "../_components/play/made-challenges";
import { CHALLENGE_SIZE } from "@/lib/domain/play/questions";
import { subjectOptions } from "./subjects";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "play", { title: dict.play.joinTitle, description: dict.play.joinLead });
}

/**
 * Joining a live round: `/play?code=123456` is what the host's QR code and
 * link open, so a phone arrives with the code filled in and asks only for a
 * name. Without a code it asks for both, and offers the other two ways to
 * play together, so nobody lands here at a dead end. Above it, when this
 * browser made a challenge that somebody new has played since: how many,
 * and the way to its board (`MadeChallenges`).
 */
export default async function PlayPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.play;
  const query = await searchParams;
  const rawCode = Array.isArray(query.code) ? query.code[0] : query.code;
  const code = rawCode?.replace(/\D/g, "").slice(0, 6) ?? null;
  const subjects = Object.fromEntries(subjectOptions(dict, DEFAULT_ROUND_SIZE).map((o) => [o.key, o.label]));
  const challengeSubjects = Object.fromEntries(subjectOptions(dict, CHALLENGE_SIZE).map((o) => [o.key, o.label]));

  return (
    <Shell>
      <PageHeader eyebrow={t.title} title={t.joinTitle} lead={t.joinLead} />
      <div className="max-w-2xl pb-12">
        {dbConfigured() && <MadeChallenges t={t} locale={locale} subjects={challengeSubjects} />}
        {dbConfigured() ? (
          <PlayerRoom
            t={t}
            words={exerciseWords(dict, locale)}
            micT={dict.chat}
            locale={locale}
            initialCode={code || null}
            signedInAs={await currentName()}
            subjects={subjects}
          />
        ) : (
          <p className="text-base text-fg-secondary">{t.errors.unavailable}</p>
        )}
        <p className="mb-0 mt-10 max-w-measure text-sm leading-relaxed text-fg-muted">
          {t.stored}{" "}
          <Link href={href(locale, "privacy")} className="text-link underline underline-offset-4 hover:text-accent">
            {t.privacyLink}
          </Link>
        </p>
        <nav aria-label={t.title} className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          <Link href={href(locale, "play/host")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {t.liveHost}
          </Link>
          <Link href={href(locale, "play/new")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {t.challengeCreate}
          </Link>
          <Link href={`${href(locale, "play/new")}?format=listen`} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {dict.learning.listen.door}
          </Link>
          <Link href={href(locale, "play/duo")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {dict.learning.duo.door}
          </Link>
          <Link href={href(locale, "stammtisch")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {dict.stammtisch.door}
          </Link>
        </nav>
      </div>
    </Shell>
  );
}
