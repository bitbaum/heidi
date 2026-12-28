import type { Metadata } from "next";
import Link from "next/link";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import { pageMetadata } from "@/lib/config/seo";
import { dbConfigured } from "@/lib/db";
import { run } from "@/lib/db/run";
import { parseSubject, scopeOf } from "@/lib/domain/play/subject";
import { pageDictionary } from "@/lib/course/request";
import { courseData } from "@/lib/course/data";
import { unwrittenIn } from "@/lib/course/read-in";
import { courseDictionary } from "@/lib/course/words";
import { CourseProvider } from "../../../_components/course/course-provider";
import { LessonRolePlay } from "../../../_components/profile/lesson-role-play";
import { isChallengeId } from "@/lib/domain/play/challenge";
import { challengeBoard, challengeToPlay } from "@/lib/domain/play/service";
import { currentName } from "@/lib/domain/play/who";
import { auth, authEnabled } from "@/lib/auth";
import { matchOver, sideOf, teamMatches } from "@/lib/domain/orgs/team-match";
import { orgWords } from "@/lib/i18n/dictionaries/org-course";
import { PageHeader, Shell } from "../../../_components/shell/page-shell";
import { exerciseWords } from "../../../_components/exercises/words-of";
import { ChallengePlay } from "../../../_components/play/challenge-play";
import { subjectLabel } from "../../subjects";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  // A link passed between people, not a page to find.
  return pageMetadata(raw, null, { title: dict.play.challengeTitle, description: dict.play.challengeLead, noindex: true });
}

/** The challenge and its board, read once at the time of the request. */
async function load(id: string) {
  if (!dbConfigured() || !isChallengeId(id)) return { challenge: null, board: [] };
  const now = Date.now();
  const challenge = await challengeToPlay(run, id, now).catch(() => null);
  const board = challenge ? ((await challengeBoard(run, id, now).catch(() => null)) ?? []) : [];
  return { challenge, board };
}

/**
 * A TEAM GAME's questions (`orgs/team-match.ts`): where its page is, and
 * whether this go will count for a team. Null for an ordinary challenge.
 */
async function teamOf(id: string, locale: Locale) {
  const match = await teamMatches.read(id).catch(() => null);
  if (!match) return null;
  const w = orgWords(locale).match;
  const actorId = authEnabled ? ((await auth())?.actorId ?? null) : null;
  const { orgs } = await import("@/lib/domain/orgs/store");
  const mine = actorId ? await orgs.of(actorId) : [];
  const side = mine.find((o) => o.id === sideOf(match, mine));
  const counts = Boolean(actorId && side) && !matchOver(match, new Date()) && !(await teamMatches.playOf(id, actorId!));
  return { title: w.title, back: href(locale, `play/team/${id}`), label: w.back, note: counts ? fill(w.counted, { team: side!.name }) : w.notCounted };
}

/**
 * A challenge somebody sent: the same ten questions for everybody who opens
 * the link, then the board. Gone after thirty days, and then the page says so
 * and offers to make a new one.
 */
export default async function ChallengePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw, id } = await params;
  // `?solo=1`: a round from «Play now» (`solo-start.tsx`), straight to the first question.
  const solo = (await searchParams).solo === "1";
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const { challenge, board } = await load(id);

  if (!challenge || challenge.questions.length === 0) {
    const dict = await pageDictionary(locale);
    const t = dict.play;
    return (
      <Shell>
        <PageHeader eyebrow={t.title} title={t.challengeTitle} lead={t.challengeGone} />
        <div className="flex flex-wrap gap-x-6 gap-y-2 pb-12">
          <Link href={href(locale, "play/new")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {t.challengeNew}
          </Link>
          <Link href={href(locale, "practice")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {t.practiseOn}
          </Link>
        </div>
      </Shell>
    );
  }

  // The course the challenge was made in, whatever course this reader's pages
  // are in: its questions, its scene titles and its language tags (A06).
  const course = courseData(challenge.course);
  const dict = courseDictionary(locale, course.course, course.situations);
  const t = dict.play;
  const subject = subjectLabel(dict, challenge.subject);
  const topic = parseSubject(challenge.subject, course.domains);
  const team = await teamOf(challenge.id, locale);
  const rolePlay = !team && topic?.kind === "scene" ? course.guided.rolePlays[topic.id] : undefined;
  return (
    <Shell>
      <PageHeader eyebrow={team ? team.title : challenge.format === "listen" ? dict.learning.listen.eyebrow : t.title} title={team ? subject : fill(solo ? t.front.soloOn : t.challengeOn, { subject })} />
      <div className="max-w-2xl pb-12">
        {challenge.format === "listen" && <p className="mb-6 max-w-measure text-base leading-relaxed text-fg-secondary" data-challenge-listen>{dict.learning.listen.intro}</p>}
        {rolePlay && <LessonRolePlay locale={locale} prompt={rolePlay} other={unwrittenIn(course.course.id, locale)} t={dict.learning.path} />}
        <CourseProvider course={course.course.id}>
          <ChallengePlay
            id={challenge.id}
            questions={challenge.questions}
            subject={subject}
            board={board}
            words={exerciseWords(dict, locale)}
            t={t}
            lt={dict.learning.play}
            subjectKey={challenge.subject}
            ownScope={topic ? scopeOf(topic, course) : undefined}
            format={challenge.format}
            micT={dict.chat}
            locale={locale}
            signedInAs={await currentName()}
            cues={challenge.cues}
            listenT={dict.learning.listen}
            voiceT={dict.situationRun.turnLoop}
            solo={!team && solo && challenge.format === "read"}
            team={team ?? undefined}
          />
        </CourseProvider>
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
