"use client";

import { switchCourse } from "@/lib/course/choice";

/**
 * A row that starts ANOTHER course: the shape of `RowLink` (`shared/rows.tsx`),
 * and a tap that makes the course the learner's before the page opens. A plain
 * link opened the start page in the course the device was already in, so
 * «Hochdeutsch → Start» began a Zurich German lesson.
 *
 * The page is loaded, not routed to: a course's stores are made when a page's
 * code loads (`switchCourse`).
 */
export function CourseRowLink({ course, href, title, body, meta, lang }: { course: string; href: string; title: React.ReactNode; body?: React.ReactNode; meta?: React.ReactNode; lang?: string }) {
  return (
    <li className="min-w-0">
      <a
        href={href}
        data-course-start={course}
        className="group flex min-h-16 items-center gap-4 py-4 sm:gap-6 sm:py-5"
        onClick={(event) => {
          event.preventDefault();
          switchCourse(course, window.localStorage, () => window.location.assign(href));
        }}
      >
        <span className="min-w-0 flex-1">
          <span lang={lang} className="block font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">
            {title}
          </span>
          {body && <span className="mt-1 block max-w-measure text-base leading-relaxed text-fg-secondary">{body}</span>}
          {meta && <span className="kicker mt-2 block">{meta}</span>}
        </span>
        <span aria-hidden="true" className="shrink-0 text-xl text-fg-muted transition-transform group-hover:translate-x-1 group-hover:text-fg-primary motion-reduce:transition-none">
          →
        </span>
      </a>
    </li>
  );
}

/** The same tap as a button-shaped link: a language's own page starts its course. */
export function CourseStartLink({ course, href, className, children }: { course: string; href: string; className?: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      data-course-start={course}
      className={className}
      onClick={(event) => {
        event.preventDefault();
        switchCourse(course, window.localStorage, () => window.location.assign(href));
      }}
    >
      {children}
    </a>
  );
}
