"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href, navGroups, type NavGroup, type RouteKey } from "@/lib/i18n/routes";
import { LanguageSwitcher } from "./language-switcher";
import { CowMark } from "./cow-mark";
import { useDismiss } from "../shared/use-dismiss";
import { HeaderNav } from "./header-nav";
import { MenuSheet } from "./menu-sheet";
import { ThemeRow } from "./theme-control";
import { CourseSection, CourseSwitcher } from "../course/course-switcher";
import { CourseMenuRow } from "../course/course-menu-row";
import type { CourseOption } from "@/lib/course/choice";
import type { CourseId } from "@/lib/course/registry";

/**
 * The site header: where you are, your account, and ONE way to everything else.
 *
 * ON A PHONE THE BAR IS THREE THINGS, AND NONE OF THEM IS IN A BOX. It was
 * brand · language · account · MENÜ, each of the last three in its own
 * bordered rectangle — three equal boxes, of which only one is used on most
 * visits. The reader asked: "do we need all of that there?" No:
 *
 *   - the BRAND says where you are and leads back to the start;
 *   - the ACCOUNT stays, because "sign in" and "log out" are the controls
 *     people look for in the corner without being told where they are;
 *   - the MENU is the one door to every page.
 *
 * The LANGUAGE and the light/dark choice are settings: chosen once, then left
 * alone. On a phone they live at the foot of the menu sheet (and in the
 * settings and the footer); a control used once does not earn a permanent
 * place beside one used every visit. From 1024px there is room, so the
 * language stays in the bar as a plain glyph and its panel carries the
 * appearance too.
 *
 * Plain glyphs with a full 44px target instead of boxes: a border says
 * "button" three times in a row, and the row then reads as a toolbar. The
 * menu keeps its WORD beside the glyph wherever it fits (from 380px), because
 * a label everybody reads beats a glyph some people guess at.
 *
 * The navigation itself is `"use"`, `"learn"`, `"practise"` and `"about"` from
 * `routes.ts`; the wide bar is `header-nav.tsx`, the phone sheet `menu-sheet.tsx`.
 */
