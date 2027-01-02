"use client";

import { usePathname } from "next/navigation";
import { fill } from "@/lib/i18n/fill";
import { useCourseMenu } from "./course-menu";
import { Chevron } from "./course-switcher";

/**
 * WHAT YOU ARE LEARNING, at the top of the phone's main screens, and
 * of the same screens in a laptop-wide window (`PhoneTop`). The full chat
 * names it under its own title instead.
 *
 * Below 48rem a page of the app has no site header (`lib/phone/frame.ts`),
 * and the header was the only place that named the course. A learner on a
 * phone could not see whether they were in Zurich German, Standard German,
 * French or English, and the way to another course was three taps down in
 * Settings. Since the site teaches four languages that is the first thing a
 * screen has to say (owner, 2026-12-28: «we need to know if I'm learning
 * English or Hochdeutsch or Swiss German»).
 */
export function CourseChip({
  languageLabel,
  asked = false,
  t,
}: {
  languageLabel: string;
  /** The front page is asking which language to learn (`FrontDoor`): it names no course above the question, only the page's own language. */
  asked?: boolean;
  t: { menuLabel: string };
}) {
  const menu = useCourseMenu();
  const pathname = usePathname();
  if (!menu) return null;
  // The front page is the locale alone: `/en`.
  const asking = asked && pathname.split("/").filter(Boolean).length <= 1;
  return (
    <button
      type="button"
      onClick={menu.open}
      aria-haspopup="dialog"
      aria-label={asking ? languageLabel : fill(t.menuLabel, { course: menu.course.name })}
      className="inline-flex h-11 max-w-full items-center gap-1 px-4 text-sm font-medium text-fg-primary lg:px-0"
      data-course-chip
    >
      <span className="min-w-0 wrap-anywhere">{asking ? languageLabel : fill(t.menuLabel, { course: menu.course.short })}</span>
      <Chevron open={false} />
    </button>
  );
}
