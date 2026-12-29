"use client";

import Link from "next/link";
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
 * The button says «Course: …» with the short name, as the wide header does
 * (`CourseSwitcher`); its sheet holds BOTH choices a learner has and no
 * third: the course, and the language Heidi speaks to them in, which is the
 * site's. A course that is not written in that language says which one it
 * comes in (`CourseChoices`).
 */
export function CourseChip({
  current,
  courses,
  language,
  settings,
  t,
}: {
  current: CourseId;
  courses: readonly CourseOption[];
  /** The site's language in its own name («Русский»). */
  language: string;
  /** Where the site's language is changed, and what that setting is called. */
  settings: { href: string; label: string };
  t: { menuLabel: string; choose: string; preview: string; close: string; rule: string; explainedIn: string; fromStart: string; askBody: string };
}) {
  const [open, setOpen] = useState(false);
  const here = courses.find((c) => c.id === current);
  if (!here) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={fill(t.menuLabel, { course: here.name })}
        className="inline-flex h-11 max-w-full items-center gap-1 px-4 text-sm font-medium text-fg-primary lg:px-0"
        data-course-chip
      >
        <span className="min-w-0 wrap-anywhere">{fill(t.menuLabel, { course: here.short })}</span>
        <Chevron open={false} />
      </button>
      {open && (
        <ModalSheet title={t.choose} closeLabel={t.close} onClose={() => setOpen(false)}>
          <p className="mb-4 max-w-measure text-base leading-relaxed text-fg-secondary">{fill(t.rule, { language })}</p>
          <CourseChoices name="sheet" courses={courses} current={current} onChoose={(course) => (course === current ? setOpen(false) : switchCourse(course))} t={t} />
          <p className="mb-0 mt-4 max-w-measure text-sm leading-relaxed text-fg-secondary">{t.askBody}</p>
          <p className="mb-0 mt-1">
            <Link
              href={settings.href}
              prefetch={false}
              onClick={() => setOpen(false)}
              className="inline-flex min-h-11 items-center text-sm font-medium text-link underline underline-offset-4 hover:text-accent"
            >
              {settings.label}: {language} →
            </Link>
          </p>
        </ModalSheet>
      )}
    </>
  );
}