export function SiteHeader({
  locale,
  dict,
  account,
  courses,
  hidden = [],
}: {
  locale: Locale;
  dict: Dictionary;
  /** Rendered on the server (it reads the session) and passed in as a slot,
   *  because a client component cannot render a server component as a child. */
  account?: React.ReactNode;
  /** The courses this site offers, when it offers more than one (`courseOptions`); else none and no switcher. */
  courses?: { current: CourseId; options: readonly CourseOption[] };
  /** The menu's pages the request's course has nothing on (`course/offers.ts`). */
  hidden?: readonly RouteKey[];
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const bar = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Escape, a press outside, and a navigation all close the sheet, and focus
  // returns to the button: the one primitive every disclosure here uses.
  const dismiss = useCallback(() => setOpen(false), []);
  useDismiss({ open, onDismiss: dismiss, containerRef: bar, focusRef: menuButton });

  // The page behind a full-screen phone menu must not scroll under it.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const groupLabel = (group: NavGroup) =>
    group === "use"
      ? dict.nav.groupUse
      : group === "learn"
        ? dict.nav.groupLearn
        : group === "practise"
          ? dict.nav.groupPractise
          : group === "together"
            ? dict.nav.groupTogether
            : dict.nav.groupAbout;

  const isCurrent = (segment: string) => {
    const target = href(locale, segment);
    return segment === "" ? pathname === target : pathname.startsWith(target);
  };
  const aboutCurrent = navGroups().some((g) => g.group === "about" && g.routes.some((r) => isCurrent(r.segment)));
  const languageLabels = { national: dict.nav.langNational, dialect: dict.nav.langDialect, other: dict.nav.langOther };

  return (
    <header
      ref={bar}
      /* The height is `--header-height` (globals.css): three other things
         have to clear this bar. `z-45`: above every layer a page may use and
         below the real overlays (50) — `layers.test.ts` holds the scale.
         A hairline under it, not a black rule: the bar is chrome, and the
         strongest line on the screen should not be the one above the page. */
      className="sticky top-0 z-45 h-[var(--header-height)] border-b border-border-subtle bg-surface-page"
    >
      <div className="mx-auto flex w-full max-w-shell items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link
          href={href(locale, "")}
          /* `min-h-11`: the link back to the start is on every page and was
             the most-missed target on the site. Only the hit area grows. */
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center gap-2.5 whitespace-nowrap text-fg-primary"
        >
          <CowMark size={30} title="Heidi" />
          <span className="font-heading text-xl font-bold tracking-display sm:text-2xl">Heidi</span>
        </Link>

        <HeaderNav locale={locale} dict={dict} isCurrent={isCurrent} groupLabel={groupLabel} barRef={bar} hidden={hidden} />

        {/* `relative` is the anchor every control in this row hangs its panel
            from; anchored to its own button a dropdown is right only for the
            last control in the row (see `account-menu.tsx`). */}
        <div className="relative flex items-center gap-1 lg:gap-2">
          {/* Language, then the account: a setting of the page sits before
              the corner control. Wide screens only; on a phone it is in the
              sheet below, with the same links. */}
          {/* Which language is being taught, when the site teaches more than one:
              its name, from 640px; below that, the first row of the menu. */}
          {courses && courses.options.length > 1 && (
            <CourseSwitcher current={courses.current} courses={courses.options} t={dict.settings.course} />
          )}
          <div className="hidden lg:block">
            <LanguageSwitcher
              current={locale}
              label={dict.nav.language}
              groupLabels={languageLabels}
              footer={
                <>
                  {courses && courses.options.length > 1 && <CourseSection current={courses.current} courses={courses.options} t={dict.settings.course} />}
                  <ThemeRow t={dict.settings.theme} />
                </>
              }
            />
          </div>
          <div className="flex items-center gap-1 lg:gap-2">{account}</div>
          {/* The door for whoever buys for a team, on the first screen of every
              page on a phone: it sat 825px down the home page, below the fold,
              and inside the menu everywhere else. Wide screens have it in the
              row of links. */}
          <Link
            href={href(locale, "organisations")}
            className="hidden min-h-11 min-w-0 items-center whitespace-nowrap px-1 text-sm leading-tight font-medium text-fg-primary underline underline-offset-4 min-[360px]:inline-flex lg:hidden"
            data-header-orgs
          >
            {/* Short on a phone: «Für Organisationen» broke onto two lines beside the account icon. */}
            <span className="sm:hidden">{dict.nav.organisationsShort}</span>
            <span className="hidden sm:inline">{dict.nav.organisations}</span>
          </Link>
          <button
            ref={menuButton}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? dict.nav.closeMenu : dict.nav.menu}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control text-sm font-medium text-fg-primary xs:pl-2 lg:hidden"
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d={open ? "M6 6l12 12M18 6 6 18" : "M4 8h16M4 16h16"} />
            </svg>
            <span aria-hidden="true" className="hidden xs:inline">
              {dict.nav.menu}
            </span>
          </button>
        </div>
      </div>

      {open && (
        <div
          id="site-menu"
          className="fixed inset-x-0 bottom-0 top-[var(--header-height)] z-50 overflow-y-auto overscroll-contain bg-surface-page lg:hidden"
        >
          <MenuSheet
            locale={locale}
            dict={dict}
            isCurrent={isCurrent}
            aboutCurrent={aboutCurrent}
            groupLabel={groupLabel}
            onPick={dismiss}
            hidden={hidden}
            course={
              courses && courses.options.length > 1 ? (
                <CourseMenuRow current={courses.current} courses={courses.options} t={dict.settings.course} />
              ) : undefined
            }
          />
        </div>
      )}
    </header>
  );
}
