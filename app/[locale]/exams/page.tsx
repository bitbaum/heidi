import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import { courseName } from "@/lib/course/choice";
import { courseById } from "@/lib/course/registry";
import { pageCourseData } from "@/lib/course/request";
import { countsLine, examCourses, examWords, levelRange } from "@/lib/exams/view";
import { EXAMS } from "@/lib/exams/exams";
import { EDITION, REQUIREMENTS } from "@/lib/exams/recognition";
import { fill } from "@/lib/i18n/fill";
import { formatDate } from "@/lib/i18n/dates";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { SectionHeading } from "../_components/shared/section-heading";
import { RowLink, RowList } from "../_components/shared/rows";
import { PageHeader, Section, Shell } from "../_components/shell/page-shell";

const LINK = "underline underline-offset-4 hover:text-fg-primary";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const t = examWords(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "exams", { title: t.title, description: t.lead });
}

/**
 * WHAT YOU NEED IT FOR, then the exams. Somebody who says «I need B1» has a
 * reason with a law behind it, and the commonest expensive mistake is the
 * wrong certificate: so the page starts with the purpose and says on every
 * row whether the exam counts. Facts only, each with its source
 * (`lib/exams/`); the practice is one tap further.
 */
export default async function ExamsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const t = examWords(locale);
  const own = (await pageCourseData()).course.id;
  const base = href(locale, "exams");
  return (
    <Shell>
      <PageHeader title={t.title} lead={t.lead} />
      <Section>
        <SectionHeading title={t.need} />
        <ul className="m-0 mt-6 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0" data-exam-needs>
          {REQUIREMENTS.map((need) => (
            <li key={need.id} className="grid grid-cols-safe gap-1 py-4 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] sm:gap-6">
              <h3 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{t.req[need.id]}</h3>
              <div className="min-w-0">
                <p className="m-0 text-base font-medium text-fg-primary">
                  {[fill(t.spoken, { level: need.spoken }), ...(need.written ? [fill(t.written, { level: need.written })] : [])].join(" · ")}
                </p>
                <p className="mb-0 mt-1 text-base leading-relaxed text-fg-secondary">{need.language === "place" ? t.place : t.national}</p>
                <a href={need.url} target="_blank" rel="noopener noreferrer" className={`mt-1 inline-flex min-h-11 items-center text-sm text-fg-secondary ${LINK}`}>
                  {fill(t.byLaw, { article: need.article })}
                </a>
              </div>
            </li>
          ))}
        </ul>
        <RowList className="mt-8">
          <RowLink href={`${base}/citizenship`} title={t.cit.title} body={t.cit.lead} />
        </RowList>
      </Section>
      {examCourses(own).map((course) => (
        <Section key={course}>
          <SectionHeading title={courseName(courseById(course)!, locale)} />
          <RowList className="mt-6">
            {EXAMS.filter((exam) => exam.courses.includes(course)).map((exam) => {
              const counts = countsLine(exam, t);
              return (
                <RowLink
                  key={exam.id}
                  href={`${base}/${exam.id}${exam.courses.length > 1 ? `?course=${course}` : ""}`}
                  title={exam.name}
                  body={`${counts.ok ? "✓" : "✕"} ${counts.text}`}
                  meta={`${exam.provider} · ${levelRange(exam.levels)}`}
                />
              );
            })}
          </RowList>
        </Section>
      ))}
      <Section>
        <p className="m-0 max-w-measure text-base leading-relaxed text-fg-secondary" data-exam-edition>
          <a href={EDITION.url} target="_blank" rel="noopener noreferrer" className={LINK}>{fill(t.edition, { date: formatDate(EDITION.date, locale) })}</a>
        </p>
      </Section>
    </Shell>
  );
}
