"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useStorageReady } from "@/lib/browser/store";
import {
  activeCourses,
  rememberCourse,
  pairFor,
  switchCourse,
  readChoice,
  withPaired,
  withPrimary,
  writeChoice,
  type CourseChoice,
  type Explained,
} from "@/lib/course/choice";
import { offered, type CourseId } from "@/lib/course/registry";

type Option = { id: CourseId; name: string; status?: "building"; explained: Explained };

/**
 * The course selector (A06) and the paired path (A13), rendered only when
 * `HEIDI_MULTI_COURSE` is on (the page decides), which it is by default: the
 * first visit asks the same question once (`CourseAsk`), and a phone's five
 * main screens name the course (`CourseChip`). It says what Heidi explains in
 * (the site's language, `language`), and a course that is not written in it
 * says which language it comes in (`course/read-in.ts`).
 *
 * Choosing another course loads the page again in it (`switchCourse`); the
 * pair only changes which course is suggested. Progress is stored per
 * course, so switching either way and back resumes it (`choice.test.ts`).
 */
export function CourseSection({ t, courses, language }: { t: Dictionary["settings"]["course"]; courses: readonly Option[]; /** The site's language in its own name («Русский»). */ language: string }) {
  const ready = useStorageReady();
  // What this tab saved wins; until then, what the browser has stored.
  const [saved, setChoice] = useState<CourseChoice | null>(null);
  const choice = saved ?? (ready ? readChoice(window.localStorage) : null);

  if (!choice) return null;

  const save = (next: CourseChoice) => {
    writeChoice(window.localStorage, next);
    // The server renders the chosen course from the first request (`resolveCourse`).
    rememberCourse(next.primary);
    setChoice(next);
  };
  const pair = pairFor(choice.primary);
  const pairName = courses.find((c) => c.id === pair?.id)?.name;
  const on = activeCourses(choice).length > 1;

  return (
    <div className="flex flex-col gap-6">
      <p className="max-w-measure text-base leading-relaxed text-fg-secondary">
        {t.body} {fill(t.rule, { language })}
      </p>

      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-medium text-fg-primary">{t.choose}</legend>
        <ul className="grid max-w-md gap-2">
          {courses.map((course) => (
            <li key={course.id} className="min-w-0">
              <label className="choice flex min-h-11 w-full items-center gap-3 px-3 py-1.5 text-sm">
                <input
                  type="radio"
                  name="course"
                  value={course.id}
                  checked={choice.primary === course.id}
                  onChange={() => (course.id === choice.primary ? save(withPrimary(choice, course.id)) : switchCourse(course.id))}
                />
                <span className="min-w-0">
                  <span className="block wrap-anywhere">{course.name}</span>
                  {!course.explained.own && (
                    <span className="block text-xs text-fg-muted" data-course-explained>
                      {fill(t.explainedIn, { language: course.explained.language })}
                    </span>
                  )}
                </span>
                {!offered(course) && <span className="ml-auto text-xs text-fg-muted">{t.building}</span>}
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      {pair && pairName && (
        <div className="max-w-measure">
          <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-fg-primary">
            <input type="checkbox" checked={on} onChange={(e) => save(withPaired(choice, e.target.checked))} />
            {t.paired}
          </label>
          <p className="mt-1 text-sm leading-relaxed text-fg-secondary">{fill(t.pairedBody, { course: pairName })}</p>
        </div>
      )}
    </div>
  );
}
