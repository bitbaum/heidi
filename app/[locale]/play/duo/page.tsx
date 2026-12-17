import type { Metadata } from "next";
import Link from "next/link";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { courseRunScene } from "@/lib/course/data";
import { explained, roleById } from "@/lib/domain/exchange/activity";
import { duoOf } from "@/lib/domain/play/duo";
import { PageHeader, Shell } from "../../_components/shell/page-shell";
import { DuoGame } from "../../_components/play/duo-game";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const t = (await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE)).learning.duo;
  return pageMetadata(raw, null, { title: t.title, description: t.lead, noindex: true });
}

/**
 * The cooperative dialogue game (G02): the course's authored pair activity
 * (T02), played as one exchange of its situation, by two people at one
 * screen or by one learner with the course on the other side. `?activity=`
 * picks one where a course has several; without it, the first.
 */
export default async function DuoPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.learning.duo;
  // The request's course: its own pair activities and the scenes they are played in (A06).
  const data = await pageCourseData();
  const runScene = (id: string) => courseRunScene(data, id);
  const query = await searchParams;
  const asked = Array.isArray(query.activity) ? query.activity[0] : query.activity;
  const playable = (data.guided.activities ?? []).filter((a) => a.solo && runScene(a.solo.situation));
  const activity = playable.find((a) => a.id === asked) ?? playable[0];
  const game = activity ? duoOf(activity, runScene(activity.solo!.situation), data.pack) : null;

  return (
    <Shell>
      <PageHeader eyebrow={dict.play.title} title={activity ? explained(activity.title, locale) : t.title} lead={t.lead} />
      <div className="max-w-2xl pb-12">
        {activity && game ? (
          <>
            <p className="mb-6 max-w-measure text-base leading-relaxed text-fg-secondary">{explained(activity.brief, locale)}</p>
            <DuoGame
              locale={locale}
              scene={activity.solo!.situation}
              turns={game.turns}
              seats={{ learner: explained(roleById(activity, game.seats.learner).name, locale), other: explained(roleById(activity, game.seats.other).name, locale) }}
              t={t}
              voiceT={dict.situationRun.turnLoop}
            />
          </>
        ) : (
          <p className="mb-0 max-w-measure text-base text-fg-secondary">{t.none}</p>
        )}
        <nav aria-label={dict.play.title} className="mt-10 flex flex-wrap gap-x-6 gap-y-2">
          <Link href={href(locale, "play/new")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {dict.play.challengeCreate}
          </Link>
          <Link href={href(locale, "play")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {dict.play.liveJoin}
          </Link>
        </nav>
      </div>
    </Shell>
  );
}
