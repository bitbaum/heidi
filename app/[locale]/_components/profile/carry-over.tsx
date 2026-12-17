"use client";

import { createCourseStore } from "@/lib/browser/course-store";
import { useStorageReady } from "@/lib/browser/store";
import { courseName } from "@/lib/course/choice";
import { currentCourse } from "@/lib/course/current";
import { COURSES, type Course } from "@/lib/course/registry";
import { carriedOver, worthCarrying } from "@/lib/domain/profile/carry";
import { decodeProfile, type ProfileRecord } from "@/lib/domain/profile/profile";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { profileStore } from "./profile-store";
import type { ProfileKit } from "./use-profile";

/** Another course this learner has set up while this one is not: where to bring the answers from (`carry.ts`). */
export function useProfileElsewhere(here: ProfileRecord | null): { course: Course; record: ProfileRecord } | null {
  const ready = useStorageReady();
  if (!ready || worthCarrying(here)) return null;
  const current = currentCourse();
  for (const course of COURSES) {
    if (course.id === current.id) continue;
    const record = createCourseStore("profile", decodeProfile, course).read();
    if (worthCarrying(record)) return { course, record };
  }
  return null;
}

/**
 * «You have already set up your profile for Zurich German»: one tap brings
 * what it says about the person into this course (`carriedOver`), instead
 * of the five questions again. Shown on the setup's first screen and on the
 * profile card, only while this course has none of its own.
 */
export function CarryOver({ from, t, locale, onDone, className = "" }: {
  from: { course: Course; record: ProfileRecord };
  t: ProfileKit["t"]["carry"];
  locale: Locale;
  onDone?: () => void;
  className?: string;
}) {
  const bring = () => {
    profileStore.write(carriedOver(from.record, profileStore.read(), new Date()));
    onDone?.();
  };
  return (
    <div className={`card flex min-w-0 flex-col items-start gap-3 px-5 py-4 ${className}`} data-profile-carry={from.course.id}>
      <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-primary">{fill(t.lead, { course: courseName(from.course, locale) })}</p>
      <button
        type="button"
        onClick={bring}
        className="inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 text-sm font-semibold text-fg-primary transition-colors hover:bg-surface-raised"
      >
        {t.button}
      </button>
    </div>
  );
}
