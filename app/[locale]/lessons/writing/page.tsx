import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { WRITING_LESSONS } from "@/lib/domain/lessons/writing";
import { writingPoolFor } from "@/lib/domain/lessons/writing-published";
import { PageHeader, Shell } from "../../_components/shell/page-shell";
import { PassedMark } from "../../_components/lessons/passed-mark";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: dict.writing.title, description: dict.writing.lead });
}

/** The writing path (`lib/domain/lessons/writing.ts`): its lessons in order, each with its ✓ once passed. */
export default async function WritingPathPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.writing;
  const course = await pageCourseData();
  const lessons = WRITING_LESSONS.filter((l) => writingPoolFor(l.id, course).length > 0);
  // A course whose pack has no written conventions has no writing path, and
  // nothing links here from it (`practice/page.tsx`): an honest 404, not a
  // heading over an empty list.
  if (lessons.length === 0) notFound();
  return (
    <Shell>
      <PageHeader eyebrow={dict.lesson.kicker} title={t.title} lead={t.lead} />
      <ol className="m-0 max-w-measure list-none divide-y divide-border-subtle border-y border-border-subtle p-0" data-writing-path>
        {lessons.map((l, i) => (
          <li key={l.id} className="py-4">
            <h2 className="mb-1 font-heading text-lg font-semibold text-fg-primary">
              {dict.lesson.kicker} {i + 1} · {t.lessons[l.id as keyof typeof t.lessons]}
              <PassedMark lesson={l.id} label={dict.lesson.passedMark} />
            </h2>
            <Link href={`${href(locale, "lessons")}/writing/${l.id}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
              {t.open}
            </Link>
          </li>
        ))}
      </ol>
    </Shell>
  );
}
