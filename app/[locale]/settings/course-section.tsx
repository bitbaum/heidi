"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useStorageReady } from "@/lib/browser/store";
import {
  COURSE_COOKIE,
  activeCourses,
  pairFor,
  readChoice,
  withPaired,
  withPrimary,
  writeChoice,
  type CourseChoice,
} from "@/lib/course/choice";
import { offered, type CourseId } from "@/lib/course/registry";

type Option = { id: CourseId; name: string; status?: "building" };

/**
 * The course selector (A06) and the paired path (A13), rendered only when
 * `HEIDI_MULTI_COURSE` is on (the page decides). Off by default, never part
 * of onboarding: a learner finds it here or not at all.
 *
 * Both controls change only WHICH course is suggested. Progress is stored per
 * course, so switching the pair off and on again resumes it (`choice.test.ts`).
 */
export function CourseSection({ t, courses }: { t: Dictionary["settings"]["course"]; courses: readonly Option[] }) {
  const ready = useStorageReady();
  const [choice, setChoice] = useState<CourseChoice | null>(null);

  useEffect(() => {
    if (ready) setChoice(readChoice(window.localStorage));
  }, [ready]);

  if (!ready || !choice) return null;

  const save = (next: CourseChoice) => {
    writeChoice(window.localStorage, next);
    // The server renders the chosen course from the first request (`resolveCourse`).
    document.cookie = `${COURSE_COOKIE}=${encodeURIComponent(next.primary)}; path=/; max-age=31536000; samesite=lax`;
    setChoice(next);
  };
  const pair = pairFor(choice.primary);
  const pairName = courses.find((c) => c.id === pair?.id)?.name;
  const on = activeCourses(choice).length > 1;

  return (
    <div className="flex flex-col gap-6">
      <p className="max-w-measure text-base leading-relaxed text-fg-secondary">{t.body}</p>

      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-medium text-fg-primary">{t.choose}</legend>
        <ul className="grid max-w-md gap-2">
          {courses.map((course) => (
            <li key={course.id} className="min-w-0">
              <label className="choice flex min-h-11 w-full items-center gap-3 px-3 text-sm">
                <input
                  type="radio"
                  name="course"
                  value={course.id}
                  checked={choice.primary === course.id}
                  onChange={() => save(withPrimary(choice, course.id))}
                />
                <span className="min-w-0 wrap-anywhere">{course.name}</span>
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
