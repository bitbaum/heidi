"use client";

import { useCallback, useId, useRef, useState } from "react";
import { explainedLine, switchCourse, type CourseOption } from "@/lib/course/choice";
import type { CourseId } from "@/lib/course/registry";
import { fill } from "@/lib/i18n/fill";
import { useDismiss } from "../shared/use-dismiss";

/**
 * Which language the page is teaching, and the others one tap away (A06).
 *
 * Drawn by the header only with `HEIDI_MULTI_COURSE` on and more than one
 * course offered, so a one-course site never shows it. THE COURSE'S NAME AND
 * A CHEVRON, NEVER A GLYPH ALONE: it was a book icon with the name hidden on
 * a phone, an unexplained symbol beside the account (the owner had just
 * complained about an unexplained «C» there). Where the name does not fit
 * beside the account and the menu (below 640px), the bar draws nothing and
 * the menu sheet's first row says «Course: Zurich German» (`CourseMenuRow`).
 * Choosing loads the page again in that course (`switchCourse`); each course
 * keeps its own progress.
 *
 * NOT BESIDE THE FULL NAVIGATION BELOW 1536px. From 1024px the bar holds the
 * whole navigation, and with this button beside it the French, Romansh,
 * German and Russian headers ran 12–155px past the edge at 1280 (measured
 * 2026-12-17, short names already in). There the courses are a section of
 * the language menu instead (`CourseSection`), one tap behind the globe.
 */
export function CourseSwitcher({
  current,
  courses,
  t,
}: {
  current: CourseId;
  courses: readonly CourseOption[];
  t: { menuLabel: string; choose: string; preview: string; explainedIn: string; fromStart: string };
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useId();
  const dismiss = useCallback(() => setOpen(false), []);
  useDismiss({ open, onDismiss: dismiss, containerRef: root, focusRef: button });
  const here = courses.find((c) => c.id === current);
  // The full name for the label, the short one on the bar: a long name ran the header past the edge (`shortName`).
  const name = here?.name ?? current;

  return (
    <div ref={root} className="hidden sm:block lg:hidden 2xl:block">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={open ? panel : undefined}
        aria-haspopup="true"
        aria-label={fill(t.menuLabel, { course: name })}
        className="inline-flex min-h-11 min-w-0 items-center gap-1 rounded-control px-2 text-sm font-medium text-fg-primary transition-colors hover:text-fg-secondary"
        data-course-switcher
      >
        <span className="max-w-40 truncate">{here?.short ?? name}</span>
        <Chevron open={open} />
      </button>

      {open && (
        <div
          id={panel}
          className="absolute right-0 top-full z-40 mt-1 w-64 overflow-hidden rounded-control border border-border-subtle bg-surface-card shadow-lift"
        >
          <p className="px-3 pb-1 pt-3 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.choose}</p>
          <CourseList current={current} courses={courses} preview={t.preview} words={t} onSame={dismiss} className="pb-1" />
        </div>
      )}
    </div>
  );
}

/**
 * The courses as a section of the language menu, where the bar has no room
 * for the switcher (1024–1535px, `CourseSwitcher`): the same list, under its
 * own heading.
 */
export function CourseSection({ current, courses, t }: { current: CourseId; courses: readonly CourseOption[]; t: { choose: string; preview: string; explainedIn: string; fromStart: string } }) {
  return (
    <div className="mb-3 hidden lg:block 2xl:hidden" data-course-section>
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
