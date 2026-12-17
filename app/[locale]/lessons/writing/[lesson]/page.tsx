import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { WRITING_LESSONS, WRITING_PATH } from "@/lib/domain/lessons/writing";
import { writingPoolFor, writingReadingFor } from "@/lib/domain/lessons/writing-published";
import { exerciseWords } from "../../../_components/exercises/words-of";
import { LessonFlow } from "../../../_components/lessons/lesson-flow";
import { WritingReading } from "../../../_components/lessons/writing-reading";
import { PageHeader, Shell } from "../../../_components/shell/page-shell";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export function generateStaticParams() {
  return WRITING_LESSONS.map((l) => ({ lesson: l.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; lesson: string }> }): Promise<Metadata> {
  const { locale: raw, lesson } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  const title = dict.writing.lessons[lesson as keyof typeof dict.writing.lessons] ?? dict.writing.title;
  return pageMetadata(raw, null, { title: `${dict.lesson.kicker}: ${title}`, noindex: true });
}

/**
 * One lesson of the writing path, in the same four steps as a situation's
 * lesson (`LessonFlow`); its reading is the conventions and words it asks,
 * with their sources, and it practises its other questions in place.
 */
export default async function WritingLessonPage({ params }: { params: Promise<{ locale: string; lesson: string }> }) {
  const course = await pageCourseData();
  const { locale: raw, lesson: id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.writing;
  const at = WRITING_LESSONS.findIndex((l) => l.id === id);
  const lesson = WRITING_LESSONS[at];
  const pool = lesson ? writingPoolFor(lesson.id, course) : [];
  if (!lesson || pool.length === 0) notFound();
  const before = at > 0 ? writingPoolFor(WRITING_LESSONS[at - 1]!.id, course) : [];
  const title = (l: string) => t.lessons[l as keyof typeof t.lessons] ?? l;

  return (
    <Shell>
      <PageHeader eyebrow={t.title} title={title(lesson.id)} />
      <LessonFlow
        lesson={lesson.id}
        paths={[{ id: WRITING_PATH, lessons: WRITING_LESSONS.map((l) => ({ id: l.id, title: title(l.id) })), before }]}
        pool={pool}
        reading={<WritingReading points={writingReadingFor(lesson.id, course)} t={t} lang={course.display.bridgeTag} />}
        readLead={t.readLead}
        lessonHref={`${href(locale, "lessons")}/writing/{id}`}
        // A writing lesson has no situation to practise: its own words for the practice step.
        t={{ ...dict.lesson, practiceLead: t.practiceLead, noTest: t.noTest }}
        words={exerciseWords(dict, locale)}
      />
    </Shell>
  );
}
