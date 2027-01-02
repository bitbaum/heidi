"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { SiteLocales } from "@bitbaum/sitekit/react";
import { switchCourse, type CourseOption } from "@/lib/course/choice";
import type { CourseId } from "@/lib/course/registry";
import { fill } from "@/lib/i18n/fill";
import { LOCALE_NAMES, type Locale } from "@/lib/i18n/locales";
import { localeLinks, rememberLanguage } from "../shell/language-link";
import { ModalSheet } from "../shared/modal-sheet";
import { CourseChoices } from "./course-choices";

/**
 * WHAT YOU ARE LEARNING, AND THE SHEET THAT CHANGES IT: one sheet, and every
 * place that names the course opens it. There are two: the button at the top
 * of a phone's main screens (`CourseChip`), and the title of the full chat,
 * which has no room for a second bar above its own (`chat/workspace.tsx`).
 *
 * The sheet holds both language choices directly for app screens where the
 * masthead is hidden. It uses the same link and persistence rules as the menu.
 *
 * Null where the site teaches one course: there is nothing to name or change.
 */
type CourseMenu = { course: CourseOption; open: () => void };

const CourseMenuContext = createContext<CourseMenu | null>(null);

export function useCourseMenu(): CourseMenu | null {
  return useContext(CourseMenuContext);
}

export function CourseMenuProvider({
  current,
  courses,
  locale,
  languageLabel,
  t,
  children,
}: {
  current: CourseId;
  courses: readonly CourseOption[];
  locale: Locale;
  languageLabel: string;
  t: { choose: string; preview: string; close: string; rule: string; explainedIn: string; fromStart: string; askBody: string };
  children: React.ReactNode;
}) {
  const [shown, setShown] = useState(false);
  const pathname = usePathname();
  const course = courses.length > 1 ? courses.find((c) => c.id === current) : undefined;
  const menu = useMemo(() => (course ? { course, open: () => setShown(true) } : null), [course]);
  return (
    <CourseMenuContext.Provider value={menu}>
      {children}
      {shown && (
        <ModalSheet title={t.choose} closeLabel={t.close} onClose={() => setShown(false)}>
          <p className="mb-4 max-w-measure text-base leading-relaxed text-fg-secondary">{fill(t.rule, { language: LOCALE_NAMES[locale] })}</p>
          <CourseChoices name="sheet" courses={courses} current={current} onChoose={(chosen) => (chosen === current ? setShown(false) : switchCourse(chosen))} t={t} />
          <p className="mb-0 mt-4 max-w-measure text-sm leading-relaxed text-fg-secondary">{t.askBody}</p>
          <div className="mt-4 border-t border-border-subtle pt-4">
            <p className="mb-2 text-sm font-semibold">{languageLabel}</p>
            <SiteLocales
              locales={localeLinks(pathname, locale)}
              label={languageLabel}
              onChoose={(chosen) => rememberLanguage(chosen.hreflang)}
              currentStyle="filled"
            />
          </div>
        </ModalSheet>
      )}
    </CourseMenuContext.Provider>
  );
}
