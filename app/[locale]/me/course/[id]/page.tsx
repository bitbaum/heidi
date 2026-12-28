import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { auth, authEnabled } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { pageMetadata } from "@/lib/config/seo";
import { courseById } from "@/lib/course/registry";
import { courseName } from "@/lib/course/choice";
import { runPath } from "@/lib/domain/progress/links";
import { isUuid } from "@/lib/http/ids";
import { getDictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import { orgWords } from "@/lib/i18n/dictionaries/org-course";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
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
  const [courses, ends] = await Promise.all([myCourses(org, session.actorId), orgs.seatEnds(id)]);
  const dict = getDictionary(locale);
  const w = orgWords(locale).course;
  const sector = dict.situations.domains[org.sector as keyof typeof dict.situations.domains]?.title;
  const end = ends.get(session.actorId);

  return (
    <Shell>
      <PageHeader eyebrow={w.eyebrow} title={sector ?? w.eyebrow} lead={[org.name, end ? fill(w.access, { date: formatDate(end.toISOString(), locale) }) : ""].filter(Boolean).join(" · ")} />
      <div className="flex max-w-4xl flex-col gap-14 pb-16 pt-6 md:pt-10">
        {courses.map((c) => (
          <CourseCard
            key={c.course}
            data={{ ...c, name: courseName(courseById(c.course)!, locale) }}
            links={{ check: href(locale, `check/${org.sector}`), scene: (scene) => runPath(locale, scene, here), confirmation: `${here}/confirmation?course=${encodeURIComponent(c.course)}` }}
            w={w}
            dict={dict}
            date={(iso) => formatDate(iso, locale)}
            titled={courses.length > 1}
          />
        ))}
        {courses.every((c) => !c.saved) && <p className="m-0 max-w-measure text-sm leading-relaxed text-fg-muted" data-course-unsaved>{w.device}</p>}
      </div>
    </Shell>
  );
}
