"use client";

import { switchCourse, type CourseOption } from "@/lib/course/choice";
import { CourseChoices } from "../course/course-choices";

/**
 * THE FIRST QUESTION OF A FIRST VISIT: which language. The front page spoke
 * for one course («Understand Swiss German») to everybody who had not chosen
 * one, so somebody who needs English for a job interview, or French for work
 * in Lausanne, read that this was not for them (owner, 2026-12-31: with five
 * languages there are many more people it is for). A tap makes the course
 * theirs and opens the practice page, which asks how much they understand and
 * then shows the first lesson.
 */
export function FrontDoor({ courses, next, t, words }: {
  courses: readonly CourseOption[];
  /** Where the chosen course opens. */
  next: string;
  t: { pick: string; free: string };
  words: { preview: string; explainedIn: string; fromStart: string };
}) {
  return (
    <div data-front-door>
      <h2 className="mb-3 mt-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{t.pick}</h2>
      <CourseChoices name="ask" courses={courses} onChoose={(course) => switchCourse(course, window.localStorage, () => window.location.assign(next))} t={words} />
      <p className="mb-0 mt-3 text-sm text-fg-secondary">{t.free}</p>
    </div>
  );
}
