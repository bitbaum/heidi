import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth, authEnabled } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { pageMetadata } from "@/lib/config/seo";
import { courseById } from "@/lib/course/registry";
import { courseName } from "@/lib/course/choice";
import { isUuid } from "@/lib/http/ids";
import { getDictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import { orgWords } from "@/lib/i18n/dictionaries/org-course";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { PrintButton } from "../../../../_components/groups/print-button";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ course?: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, null, { title: orgWords(locale).paper.title, noindex: true });
}

/**
 * The sheet a person prints when their course is done: their name, the
 * course, the days and the situations that hold. It is theirs: only they can
 * open it, and the lead is not told. No check result and no language level
 * on it, because it would be read as a certificate and is none.
 */
export default async function CourseConfirmation({ params, searchParams }: Params) {
  const { locale: raw, id } = await params;
  const { course: asked } = await searchParams;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  if (!isUuid(id) || !dbConfigured() || !authEnabled) notFound();
  const back = href(locale, `me/course/${id}`);
  const session = await auth();
  if (!session?.actorId) redirect(`${href(locale, "sign-in")}?next=${encodeURIComponent(back)}`);
  const { orgs } = await import("@/lib/domain/orgs/store");
  const org = await orgs.asMember(id, session.actorId);
  if (!org) notFound();
  const { myCourses } = await import("@/lib/domain/orgs/my-course");
  const done = (await myCourses(org, session.actorId)).find((c) => c.course === asked);
  if (!done || done.path.step !== "done") redirect(back);

  const dict = getDictionary(locale);
  const { paper: w, course: c } = orgWords(locale);
  const sector = dict.situations.domains[org.sector as keyof typeof dict.situations.domains]?.title;
  const name = courseName(courseById(done.course)!, locale);
  const held = done.scenes.filter((s) => s.standing === "steady" || s.standing === "sure");
  const from = done.before && done.before.takenAt < org.joinedAt ? done.before.takenAt : org.joinedAt;
  const until = done.after?.takenAt ?? new Date().toISOString();

  return (
    <div className="mx-auto w-full max-w-[46rem] px-5 py-10 sm:px-8 print:max-w-none print:p-0">
      <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3 print:hidden">
        <PrintButton label={w.print} />
        <Link href={back} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">← {c.back}</Link>
      </div>
      <article data-brief data-course-confirmation className="flex flex-col gap-6 border border-border-strong p-6 sm:p-10 print:border-0 print:p-0">
        <h1 className="m-0 font-heading text-3xl font-semibold leading-tight tracking-display text-fg-primary">{w.title}</h1>
        <p className="m-0 text-lead leading-relaxed text-fg-primary" data-print="lead">{fill(w.body, { name: org.displayName, course: sector ? `${name}: ${sector}` : name })}</p>
        <p className="m-0 text-base text-fg-secondary">
          {fill(w.by, { org: org.name })}
          <br />
          {fill(w.span, { from: formatDate(from, locale), to: formatDate(until, locale) })}
        </p>
        <section>
          <h2 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{w.did}</h2>
          <ul className="m-0 mt-2 flex list-disc flex-col gap-1 pl-5 text-base text-fg-secondary">
            {held.map((s) => <li key={s.id}>{dict.situations.scenes[s.id as keyof typeof dict.situations.scenes]?.title ?? s.id}</li>)}
          </ul>
        </section>
        <p className="m-0 border-t border-border-subtle pt-4 text-sm leading-relaxed text-fg-muted" data-print="small">{w.note}</p>
      </article>
    </div>
  );
}
