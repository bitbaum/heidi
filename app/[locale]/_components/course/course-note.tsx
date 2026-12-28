import { explainedTo } from "@/lib/course/choice";
import type { CourseId } from "@/lib/course/registry";
import { fill } from "@/lib/i18n/fill";
import { LOCALE_NAMES, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { LanguageLink } from "../shell/language-link";

/**
 * A COURSE THAT IS NOT WRITTEN IN THE READER'S LANGUAGE SAYS SO, and offers
 * the way out: the same page in a language the course is written in.
 *
 * Nothing is drawn for a course that is: the site's language is then the
 * language of the meanings, the goals and the rules, and there is nothing to
 * explain (`course/read-in.ts`). Before this a Russian reader of the English
 * course found German translations between Russian buttons and no line that
 * said why, and an Italian reader of the French course found English.
 */
export function CourseNote({
  locale,
  course,
  t,
  className = "",
}: {
  locale: Locale;
  course: CourseId;
  t: { notYours: string; explainedIn: string; readIn: string };
  className?: string;
}) {
  const explained = explainedTo(course, locale);
  if (explained.own) return null;
  const others = explained.written.filter(isLocale);
  return (
    <div className={`max-w-measure rounded-control border border-border-subtle bg-surface-sunk px-4 py-3 text-sm leading-relaxed text-fg-secondary ${className}`} data-course-note>
      <p className="mb-0">
        {/* A reader of the German site learning German from zero is not waiting for a German explanation. */}
        {explained.taught ? "" : `${t.notYours} `}
        {fill(t.explainedIn, { language: explained.language })}.
      </p>
      {others.length > 0 && (
        <p className="mb-0 mt-1 flex flex-wrap items-center gap-x-4">
          <span>{t.readIn}</span>
          {others.map((l) => (
            <LanguageLink
              key={l}
              language={l}
              keepPage
              href={href(l, "")}
              hrefLang={l}
              lang={l}
              className="inline-flex min-h-11 items-center font-medium text-link underline underline-offset-4 hover:text-accent"
            >
              {LOCALE_NAMES[l]}
            </LanguageLink>
          ))}
        </p>
      )}
    </div>
  );
}
