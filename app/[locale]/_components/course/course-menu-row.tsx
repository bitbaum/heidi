"use client";

import { useCallback, useId, useRef, useState } from "react";
import type { CourseOption } from "@/lib/course/choice";
import type { CourseId } from "@/lib/course/registry";
import { fill } from "@/lib/i18n/fill";
import { Chevron, CourseList } from "./course-switcher";
import { useDismiss } from "../shared/use-dismiss";

/**
 * «Course: Zurich German», the first row of the phone menu (A06).
 *
 * Below 640px the header has no room for the course's name beside the
 * account and the menu, and a glyph alone is not acceptable there
 * (`CourseSwitcher`), so the course lives here instead: what the page is
 * teaching in words, and the other courses one tap below it. From 640px the
 * header shows it and this row is not drawn.
 */
export function CourseMenuRow({
  current,
  courses,
  t,
}: {
  current: CourseId;
  courses: readonly CourseOption[];
  t: { menuLabel: string; preview: string; explainedIn: string; fromStart: string };
}) {
  const [open, setOpen] = useState(false);
  const list = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const collapse = useCallback(() => setOpen(false), []);
  useDismiss({ open, onDismiss: collapse, containerRef: root, focusRef: button });
  const name = courses.find((c) => c.id === current)?.name ?? current;

  return (
    <div ref={root} className="mb-3 border-b border-border-subtle pb-3 sm:hidden" data-menu-course>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={open ? list : undefined}
        className="flex min-h-12 w-full items-center justify-between gap-3 text-left text-base font-medium text-fg-primary"
      >
        <span className="min-w-0 wrap-anywhere">{fill(t.menuLabel, { course: name })}</span>
        <Chevron open={open} />
      </button>
      {open && (
        <div id={list} className="mt-1 overflow-hidden rounded-control">
          <CourseList current={current} courses={courses} preview={t.preview} words={t} onSame={collapse} />
        </div>
      )}
    </div>
  );
}
