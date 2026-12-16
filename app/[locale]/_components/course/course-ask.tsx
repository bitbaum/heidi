"use client";

import { useState } from "react";
import { useStorageReady } from "@/lib/browser/store";
import { hasChosen, readChoice, rememberCourse, switchCourse, withPrimary, writeChoice, type CourseOption } from "@/lib/course/choice";
import type { CourseId } from "@/lib/course/registry";
import { ModalSheet } from "../shared/modal-sheet";

/**
 * «Which language do you want to learn?», asked ONCE per device (A06).
 *
 * Drawn by the layout only with `HEIDI_MULTI_COURSE` on and more than one
 * course offered. A device that has ever chosen (`hasChosen`) is never asked
 * again; closing the sheet keeps the course the page is in, and counts as the
 * answer. Another course loads the page again in it (`switchCourse`).
 */
export function CourseAsk({
  current,
  courses,
  t,
}: {
  current: CourseId;
  courses: readonly CourseOption[];
  t: { ask: string; askBody: string; preview: string; close: string };
}) {
  const ready = useStorageReady();
  const [answered, setAnswered] = useState(false);
  if (!ready || answered || courses.length < 2 || hasChosen(window.localStorage)) return null;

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
