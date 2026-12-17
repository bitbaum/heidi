import type { Metadata } from "next";
import Link from "next/link";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { dbConfigured } from "@/lib/db";
import { ROUND_SIZES, isRoomCode } from "@/lib/domain/play/room";
import { PageHeader, Shell } from "../../_components/shell/page-shell";
import { exerciseWords } from "../../_components/exercises/words-of";
import { HostRoom } from "../../_components/play/host-room";
import { subjectOptions } from "../subjects";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "play/host", { title: dict.play.hostTitle, description: dict.play.hostLead });
}

/**
 * Leading a live round, on the screen the room looks at: a projector in a
 * course, a laptop in a staff room. No account needed. `?code=` comes back
 * to a room this browser opened.
 */
export default async function HostPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.play;
  const query = await searchParams;
  const code = Array.isArray(query.code) ? query.code[0] : query.code;
  const subject = Array.isArray(query.subject) ? query.subject[0] : query.subject;
  // A subject of the request's course, offered only when it has questions for every size there is.
  const options = subjectOptions(dict, Math.max(...ROUND_SIZES), await pageCourseData());

  return (
    <Shell>
      <PageHeader eyebrow={t.title} title={t.hostTitle} lead={t.hostLead} />
      <div className="max-w-3xl pb-12">
        {dbConfigured() ? (
          <HostRoom t={t} words={exerciseWords(dict, locale)} locale={locale} options={options} resume={isRoomCode(code) ? code : null} initial={subject} />
        ) : (
          <p className="text-base text-fg-secondary">{t.errors.unavailable}</p>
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
