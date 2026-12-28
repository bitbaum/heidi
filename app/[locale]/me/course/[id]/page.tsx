import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { auth, authEnabled } from "@/lib/auth";
import { db, dbConfigured } from "@/lib/db";
import { pageMetadata } from "@/lib/config/seo";
import { courseById } from "@/lib/course/registry";
import { courseName } from "@/lib/course/choice";
import { courseLinks } from "@/lib/domain/orgs/course-links";
import { readTeamWeek } from "@/lib/domain/orgs/team-week";
import { matchView, teamMatches } from "@/lib/domain/orgs/team-match";
import { askVoice, isHelps } from "@/lib/domain/orgs/voice";
import { isUuid } from "@/lib/http/ids";
import { getDictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import { orgWords } from "@/lib/i18n/dictionaries/org-course";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, LOCALE_TAGS, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { TeamWeek } from "../../../_components/organisations/team-week";
import { TeamPlay } from "../../../_components/organisations/team-match";
import { startTeamMatchAction } from "../../../_components/organisations/team-match-actions";
import { TeamVoiceForm } from "../../../_components/organisations/team-voice";
import { CourseCard } from "../../../_components/organisations/course-card";
import { PageHeader, Shell } from "../../../_components/shell/page-shell";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, null, { title: orgWords(locale).course.eyebrow, noindex: true });
}

/**
 * «Your course»: the page of a person whose organisation gave them a seat
 * (`lib/domain/orgs/journey.ts`). The link in the lead's messages is this
 * page, so somebody who is signed out signs in and comes back to it.
 */
export default async function MyCoursePage({ params }: Params) {
  const { locale: raw, id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  if (!isUuid(id) || !dbConfigured() || !authEnabled) notFound();
  const here = href(locale, `me/course/${id}`);
  const session = await auth();
  if (!session?.actorId) redirect(`${href(locale, "sign-in")}?next=${encodeURIComponent(here)}`);
  const { orgs } = await import("@/lib/domain/orgs/store");
  const org = await orgs.asMember(id, session.actorId);
  if (!org) {
    // The person who runs it lands on their own page, not on a 404.
    if (await orgs.asAdmin(id, session.actorId)) redirect(href(locale, `org/${id}`));
    notFound();
  }
  const { myCourses } = await import("@/lib/domain/orgs/my-course");
  const [courses, ends, voice, week, match] = await Promise.all([myCourses(org, session.actorId), orgs.seatEnds(id), orgs.voiceOf(id, session.actorId), readTeamWeek(db, org), teamMatches.latestOf(id)]);
  const game = match ? await matchView(teamMatches, match, { side: id, actorId: session.actorId }) : null;
  const dict = getDictionary(locale);
  const w = orgWords(locale).course;
  const sector = dict.situations.domains[org.sector as keyof typeof dict.situations.domains]?.title;
  const end = ends.get(session.actorId);

  async function answer(form: FormData) {
    "use server";
    const who = await auth();
    const helps = form.get("helps");
    if (!who?.actorId || !isHelps(helps)) return;
    const { orgs: store } = await import("@/lib/domain/orgs/store");
    await store.setVoice(id, who.actorId, { helps, goesOn: form.get("goesOn") === "1" });
    revalidatePath(here);
  }

  return (
    <Shell>
      <PageHeader eyebrow={w.eyebrow} title={sector ?? w.eyebrow} lead={[org.name, end ? fill(w.access, { date: formatDate(end.toISOString(), locale) }) : ""].filter(Boolean).join(" · ")} />
      <div className="flex max-w-4xl flex-col gap-14 pb-16 pt-6 md:pt-10">
        {courses.map((c) => (
          <CourseCard
            key={c.course}
            data={{ ...c, name: courseName(courseById(c.course)!, locale) }}
            links={courseLinks(locale, org, c.course, here)}
            w={w}
            dict={dict}
            date={(iso) => formatDate(iso, locale)}
            titled={courses.length > 1}
          />
        ))}
        {week && <TeamWeek week={week} w={orgWords(locale).week} />}
        <TeamPlay
          view={game}
          w={orgWords(locale).match}
          number={(x) => new Intl.NumberFormat(LOCALE_TAGS[locale], { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(x)}
          date={(iso) => formatDate(iso, locale)}
          matchHref={match ? href(locale, `play/team/${match.challengeId}`) : null}
          liveHref={`${href(locale, "play/host")}?subject=${encodeURIComponent(`area:${org.sector}`)}`}
          start={startTeamMatchAction.bind(null, id, locale)}
        />
        {voice && askVoice(org.joinedAt) && <TeamVoiceForm action={answer} given={voice} w={orgWords(locale).voice} />}
        {courses.every((c) => !c.saved) && <p className="m-0 max-w-measure text-sm leading-relaxed text-fg-muted" data-course-unsaved>{w.device}</p>}
      </div>
    </Shell>
  );
}
