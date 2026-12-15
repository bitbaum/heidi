import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { dbConfigured } from "@/lib/db";
import { parseScope } from "@/lib/domain/practice/scope";
import { CHALLENGE_SIZE } from "@/lib/domain/play/questions";
import { parseSubject, subjectKey, subjectOfScope } from "@/lib/domain/play/subject";
import { isFormat } from "@/lib/domain/play/listening";
import { PageHeader, Shell } from "../../_components/shell/page-shell";
import { ChallengeCreator } from "../../_components/play/challenge-creator";
import { subjectOptions } from "../subjects";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "play/new", { title: dict.play.challengeTitle, description: dict.play.challengeLead });
}

/**
 * Making a challenge. Opened from the practice page (`?subject=`) and from the
 * end of a sitting (the sitting's own scope, `?scene=`), so what it is about
 * is already chosen; the select changes it.
 */
export default async function NewChallengePage({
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
  const asked = Array.isArray(query.subject) ? query.subject[0] : query.subject;
  const subject = (asked ? parseSubject(asked) : null) ?? subjectOfScope(parseScope(query));
  // G02: `?format=listen` opens on the listening challenge.
  const rawFormat = Array.isArray(query.format) ? query.format[0] : query.format;
  const format = isFormat(rawFormat) ? rawFormat : "read";

  return (
    <Shell>
      <PageHeader eyebrow={t.title} title={t.challengeTitle} lead={t.challengeLead} />
      <div className="max-w-2xl pb-12">
        {dbConfigured() ? (
          <ChallengeCreator t={t} locale={locale} options={subjectOptions(dict, CHALLENGE_SIZE)} initial={subjectKey(subject)} initialFormat={format} listenT={dict.learning.listen} />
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
          <Link href={href(locale, "play")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {t.liveJoin}
          </Link>
          <Link href={href(locale, "play/duo")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {dict.learning.duo.door}
          </Link>
        </nav>
      </div>
    </Shell>
  );
}
