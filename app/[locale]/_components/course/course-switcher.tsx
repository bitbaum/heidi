"use client";

import { useCallback, useId, useRef, useState } from "react";
import { switchCourse, type CourseOption } from "@/lib/course/choice";
import type { CourseId } from "@/lib/course/registry";
import { fill } from "@/lib/i18n/fill";
import { useDismiss } from "../shared/use-dismiss";

/**
 * Which language the page is teaching, and the others one tap away (A06).
 *
 * Drawn by the header only with `HEIDI_MULTI_COURSE` on and more than one
 * course offered, so a one-course site never shows it. The same plain glyph
 * as the language control beside it: a book, and the course's name where
 * there is room. Choosing loads the page again in that course
 * (`switchCourse`); each course keeps its own progress.
 */
export function CourseSwitcher({
  current,
  courses,
  t,
}: {
  current: CourseId;
  courses: readonly CourseOption[];
  t: { menuLabel: string; choose: string; preview: string };
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useId();
  const dismiss = useCallback(() => setOpen(false), []);
  useDismiss({ open, onDismiss: dismiss, containerRef: root, focusRef: button });
  const name = courses.find((c) => c.id === current)?.name ?? current;

  return (
    <div ref={root}>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={open ? panel : undefined}
        aria-haspopup="true"
        aria-label={fill(t.menuLabel, { course: name })}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-control px-2 text-fg-secondary transition-colors hover:text-fg-primary"
        data-course-switcher
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5c-.8 0-1.5.7-1.5 1.5V5.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5.7 1.5 1.5V5.5z" />
        </svg>
        <span className="hidden max-w-36 truncate text-sm font-medium sm:inline">{name}</span>
      </button>

      {open && (
        <div
          id={panel}
          className="absolute right-0 top-full z-40 mt-1 w-64 overflow-hidden rounded-control border border-border-subtle bg-surface-card shadow-lift"
        >
          <p className="px-3 pb-1 pt-3 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.choose}</p>
          <ul className="pb-1">
            {courses.map((course) => {
              const active = course.id === current;
              return (
                <li key={course.id}>
                  <button
                    type="button"
                    aria-current={active ? "true" : undefined}
                    onClick={() => (active ? setOpen(false) : switchCourse(course.id))}
                    className={`flex min-h-11 w-full items-center justify-between gap-3 px-3 text-left transition-colors ${
                      active ? "bg-surface-sunk font-medium text-fg-primary" : "text-fg-secondary hover:bg-surface-sunk hover:text-fg-primary"
                    }`}
                  >
                    <span className="min-w-0 text-sm wrap-anywhere">{course.name}</span>
                    {course.preview && <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.preview}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
