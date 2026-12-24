"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useStorageReady } from "@/lib/browser/store";
import { courseAskAllowed } from "@/lib/course/ask";
import { courseCookieOf, hasChosen, readChoice, rememberCourse, switchCourse, withPrimary, writeChoice, type CourseOption } from "@/lib/course/choice";
import type { CourseId } from "@/lib/course/registry";
import { ModalSheet } from "../shared/modal-sheet";

/**
 * «Which language do you want to learn?», asked ONCE per device (A06).
 *
 * Drawn by the layout only with `HEIDI_MULTI_COURSE` on and more than one
 * course offered, and opened only on a learning page (`courseAskAllowed`):
 * never over a sign-up form, a legal page or a shared phrase. A device that
 * has ever chosen (`hasChosen`) is never asked again; closing the sheet keeps
 * the course the page is in, and counts as the answer. Another course loads
 * the page again in it (`switchCourse`).
 */
export function CourseAsk({
  current,
  courses,
  signedIn,
  t,
}: {
  current: CourseId;
  courses: readonly CourseOption[];
  /** Signed in, the home page is the learner's own and may ask; signed out it is the public home. */
  signedIn: boolean;
  t: { ask: string; askBody: string; preview: string; close: string };
}) {
  const ready = useStorageReady();
  const pathname = usePathname();
  const [answered, setAnswered] = useState(false);
  if (!ready || answered || courses.length < 2 || !courseAskAllowed(pathname, signedIn, courseCookieOf(document.cookie)) || hasChosen(window.localStorage)) return null;

  const choose = (course: CourseId) => {
    if (course !== current) return switchCourse(course);
    writeChoice(window.localStorage, withPrimary(readChoice(window.localStorage), course));
    rememberCourse(course);
    setAnswered(true);
  };

  return (
    <ModalSheet title={t.ask} closeLabel={t.close} onClose={() => choose(current)}>
      <p className="mb-4 max-w-measure text-base leading-relaxed text-fg-secondary">{t.askBody}</p>
      <ul className="grid gap-2" data-course-ask>
        {courses.map((course) => (
          <li key={course.id}>
            <button
              type="button"
              onClick={() => choose(course.id)}
              className="choice flex min-h-12 w-full items-center justify-between gap-3 px-4 text-left text-base font-medium text-fg-primary"
            >
              <span className="min-w-0 wrap-anywhere">{course.name}</span>
              {course.preview && <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.preview}</span>}
            </button>
          </li>
        ))}
      </ul>
    </ModalSheet>
  );
}
