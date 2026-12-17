import type { Metadata } from "next";
import { debateDeck } from "@/lib/domain/debate/deck";
import { playableDuos } from "@/lib/domain/play/duo";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import Link from "next/link";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { dbConfigured } from "@/lib/db";
import { currentName } from "@/lib/domain/play/who";
import { DEFAULT_ROUND_SIZE } from "@/lib/domain/play/room";
import { PageHeader, Shell } from "../_components/shell/page-shell";
import { exerciseWords } from "../_components/exercises/words-of";
import { PlayerRoom } from "../_components/play/player-room";
import { YourChallenges } from "../_components/play/your-challenges";
import { SoloStart, SoloTopics } from "../_components/play/solo-start";
import { CHALLENGE_SIZE } from "@/lib/domain/play/questions";
import { subjectOptions } from "./subjects";
import { canListen } from "@/lib/domain/play/service";
import { EVERYTHING } from "@/lib/domain/play/subject";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "play", { title: dict.play.front.title, description: dict.play.front.lead });
}

/**
 * The Play page: the front door to every game.
 *
 * FIRST SCREEN, ON A PHONE: what can I play right now, alone or with
 * somebody? Four answers, in plain words: play a round now (solo, one tap to
 * the first question), challenge a friend, join a live round, and the
 * challenges this browser made. Until 2026-12-16 the page opened on a code
 * and a name field, which answers only the third, and only for somebody who
 * already has a code.
 *
 * `/play?code=123456` is what a host's QR code and link open: then the page
 * IS the join form, with the code filled in, and asks only for a name.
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
  const dict = await pageDictionary(locale);
  const t = dict.play;
  const f = t.front;
  const course = await pageCourseData();
  const query = await searchParams;
  const rawCode = Array.isArray(query.code) ? query.code[0] : query.code;
  const code = rawCode?.replace(/\D/g, "").slice(0, 6) ?? null;
  const subjects = Object.fromEntries(subjectOptions(dict, DEFAULT_ROUND_SIZE, course).map((o) => [o.key, o.label]));
  const challengeOptions = subjectOptions(dict, CHALLENGE_SIZE, course);
  const challengeSubjects = Object.fromEntries(challengeOptions.map((o) => [o.key, o.label]));
  const topics = challengeOptions.filter((o) => o.group === "topic").map((o) => ({ id: o.key.slice("topic:".length), label: o.label }));

  const room = dbConfigured() ? (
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
  );
  const link = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";
  const more = (
    <nav aria-labelledby="play-more" className="mt-10">
      <h2 id="play-more" className="mb-2 font-heading text-xl font-semibold text-fg-primary">
        {f.moreTitle}
      </h2>
      <ul className="m-0 flex list-none flex-col p-0">
        {/* Debate cards are a course's content (`PackContent.debates`): no door where the course has none. */}
        {debateDeck(course).cards.length > 0 && (
          <li>
            <Link href={href(locale, "play/debate")} className={link}>
              {t.debate.door}
            </Link>
          </li>
        )}
        <li>
          <Link href={href(locale, "play/host")} className={link}>
            {t.liveHost}
          </Link>
        </li>
        {/* No door where nothing can be heard: a course with no voice and no recordings (`canListen`). */}
        {canListen(EVERYTHING, course) && (
          <li>
            <Link href={`${href(locale, "play/new")}?format=listen`} className={link}>
              {dict.learning.listen.door}
            </Link>
          </li>
        )}
        {/* A conversation for two is a course's guided activity (`duoOf`): no door where the course has none. */}
        {playableDuos(course).length > 0 && (
          <li>
            <Link href={href(locale, "play/duo")} className={link}>
              {dict.learning.duo.door}
            </Link>
          </li>
        )}
        <li>
          <Link href={href(locale, "stammtisch")} className={link}>
            {dict.stammtisch.door}
          </Link>
        </li>
      </ul>
    </nav>
  );
  const privacy = (
    <p className="mb-0 mt-10 max-w-measure text-sm leading-relaxed text-fg-muted">
      {t.stored}{" "}
      <Link href={href(locale, "privacy")} className="text-link underline underline-offset-4 hover:text-accent">
        {t.privacyLink}
      </Link>
    </p>
  );

  // A code in the link: somebody scanned a host's QR code. Nothing else matters yet.
  if (code) {
    return (
      <Shell>
        <PageHeader eyebrow={t.title} title={t.joinTitle} lead={t.joinLead} />
        <div className="max-w-2xl pb-12">
          {room}
          {privacy}
          {more}
        </div>
      </Shell>
    );
  }

  const row = "flex min-w-0 flex-col gap-1 rounded-control border border-border-subtle p-4";
  return (
    <Shell>
      {/* Title only: on a phone the four ways to play are the first screen, not a paragraph about them. */}
      <PageHeader title={f.title} />
      <div className="max-w-2xl pb-12">
        <ul className="m-0 flex list-none flex-col gap-3 p-0" data-play-front>
          <li className={row}>
            <h2 className="mb-0 font-heading text-lg font-semibold text-fg-primary">{f.soloTitle}</h2>
            <p className="mb-2 text-sm text-fg-secondary">{f.soloLead}</p>
            {dbConfigured() ? (
              <div className="flex min-w-0 flex-col gap-3">
                <SoloStart t={t} locale={locale} />
                <SoloTopics t={t} locale={locale} topics={topics} />
              </div>
            ) : (
              <p className="mb-0 text-sm text-fg-secondary">{t.errors.unavailable}</p>
            )}
          </li>
          <li className="min-w-0">
            <Link href={href(locale, "play/new")} className={`${row} hover:bg-surface-raised`} data-play-door="challenge">
              <span className="font-heading text-lg font-semibold text-fg-primary">{f.friendTitle} →</span>
              <span className="text-sm text-fg-secondary">{f.friendLead}</span>
            </Link>
          </li>
          <li className="min-w-0">
            <a href="#join" className={`${row} hover:bg-surface-raised`} data-play-door="join">
              <span className="font-heading text-lg font-semibold text-fg-primary">{f.liveTitle} ↓</span>
              <span className="text-sm text-fg-secondary">{f.liveLead}</span>
            </a>
          </li>
        </ul>
        {dbConfigured() && <YourChallenges t={t} locale={locale} subjects={challengeSubjects} />}
        <section id="join" aria-labelledby="play-join" className="mt-10 scroll-mt-20">
          <h2 id="play-join" className="mb-1 font-heading text-xl font-semibold text-fg-primary">
            {f.liveTitle}
          </h2>
          <p className="mb-4 max-w-measure text-base text-fg-secondary">{t.joinLead}</p>
          {room}
        </section>
        {more}
        {privacy}
      </div>
    </Shell>
  );
}
