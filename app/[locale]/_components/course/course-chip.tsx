"use client";

import { usePathname } from "next/navigation";
import { SiteLocales } from "@bitbaum/sitekit/react";
import { LOCALE_NAMES, type Locale } from "@/lib/i18n/locales";
import { localeLinks, rememberLanguage } from "../shell/language-link";
import { useState } from "react";
import { switchCourse, type CourseOption } from "@/lib/course/choice";
import type { CourseId } from "@/lib/course/registry";
import { fill } from "@/lib/i18n/fill";
import { ModalSheet } from "../shared/modal-sheet";
import { CourseChoices } from "./course-choices";
import { Chevron } from "./course-switcher";

/**
 * WHAT YOU ARE LEARNING, at the top of the phone's five main screens, and
 * of the same screens in a laptop-wide window (`PhoneTop`).
 *
 * Below 48rem a page of the app has no site header (`lib/phone/frame.ts`),
 * and the header was the only place that named the course. A learner on a
 * phone could not see whether they were in Zurich German, Standard German,
 * French or English, and the way to another course was three taps down in
 * Settings. Since the site teaches four languages that is the first thing a
 * screen has to say (owner, 2026-12-28: «we need to know if I'm learning
 * English or Hochdeutsch or Swiss German»).
 *
 * The sheet holds both language choices directly for app screens where the
 * masthead is hidden. It uses the same link and persistence rules as the menu.
 */
export function CourseChip({
  current,
  courses,
  locale,
  languageLabel,
  asked = false,
  t,
}: {
  current: CourseId;
  courses: readonly CourseOption[];
  locale: Locale;
  languageLabel: string;
  /** The front page is asking which language to learn (`FrontDoor`): it names no course above the question, only the page's own language. */
  asked?: boolean;
  t: { menuLabel: string; choose: string; preview: string; close: string; rule: string; explainedIn: string; fromStart: string; askBody: string };
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const here = courses.find((c) => c.id === current);
  if (!here) return null;
  // The front page is the locale alone: `/en`.
  const asking = asked && pathname.split("/").filter(Boolean).length <= 1;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={asking ? languageLabel : fill(t.menuLabel, { course: here.name })}
        className="inline-flex h-11 max-w-full items-center gap-1 px-4 text-sm font-medium text-fg-primary lg:px-0"
        data-course-chip
      >
        <span className="min-w-0 wrap-anywhere">{asking ? languageLabel : fill(t.menuLabel, { course: here.short })}</span>
        <Chevron open={false} />
      </button>
      {open && (
        <ModalSheet title={t.choose} closeLabel={t.close} onClose={() => setOpen(false)}>
          <p className="mb-4 max-w-measure text-base leading-relaxed text-fg-secondary">{fill(t.rule, { language: LOCALE_NAMES[locale] })}</p>
          <CourseChoices name="sheet" courses={courses} current={current} onChoose={(course) => (course === current ? setOpen(false) : switchCourse(course))} t={t} />
          <p className="mb-0 mt-4 max-w-measure text-sm leading-relaxed text-fg-secondary">{t.askBody}</p>
          <div className="mt-4 border-t border-border-subtle pt-4">
            <p className="mb-2 text-sm font-semibold">{languageLabel}</p>
            <SiteLocales
              locales={localeLinks(pathname, locale)}
              label={languageLabel}
              onChoose={(chosen) => rememberLanguage(chosen.hreflang)}
              currentStyle="filled"
            />
          </div>
        </ModalSheet>
      )}
    </>
  );
}
