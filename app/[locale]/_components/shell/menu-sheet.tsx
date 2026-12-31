"use client";

import type { SiteNavLinkGroup } from "@bitbaum/sitekit/react";
import type { ChromeWords } from "@/lib/i18n/chrome-words";
import type { Locale } from "@/lib/i18n/locales";
import { ABOUT_HUB, href, navGroups, OWN_MENU, WELCOME, type NavGroup } from "@/lib/i18n/routes";
import { useBrowserStore } from "@/lib/browser/store";
import { focusScope } from "@/lib/domain/practice/focus";
import { focusStore } from "@/lib/browser/focus-store";
import { SessionLink } from "../session/links";
import { NavIcon } from "./nav-icon";
import type { HeidiNavItem } from "./header-nav";
import { SECTOR_PAGE, SECTORS, orgLocale } from "@/lib/config/sectors";

/**
 * What the phone menu holds, top to bottom, in the order of how often it is
 * wanted (sitekit's sheet, `menuStyle: "panels"` below 1024px):
 *
 *   1. ONE filled button — practise now (`SheetPractise`, the sheet's
 *      actions, first). A returning learner opens the menu to carry on; that
 *      is one press, and it honours their own situations.
 *   2. The two doors that are always open: the start page and Heidi (the
 *      primary group).
 *   3. What there is to learn, and what you do with it (the panels' groups).
 *   4. Your settings, and one entry for everything about the project, and
 *      the organisations (`sheetGroups`, the phone sheet only).
 *   5. The language, folded, at the foot.
 *
 * ROWS, NOT TILES: a row has room for a line saying WHAT IS BEHIND IT
 * (`nav.blurbs`, the words the wide menu uses), so a newcomer can choose
 * without opening four pages to find out.
 */
export function useSheetGroups({
  locale,
  dict,
  groups,
  groupLabel,
}: {
  locale: Locale;
  dict: ChromeWords;
  groups: ReturnType<typeof navGroups>;
  groupLabel: (group: NavGroup) => string;
}): { primary: SiteNavLinkGroup; tail: SiteNavLinkGroup[] } {
  const blurbs = dict.nav.blurbs as Record<string, string | undefined>;
  const [home, settings] = OWN_MENU;
  // `to` is the page's address (`href`); sitekit takes the in-site path.
  const row = (to: string, label: string, icon: string | undefined, blurb?: string, match: "exact" | "prefix" = "prefix"): HeidiNavItem => ({
    path: to.slice(1),
    label,
    description: blurb,
    icon: icon ? <NavIcon route={icon} /> : undefined,
    level: icon ? 1 : 2,
    match,
  });
  const about = groups.find((g) => g.group === "about")?.routes ?? [];

  return {
    primary: {
      label: groupLabel("use"),
      primary: true,
      wide: false,
      items: [
        row(href(locale, home.segment), dict.nav[home.key], home.key, blurbs[home.key], "exact"),
        // The chat under the name the bar at the foot of every screen gives it.
        row(href(locale, "chat"), dict.chat.dock.open, "chat", blurbs.chat),
      ],
    },
    tail: [
      // ACCOUNT: what is the person's own (G, 2026-12-06: the menu "could be a little bit messy").
      {
        label: dict.nav.groupAccount,
        wide: false,
        data: { "data-menu-account": "" },
        items: [row(href(locale, "plans"), dict.nav.plans, "plans", blurbs.plans), row(href(locale, settings.segment), dict.nav[settings.key], settings.key, blurbs[settings.key])],
      },
      // ABOUT HEIDI: the page a visitor sees (signed in, `/` is the
      // dashboard, so this is the only way back to it) and the project's own
      // pages behind their hub.
      {
        label: groupLabel("about"),
        wide: false,
        data: { "data-menu-about": "" },
        covers: about.map((r) => r.segment),
        items: [row(href(locale, WELCOME), dict.nav.welcome, "welcome", blurbs.welcome), row(href(locale, ABOUT_HUB), dict.nav.about, "about", blurbs.aboutHub)],
      },
      // Heidi for organisations, with each kind of organisation one tap away.
      {
        label: dict.nav.organisations,
        wide: false,
        data: { "data-menu-orgs": "" },
        items: [
          row(href(locale, "organisations"), SECTOR_PAGE.back[orgLocale(locale)], "organisations", blurbs.organisations, "exact"),
          ...SECTORS.map((sector) => row(href(locale, `organisations/${sector.id}`), sector.name[orgLocale(locale)], undefined)),
        ],
      },
    ],
  };
}

/** The one filled button at the top of the sheet: practise now. */
export function SheetPractise({ locale, label }: { locale: Locale; label: string }) {
  const practiseScope = focusScope(useBrowserStore(focusStore));
  return (
    <SessionLink
      locale={locale}
      scope={practiseScope}
      className="flex min-h-14 w-full items-center justify-between gap-3 rounded-control bg-action px-5 text-lg font-semibold text-on-action"
    >
      {label}
      <span aria-hidden="true">→</span>
    </SessionLink>
  );
}
