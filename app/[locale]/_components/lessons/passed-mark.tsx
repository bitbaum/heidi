"use client";

import { useBrowserStore } from "@/lib/browser/store";
import { profileStore } from "../profile/profile-store";

/** ✓ beside a lesson whose test was passed on this account or device (`profile.lessonsPassed`). */
export function PassedMark({ lesson, label }: { lesson: string; label: string }) {
  const profile = useBrowserStore(profileStore);
  if (!profile?.lessonsPassed?.[lesson]) return null;
  return <span className="ms-2 text-sm font-normal text-fg-secondary" data-lesson-passed={lesson}>✓ {label}</span>;
}
