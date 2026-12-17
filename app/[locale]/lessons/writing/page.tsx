import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { WRITING_LESSONS } from "@/lib/domain/lessons/writing";
import { writingPoolFor } from "@/lib/domain/lessons/writing-published";
import { PageHeader, Shell } from "../../_components/shell/page-shell";
import { WritingPathList } from "../../_components/lessons/writing-path-list";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: dict.writing.title, description: dict.writing.lead });
}

/** The writing path (`lib/domain/lessons/writing.ts`): its lessons in order, the next one first to start, each with its ✓ once passed. */
export default async function WritingPathPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.writing;
  const p = dict.learning.path;
  const course = await pageCourseData();
  const lessons = WRITING_LESSONS.filter((l) => writingPoolFor(l.id, course).length > 0);
  // A course whose pack has no written conventions has no writing path, and
  // nothing links here from it (`practice/page.tsx`): an honest 404, not a
  // heading over an empty list.
  if (lessons.length === 0) notFound();
  return (
    <Shell>
      <PageHeader title={t.title} lead={t.lead} />
      <WritingPathList
        lessons={lessons.map((l) => ({ id: l.id, title: t.lessons[l.id as keyof typeof t.lessons], href: `${href(locale, "lessons")}/writing/${l.id}` }))}
        t={{ next: p.next, passed: p.passed, start: p.start, open: p.open, lesson: p.lesson }}
      />
    </Shell>
  );
}
