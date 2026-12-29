"use client";

import { explainedLine, switchCourse, type CourseOption } from "@/lib/course/choice";
import type { CourseId } from "@/lib/course/registry";

/** Course choices inside the shared language disclosure. */
export function CourseSection({ current, courses, t }: { current: CourseId; courses: readonly CourseOption[]; t: { choose: string; preview: string; explainedIn: string; fromStart: string } }) {
  return (
    <div className="min-w-0" data-course-section>
      <p className="mb-1 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.choose}</p>
      <CourseList current={current} courses={courses} preview={t.preview} words={t} onSame={() => undefined} className="-mx-3" />
    </div>
  );
}

/** The disclosure's chevron: down when closed, up when open. */
export function Chevron({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d={open ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} />
    </svg>
  );
}

/**
 * The courses to choose from, the current one marked. Another course loads the
 * page again in it (`switchCourse`); the current one only closes the list.
 * A course that is not written in the reader's language says under its name
 * which language it is explained in (`course/read-in.ts`).
 */
export function CourseList({
  current,
  courses,
  preview,
  words,
  onSame,
  className = "",
}: {
  current: CourseId;
  courses: readonly CourseOption[];
  preview: string;
  /** The words of `explainedLine`, for a course that comes in another language than the site's. */
  words: { explainedIn: string; fromStart: string };
  onSame: () => void;
  className?: string;
}) {
  return (
    <ul className={className}>
      {courses.map((course) => {
        const active = course.id === current;
        return (
          <li key={course.id}>
            <button
              type="button"
              aria-current={active ? "true" : undefined}
              onClick={() => (active ? onSame() : switchCourse(course.id))}
              className={`flex min-h-11 w-full items-center justify-between gap-3 px-3 py-1.5 text-left text-sm transition-colors ${
                active ? "bg-surface-sunk font-medium text-fg-primary" : "text-fg-secondary hover:bg-surface-sunk hover:text-fg-primary"
              }`}
            >
              <span className="min-w-0">
                <span className="block wrap-anywhere">{course.name}</span>
                {!course.explained.own && (
                  <span className="block text-xs font-normal text-fg-muted" data-course-explained>
                    {explainedLine(course.explained, words)}
                  </span>
                )}
              </span>
              {course.preview && <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">{preview}</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
