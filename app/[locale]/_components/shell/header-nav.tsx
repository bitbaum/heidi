"use client";

import type { SiteNavGroupItem, SiteNavLinkGroup, SiteNavOrderedLink } from "@bitbaum/sitekit/react";
import type { ChromeWords } from "@/lib/i18n/chrome-words";
import type { Locale } from "@/lib/i18n/locales";
import { ABOUT_HUB, href, MENU_GROUPS, navGroups, type MenuGroup, type NavGroup, type Route, type RouteKey } from "@/lib/i18n/routes";
import { ADULT_NAV_GROUP, menuFor } from "@/lib/domain/social/child";
import { useChildProfile } from "../social/use-child";
import { DialectLine } from "./mega-group";
import { NavIcon } from "./nav-icon";

/** A page in a group, current on any page under it (heidi's rule since the bar was written). */
export type HeidiNavItem = SiteNavGroupItem & { match?: "exact" | "prefix" };

/** sitekit's in-site path for a page: `de/situations`, matched with the locale as `basePath`. */
export const pathOf = (locale: Locale, segment: string) => href(locale, segment).slice(1);

/**
 * The bar from 1024px, as @bitbaum/sitekit's section panels: the chat (the one
 * door that is always open), then the material and what you do with it as
 * panels (`MENU_GROUPS`), then the organisations, the plans and ONE entry for
 * everything about the project.
 *
 * The widths are measured, not guessed: at 1024px the nav has about 606px in
 * Russian once the brand and the account controls are paid for, which is why
 * «Start» is on the bar only from 1536 (the wordmark beside it is the same
 * link) and «Für Organisationen» only from 1280 (`showFrom`). Between `lg`
 * and `xl` the organisations' door is in the footer and on the home page.
 * Where a long language still runs short, that door folds into the menu
 * first, «Pläne» next and the about hub third (`foldPriority`), the language
 * keeps its code until after those (`localesFoldPriority`), and the rest of
 * the bar stays: French folds one entry at 1280–1440 and three at 1024.
 *
 * Each panel is the group's pages as cards (icon, name, what is behind it),
 * with the dialect areas as one quiet line under «Lernen». The page behind an
 * open panel dims, and a pointer moving to the next section swaps it in place
 * (`hoverOpen: "switch"`); a panel never opens on a pointer from cold.
 */
export function useHeaderNav({
  locale,
  dict,
  hidden,
  groupLabel,
}: {
  locale: Locale;
  dict: ChromeWords;
  /** The menu's pages the request's course has nothing on (`course/offers.ts`). */
  hidden: readonly RouteKey[];
  groupLabel: (group: NavGroup) => string;
}): { navItems: SiteNavOrderedLink[]; panels: SiteNavLinkGroup[]; groups: ReturnType<typeof navGroups> } {
  // X01: a child's profile has no adult social heading or route (`lib/domain/social/child.ts`).
  const child = useChildProfile();
  const groups = menuFor(navGroups(hidden), child);
  const menuGroups = MENU_GROUPS.filter((g) => !child || g !== ADULT_NAV_GROUP);
  const blurbs = dict.nav.blurbs as Record<string, string | undefined>;
  const of = (group: NavGroup): Route[] => groups.find((g) => g.group === group)?.routes ?? [];

  const card = (route: Route): HeidiNavItem => ({
    path: pathOf(locale, route.segment),
    label: dict.nav[route.key],
    description: blurbs[route.key],
    icon: <NavIcon route={route.key} />,
    match: "prefix",
  });

  const panels: SiteNavLinkGroup[] = menuGroups.map((group: MenuGroup, index) => ({
    label: groupLabel(group),
    items: of(group).map(card),
    // The section is current on any page of its own: `covers` is the first
    // segment below the locale (sitekit takes the locale off, `basePath`).
    covers: of(group).map((r) => r.segment),
    order: 10 + index,
    // A hairline between the chat and the panels.
    separatorBefore: index === 0,
    extra: group === "learn" ? <DialectLine locale={locale} dict={dict} /> : undefined,
  }));

  const navItems: SiteNavOrderedLink[] = [
    // «Start» only from 1536px: the logo is the way home, and at 1280 the
    // course switcher left no room (German overflowed by 31px and clipped
    // «Anmelden», 2026-12-17).
    ...of("use").map((route) => ({
      path: pathOf(locale, route.segment),
      label: dict.nav[route.key],
      match: route.segment === "" ? ("exact" as const) : ("prefix" as const),
      order: route.segment === "" ? 0 : 1,
      showFrom: route.segment === "" ? 1536 : undefined,
      data: route.segment === "" ? { "data-nav-home": "" } : undefined,
    })),
    // Heidi for organisations: its own door, beside the project's, so an
    // employer or a care home does not look for it under "about". From `xl`
    // only: «Together» took a place in the bar (2026-12-06), and at 1024 px
    // the bar holds no more than it did (`header.test.ts`).
    { path: pathOf(locale, "organisations"), label: dict.nav.organisations, match: "prefix", order: 20, showFrom: 1280, foldPriority: 1, data: { "data-nav-orgs": "" } },
    // Plans: where a pass is bought, one word on the bar.
    { path: pathOf(locale, "plans"), label: dict.nav.plans, match: "prefix", order: 21, foldPriority: 2, data: { "data-nav-plans": "" } },
    // Everything about the project, behind one door: the hub on /about.
    { path: pathOf(locale, ABOUT_HUB), label: groupLabel("about"), match: "prefix", order: 22, foldPriority: 3 },
  ];

  return { navItems, panels, groups };
}
