"use client";

import type { CourseOption } from "@/lib/course/choice";
import type { CourseId } from "@/lib/course/registry";
import { fill } from "@/lib/i18n/fill";

/**
 * The courses as a sheet offers them: a name each, and under a course that is
 * not written in the reader's language, the language it is explained in
 * (`course/read-in.ts`). One list for the first visit's question
 * (`CourseAsk`) and for the phone's course button (`CourseChip`), so the two
 * can never say different things about the same course.
 */
export function CourseChoices({
  name,
  courses,
  current,
  onChoose,
  t,
}: {
  /** Which sheet it stands in: the mark a browser check finds it by. */
  name: "ask" | "sheet";
  courses: readonly CourseOption[];
  /** The course the page is in, marked; the first visit's question marks none. */
  current?: CourseId;
  onChoose: (course: CourseId) => void;
  t: { preview: string; explainedIn: string };
}) {
  return (
    <ul className="grid gap-2" {...(name === "ask" ? { "data-course-ask": "" } : { "data-course-sheet": "" })}>
      {courses.map((course) => (
        <li key={course.id}>
          <button
            type="button"
            aria-current={course.id === current ? "true" : undefined}
            onClick={() => onChoose(course.id)}
            className="choice flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2 text-left text-base font-medium text-fg-primary"
          >
            <span className="min-w-0">
              <span className="block wrap-anywhere">{course.name}</span>
              {!course.explained.own && (
                <span className="block text-sm font-normal text-fg-secondary" data-course-explained>
                  {fill(t.explainedIn, { language: course.explained.language })}
                </span>
              )}
            </span>
            {course.preview && <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.preview}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}
