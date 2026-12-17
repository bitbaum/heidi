"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { ABOUT_HUB, href, MENU_GROUPS, navGroups, type MenuGroup, type NavGroup, type RouteKey } from "@/lib/i18n/routes";
import { ADULT_NAV_GROUP, menuFor } from "@/lib/domain/social/child";
import { useChildProfile } from "../social/use-child";
import { useDismiss } from "../shared/use-dismiss";
import { MegaGroup } from "./mega-group";

const LINK = "inline-flex min-h-11 min-w-11 items-center justify-center whitespace-nowrap text-sm transition-colors";
const ON = "font-semibold text-fg-primary underline decoration-accent decoration-2 underline-offset-8";
const OFF = "text-fg-secondary hover:text-fg-primary";

/**
 * The bar from 1024px: the two doors that are always open (`"use"`), the
 * material and what you do with it as two panels (`MENU_GROUPS`), and ONE
 * entry for everything about the project (`"about"`).
 *
 * Lifted out of `site-header.tsx`, which had grown past the 300 lines a
 * component may have. The widths are measured, not guessed: at 1024px the
 * nav has about 606px in Russian once the brand and the account controls are
 * paid for, which is why the spacing is `gap-4` / `mx-1.5` and why `Start`
 * steps out below 1280 — the wordmark beside it is the same link.
 *
 * One panel for the whole bar, not a popover per button: it opens under the
 * bar at full width, the page behind it dims, and moving to the other trigger
 * swaps the contents in place.
 */
export function HeaderNav({
  locale,
  dict,
  isCurrent,
  groupLabel,
  barRef,
  hidden,
}: {
  locale: Locale;
  dict: Dictionary;
  isCurrent: (segment: string) => boolean;
  groupLabel: (group: NavGroup) => string;
  /** The header itself: a press anywhere outside it closes the panel. */
  barRef: React.RefObject<HTMLElement | null>;
  /** The menu's pages the request's course has nothing on (`course/offers.ts`). */
  hidden: readonly RouteKey[];
}) {
  // X01: a child's profile has no adult social heading or route (`lib/domain/social/child.ts`).
  const child = useChildProfile();
  const groups = menuFor(navGroups(hidden), child);
  const menuGroups = MENU_GROUPS.filter((g) => !child || g !== ADULT_NAV_GROUP);
  const [mega, setMega] = useState<MenuGroup | null>(null);
  const closeMega = useCallback(() => setMega(null), []);
  useDismiss({ open: mega !== null, onDismiss: closeMega, containerRef: barRef });
  // On any page about the project, the one entry that leads to them is current.
  const aboutCurrent = groups.some((g) => g.group === "about" && g.routes.some((r) => isCurrent(r.segment)));

  return (
    <>
      <nav aria-label={dict.nav.menu} className="hidden lg:flex lg:items-center">
        <ul className="flex items-center gap-4">
          {groups
            .filter(({ group }) => group === "use")
            .flatMap(({ routes }) => routes)
            .map((route) => (
              // «Start» only from 1536px: the logo is the way home, and at
              // 1280 the course switcher left no room (German overflowed by
              // 31px and clipped «Anmelden», 2026-12-17).
              <li key={route.key} className={route.key === "home" ? "hidden 2xl:block" : undefined}>
                {/* Prefetch on intent, not on arrival: six nav routes fired
                    thirteen requests before the page a visitor opened had
                    finished. `prefetch={false}` keeps the hover prefetch. */}
                <Link
                  href={href(locale, route.segment)}
                  prefetch={false}
                  aria-current={isCurrent(route.segment) ? "page" : undefined}
                  className={`${LINK} ${isCurrent(route.segment) ? ON : OFF}`}
                >
                  {dict.nav[route.key]}
                </Link>
              </li>
            ))}
        </ul>

        {/* `mx-2`: at 1280 the French bar ran 4px past the edge with `mx-3` (2026-12-17). */}
        <span aria-hidden="true" className="mx-2 h-4 w-px bg-border-subtle" />

        {menuGroups.map((group) => {
          const isOpen = mega === group;
          const current = groups.some((g) => g.group === group && g.routes.some((r) => isCurrent(r.segment)));
          return (
            <button
              key={group}
              type="button"
              aria-expanded={isOpen}
              aria-controls="mega-menu"
              onClick={() => setMega(isOpen ? null : group)}
              onPointerEnter={() => mega !== null && setMega(group)}
              className={`mx-1.5 gap-1.5 px-1.5 ${LINK} ${current || isOpen ? ON : OFF}`}
            >
              {groupLabel(group)}
              <svg
                aria-hidden="true"
                width="10"
                height="10"
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
              >
                <path d="M2 4.5 6 8.5 10 4.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          );
        })}

        {/* Heidi for organisations: its own door, beside the project's, so an
            employer or a care home does not look for it under "about".
            From `xl` only: «Together» took a place in the bar (2026-12-06),
            and at 1024 px the bar holds no more than it did (`header.test.ts`).
            Between `lg` and `xl` the door is in the footer and on the home page. */}
        <Link
          href={href(locale, "organisations")}
          prefetch={false}
          aria-current={isCurrent("organisations") ? "page" : undefined}
          className={`mx-1.5 hidden px-1.5 xl:inline-flex ${LINK.replace("inline-flex ", "")} ${isCurrent("organisations") ? ON : OFF}`}
          data-nav-orgs
        >
          {dict.nav.organisations}
        </Link>

        {/* Plans: where a pass is bought, one word on the bar. */}
        <Link
          href={href(locale, "plans")}
          prefetch={false}
          aria-current={isCurrent("plans") ? "page" : undefined}
          className={`mx-1.5 px-1.5 ${LINK} ${isCurrent("plans") ? ON : OFF}`}
          data-nav-plans
        >
          {dict.nav.plans}
        </Link>

        {/* Everything about the project, behind one door: the hub on /about. */}
        <Link
          href={href(locale, ABOUT_HUB)}
          prefetch={false}
          aria-current={aboutCurrent ? "page" : undefined}
          className={`mx-1.5 px-1.5 ${LINK} ${aboutCurrent ? ON : OFF}`}
        >
          {groupLabel("about")}
        </Link>
      </nav>

      {mega && (
        <>
          {/* The dimmed page: pressing it closes the panel. */}
          <div
            aria-hidden="true"
            onClick={closeMega}
            className="fixed inset-x-0 bottom-0 top-[var(--header-height)] z-20 hidden bg-scrim/30 lg:block"
          />
          <div
            id="mega-menu"
            className="absolute inset-x-0 top-full z-30 hidden border-b border-border-subtle bg-surface-page shadow-lg lg:block"
          >
            <nav aria-label={groupLabel(mega)} className="mx-auto w-full max-w-shell px-8 py-7">
              <MegaGroup group={mega} locale={locale} dict={dict} isCurrent={isCurrent} onPick={closeMega} hidden={hidden} />
            </nav>
          </div>
        </>
      )}
    </>
  );
}
