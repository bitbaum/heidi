import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ASSISTANT_NAME } from "@/lib/config/site";
import { pageMetadata } from "@/lib/config/seo";
import { courseName } from "@/lib/course/choice";
import { courseById, offered } from "@/lib/course/registry";
import { pageCourseData } from "@/lib/course/request";
import { examById } from "@/lib/exams/exams";
import { EXAM_LEVELS } from "@/lib/exams/exam";
import { countsLine, examPaths, examScenes, examWords, levelRange, partRows, resultLines } from "@/lib/exams/view";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { textIn } from "@/lib/i18n/hand-written";
import { momentById } from "@/lib/situations/moments";
import { CourseRowLink } from "../../_components/course/course-row-link";
import { RowList } from "../../_components/shared/rows";
import { SectionHeading } from "../../_components/shared/section-heading";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";

type Params = { params: Promise<{ locale: string; exam: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale: raw, exam: id } = await params;
  const exam = examById(id);
  if (!exam) return pageMetadata(raw, null, { noindex: true });
  const t = examWords(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, `exams/${exam.id}`, { title: `${exam.name} ${levelRange(exam.levels)}`, description: `${countsLine(exam, t).text}. ${t.practiseLead}` });
}

/** One exam: whether it counts, what happens in it, and the conversations that prepare for its speaking part. */
export default async function ExamPage({ params, searchParams }: Params) {
  const { locale: raw, exam: id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const exam = examById(id);
  if (!exam) notFound();
  const t = examWords(locale);
  // The course to practise in: the one asked for, the reader's own if it prepares for this exam, or the first that does.
  const asked = (await searchParams).course;
  const own = (await pageCourseData()).course.id;
  const open = exam.courses.filter((c) => offered(courseById(c)!));
  const course = open.find((c) => c === asked) ?? open.find((c) => c === own) ?? open[0];
  const counts = countsLine(exam, t);
  const levels = EXAM_LEVELS.filter((level) => exam.parts?.[level]);
  const paths = course ? examPaths(exam, course) : [];
  const scenes = course ? examScenes(exam, course) : [];
  const facts = [...(exam.modular ? [t.modular] : []), ...(exam.unlimited ? [t.unlimited] : [])];
  // One mark for every level: said once, not under each.
  const shared = exam.result && "kind" in exam.result ? resultLines(exam, undefined, t) : [];

  return (
    <Shell>
      <div className="pt-6" data-page-back>
        <Link href={href(locale, "exams")} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
          ← {t.title}
        </Link>
      </div>
      <PageHeader eyebrow={exam.provider} title={`${exam.name} ${levelRange(exam.levels)}`}>
        <p className="mb-0 mt-0 max-w-measure text-lead leading-relaxed text-fg-primary" data-exam-counts={counts.ok}>
          <span aria-hidden="true">{counts.ok ? "✓" : "✕"}</span> {counts.text}
        </p>
      </PageHeader>

      {course && (paths.length > 0 || scenes.length > 0) && (
        <Section>
          <SectionHeading title={t.practise} lead={t.practiseLead} />
          <RowList className="mt-6" data-exam-practice>
            {paths.map((path) => {
              const title = textIn(path.title, locale, locale === "gsw" ? "de" : "en");
              return <CourseRowLink key={path.id} course={course} href={`${href(locale, "practice")}/path?path=${path.id}`} title={title.text} lang={title.lang} body={t.pathCta} meta={courseName(courseById(course)!, locale)} />;
            })}
            {scenes.map((scene) => {
              const words = momentById(scene)?.words[locale];
              return words ? <CourseRowLink key={scene} course={course} href={`${href(locale, "situations")}/${scene}`} title={words.title} body={words.scene} /> : null;
            })}
          </RowList>
        </Section>
      )}

      <Section>
        <SectionHeading title={t.parts} />
        {[...shared, ...facts].length > 0 && (
          <ul className="mb-0 mt-4 flex max-w-measure list-none flex-col gap-1 p-0 text-base leading-relaxed text-fg-secondary">
            {[...shared, ...facts].map((line) => <li key={line}>{line}</li>)}
          </ul>
        )}
        {levels.map((level) => (
          <section key={level} className="mt-8" aria-labelledby={`level-${level}`}>
            {levels.length > 1 || exam.levels.length > 1 ? <h3 id={`level-${level}`} className="m-0 font-heading text-lg font-semibold text-fg-primary">{t.levelLabel} {level}</h3> : null}
            <ul className="m-0 mt-2 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
              {partRows(exam.parts![level]!, t).map((part) => (
                <li key={part.skills} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
                  <span className="text-base font-medium text-fg-primary">{part.skills}</span>
                  <span className="text-base text-fg-secondary">{[part.minutes, part.partner ? t.partner : undefined].filter(Boolean).join(" · ")}</span>
                  {part.tasks.length > 0 && <span className="w-full text-base leading-relaxed text-fg-secondary">{part.tasks.join(", ")}</span>}
                </li>
              ))}
            </ul>
            {shared.length === 0 && resultLines(exam, level, t).map((line) => <p key={line} className="mb-0 mt-2 text-base text-fg-secondary">{line}</p>)}
          </section>
        ))}
        {levels.length === 0 && <p className="mb-0 mt-4 text-base leading-relaxed text-fg-secondary">{t.noFigures}</p>}
        <a href={exam.source.url} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
          {t.provider} <span aria-hidden="true" className="ml-1">↗</span>
        </a>
        <p className="mb-0 mt-3 max-w-measure text-sm leading-relaxed text-fg-muted">{fill(t.independent, { brand: ASSISTANT_NAME })}</p>
      </Section>
    </Shell>
  );
}
