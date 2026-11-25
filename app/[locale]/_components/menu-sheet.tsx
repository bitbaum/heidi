"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { ABOUT_HUB, href, MENU_GROUPS, navGroups, OWN_MENU, type NavGroup } from "@/lib/i18n/routes";
import { useBrowserStore } from "@/lib/browser/store";
import { focusScope } from "@/lib/domain/practice/focus";
import { focusStore } from "./focus-store";
import { NavIcon } from "./nav-icon";
import { SessionLink } from "./session/links";

/**
 * What the phone menu holds: the two things people open it for, what there is
 * to learn, what to do with it, the learner's own space — and ONE entry for
 * everything about the project. See the note on `SiteHeader`, which owns the
 * sheet's frame, its layer and how it is dismissed.
 */
export function MenuSheet({
  locale,
  dict,
  isCurrent,
  aboutCurrent,
  groupLabel,
  onPick,
}: {
  locale: Locale;
  dict: Dictionary;
  isCurrent: (segment: string) => boolean;
  aboutCurrent: boolean;
  groupLabel: (group: NavGroup) => string;
  /** Closes the sheet when a destination is followed. */
  onPick: () => void;
}) {
  const groups = navGroups();
  // "Practise" means this learner's own situations once they have chosen.
  const practiseScope = focusScope(useBrowserStore(focusStore));
  return (
    <nav aria-label={dict.nav.menu} className="mx-auto w-full max-w-shell px-5 pb-10 pt-5 sm:px-8">
      {/* The two things people open the menu for, as buttons. */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          href={href(locale, "chat")}
          prefetch={false}
          onClick={onPick}
          className="flex min-h-14 items-center justify-center gap-2 rounded-control bg-action px-3 text-center font-medium text-on-action"
        >
          <NavIcon route="chat" />
          {dict.chat.dock.open}
        </Link>
        <SessionLink
          locale={locale}
          scope={practiseScope}
          onClick={onPick}
          className="flex min-h-14 items-center justify-center gap-2 rounded-control border border-border-strong px-3 text-center font-medium text-fg-primary"
        >
          <NavIcon route="practice" />
          {dict.nav.quickPractice}
        </SessionLink>
      </div>

      {MENU_GROUPS.map((group) => (
        <SheetGroup key={group} title={groupLabel(group)}>
          {(groups.find((g) => g.group === group)?.routes ?? []).map((route) => (
            <SheetLink
              key={route.key}
              to={href(locale, route.segment)}
              current={isCurrent(route.segment)}
              onPick={onPick}
              icon={<NavIcon route={route.key} className="text-fg-muted" />}
            >
              {dict.nav[route.key]}
            </SheetLink>
          ))}
        </SheetGroup>
      ))}

      {/* The learner's own space: where they stand, and their settings.
          Signing in is in the bar at every width. */}
      <SheetGroup title={dict.nav.portal}>
        {OWN_MENU.map((route) => (
          <SheetLink
            key={route.key}
            to={href(locale, route.segment)}
            current={isCurrent(route.segment)}
            onPick={onPick}
            icon={<NavIcon route={route.key} className="text-fg-muted" />}
          >
            {dict.nav[route.key]}
          </SheetLink>
        ))}
      </SheetGroup>

      {/* Everything about the project, behind one door. */}
      <Link
        href={href(locale, ABOUT_HUB)}
        prefetch={false}
        onClick={onPick}
        aria-current={aboutCurrent ? "page" : undefined}
        className="mt-8 flex min-h-14 items-center justify-between gap-4 border-t border-border-subtle pt-3 text-base font-medium text-fg-primary"
      >
        {groupLabel("about")}
        <span aria-hidden="true" className="text-fg-muted">
          →
        </span>
      </Link>
    </nav>
  );
}

/** A headed group of pages in the phone menu. */
function SheetGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-7">
      <h2 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{title}</h2>
      <ul className="mt-3 grid grid-cols-safe gap-2 xs:grid-cols-2">{children}</ul>
    </section>
  );
}

/** One page in the phone menu: a whole-tile target with its icon. */
function SheetLink({
  to,
  current,
  onPick,
  icon,
  children,
}: {
  to: string;
  current: boolean;
  onPick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="min-w-0">
      <Link
        href={to}
        prefetch={false}
        onClick={onPick}
        aria-current={current ? "page" : undefined}
        className={`flex min-h-12 items-center gap-2.5 rounded-control border px-3 py-2 text-base ${
          current ? "border-border-strong font-semibold text-fg-primary" : "border-border-subtle text-fg-secondary"
        }`}
      >
        {icon}
        <span className="min-w-0 wrap-anywhere">{children}</span>
      </Link>
    </li>
  );
}
