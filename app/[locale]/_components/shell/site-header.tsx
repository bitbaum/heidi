"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SiteMasthead, type LinkProps, type SiteLocale } from "@bitbaum/sitekit/react";
import { brandChrome } from "@bitbaum/design-tokens/brand";
import { brand } from "@/lib/config/brand";
import type { Dictionary } from "@/lib/i18n";
import { isLocale, LOCALE_GROUP, LOCALE_NAMES, LOCALE_SHORT, MENU_ORDER, type Locale } from "@/lib/i18n/locales";
import { href, type NavGroup, type RouteKey } from "@/lib/i18n/routes";
import { rememberLanguage } from "./language-link";
import { CowMark } from "./cow-mark";
import { useHeaderNav } from "./header-nav";
import { SheetPractise, useSheetGroups } from "./menu-sheet";
import { ThemeRow } from "./theme-control";
import { FeedbackLink } from "./feedback-link";
import { CourseSection, CourseSwitcher } from "../course/course-switcher";
import { CourseMenuRow } from "../course/course-menu-row";
import type { CourseOption } from "@/lib/course/choice";
import type { CourseId } from "@/lib/course/registry";

/**
 * Every chrome link without prefetching: six nav routes fired thirteen
 * requests before the page a visitor opened had finished. Next still
 * prefetches on hover.
 */
function ChromeLink(props: LinkProps) {
  return <Link prefetch={false} {...props} />;
}

/**
 * The site header: where you are, your account, and ONE way to everything
 * else. It is @bitbaum/sitekit's masthead (`SiteMasthead`, section panels);
 * Heidi gives it its pages, its words and its tokens (`--sk-*` in
 * `globals.css`), and nothing of its own markup but the slots.
 *
 * ON A PHONE THE BAR IS THREE THINGS, AND NONE OF THEM IS IN A BOX:
 *
 *   - the BRAND says where you are and leads back to the start;
 *   - the ACCOUNT stays, because "sign in" and "log out" are the controls
 *     people look for in the corner without being told where they are;
 *   - the MENU is the one door to every page.
 *
 * The LANGUAGE and the light/dark choice are settings: chosen once, then left
 * alone. On a phone they live at the foot of the menu sheet (and in the
 * settings and the footer); from 1024px the language is in the bar as a globe
 * and its code (`barLocales: "wide"`), and its panel carries the appearance
 * too (`localesExtra`).
 *
 * The menu shows its WORD beside the glyph from 380px, as live does; below
 * that it is the glyph alone, so sign-in and «Für Teams» keep their room
 * (`menuLabelFrom`: a media rule, so the server's HTML is already right and
 * nothing moves at hydration).
 *
 * The groups are `"use"`, `"learn"`, `"practise"`, `"together"` and `"about"`
 * from `routes.ts`; the wide bar is `header-nav.tsx`, the phone sheet's own
 * rows `menu-sheet.tsx`.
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
  const pathname = usePathname();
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
  const { navItems, panels, groups } = useHeaderNav({ locale, dict, hidden, groupLabel });
  const sheet = useSheetGroups({ locale, dict, groups, groupLabel });
  const many = courses && courses.options.length > 1 ? courses : undefined;

  // The page being read, in each language: switching keeps you where you are.
  // Sending everyone to the home page is why people stop using these.
  const parts = pathname.split("/").filter(Boolean);
  const rest = (parts.length > 0 && isLocale(parts[0]) ? parts.slice(1) : parts).join("/");
  const locales: SiteLocale[] = MENU_ORDER.map((l) => ({
    href: rest ? `/${l}/${rest}` : `/${l}`,
    label: LOCALE_NAMES[l],
    hreflang: l,
    short: LOCALE_SHORT[l],
    group: LOCALE_GROUP[l],
    current: l === locale,
  }));

  return (
    <SiteMasthead
      appearance="application"
      chrome={{ ...brandChrome(brand), tagline: "", footerNote: "" }}
      Link={ChromeLink}
      currentPath={pathname}
      basePath={locale}
      brandHref={href(locale, "")}
      /* The link back to the start is on every page and was the most-missed
         target on the site: 44px, and it never shrinks. */
      brand={
        <>
          <CowMark size={30} title={brand.name} />
          <span className="font-heading text-xl font-bold tracking-display sm:text-2xl">{brand.name}</span>
        </>
      }
      brandShrink={false}
      navItems={navItems}
      navGroups={[sheet.primary, ...panels, ...sheet.tail]}
      navLabel={dict.nav.menu}
      menuStyle="panels"
      panelLayout="cards"
      hoverOpen="switch"
      collapseAt={1024}
      menuLabel={dict.nav.menu}
      openLabel={dict.nav.closeMenu}
      closeLabel={dict.nav.closeMenu}
      sheetClose={false}
      sheetFooter={<FeedbackLink label={dict.shell.feedback} className="mt-4 text-sm font-medium text-fg-secondary" />}
      sheetCurrent="dot"
      sheetActionsPlacement="top"
      sheetActions={
        <div className="grid grid-cols-1">
          {/* «Course: Zurich German», first, when the site teaches more than one. */}
          {many && <CourseMenuRow current={many.current} courses={many.options} t={dict.settings.course} />}
          <SheetPractise locale={locale} label={dict.nav.quickPractice} />
        </div>
      }
      locales={locales}
      localesLabel={dict.footer.languageTitle}
      localeGroupLabels={{ national: dict.nav.langNational, dialect: dict.nav.langDialect, other: dict.nav.langOther }}
      localesIcon={<Globe />}
      localesExtra={
        <div className="grid gap-3">
          {many && <CourseSection current={many.current} courses={many.options} t={dict.settings.course} />}
          <ThemeRow t={dict.settings.theme} />
        </div>
      }
      barLocales="wide"
      barLocalesStyle="switch"
      localesFoldPriority={3.5}
      localeCodes
      localeCurrent="filled"
      localesFold
      onLocaleChoose={(chosen) => rememberLanguage(chosen.hreflang)}
      barActionsNarrow="measure"
      menuLabelFrom={380}
      actions={
        /* `relative` is the anchor the account menu hangs its panel from:
           anchored to its own button a dropdown is right only for the last
           control in the row (see `account-menu.tsx`). */
        <div className="relative flex items-center gap-1 lg:gap-2">
          {/* Which language is being taught, when the site teaches more than one:
              its name, from 640px; below that, the first row of the menu. */}
          {many && <CourseSwitcher current={many.current} courses={many.options} t={dict.settings.course} />}
          <div className="flex items-center gap-1 lg:gap-2">{account}</div>
          {/* The door for whoever buys for a team, on the first screen of every
              page on a phone: it sat 825px down the home page, below the fold,
              and inside the menu everywhere else. Wide screens have it in the
              row of links. */}
          <Link
            href={href(locale, "organisations")}
            prefetch={false}
            className="hidden min-h-11 min-w-0 items-center whitespace-nowrap px-1 text-sm leading-tight font-medium text-fg-primary underline underline-offset-4 min-[360px]:inline-flex lg:hidden"
            data-header-orgs
          >
            {/* Short on a phone: «Für Organisationen» broke onto two lines beside the account icon. */}
            <span className="sm:hidden">{dict.nav.organisationsShort}</span>
            <span className="hidden sm:inline">{dict.nav.organisations}</span>
          </Link>
        </div>
      }
    />
  );
}

/** The language's glyph in the bar: a plain line globe, no colour emoji. */
function Globe() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </svg>
  );
}
