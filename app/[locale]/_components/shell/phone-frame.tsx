"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SiteTabBar, type LinkProps } from "@bitbaum/sitekit/react";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { placeOf, TABS, type Tab } from "@/lib/phone/frame";
import { NavIcon } from "./nav-icon";

/** The path below the locale: `/en/situations/x` is `situations/x`. */
function useRest(): string {
  const parts = usePathname().split("/").filter(Boolean);
  return (parts.length > 0 && isLocale(parts[0]) ? parts.slice(1) : parts).join("/");
}

function TabLink(props: LinkProps) {
  return <Link prefetch={false} {...props} />;
}

/**
 * The top of a phone screen: the way back, with the name of where it leads.
 * On the five screens the buttons open there is nothing to go back to: a
 * learner's show `course` there, what they are learning and the way to
 * another course (`course/course-chip.tsx`). Without one it is only the mark
 * `globals.css` hides the site's header and footer by.
 *
 * THE SAME ROW FROM 1024 TO 1535px, under the site's header: there the bar
 * holds the whole navigation and has no room for the course's name
 * (`CourseSwitcher`), so a laptop's window named the course nowhere. Below
 * 1024 and from 1536 the header says it.
 */
export function PhoneTop({ locale, names, back, course }: { locale: Locale; /** Page names by path segment. */ names: Readonly<Record<string, string>>; back: string; /** The course button, where the site teaches more than one. */ course?: React.ReactNode }) {
  const place = placeOf(useRest());
  if (place.frame === "site") return null;
  if (place.back === null) {
    // The chat names the course under its own title: a second bar above its header took a line of the conversation.
    if (!course || place.area !== "learner" || place.tab === "heidi") return <div data-app-frame="root" hidden />;
    return (
      <div data-app-frame="root" data-app-course className="pt-[env(safe-area-inset-top)] md:hidden lg:block 2xl:hidden print:hidden">
        {/* On a wide window, in line with the page under it (`Shell`). */}
        <div className="lg:mx-auto lg:w-full lg:max-w-shell lg:px-8">{course}</div>
      </div>
    );
  }
  return (
    <div data-app-frame="page" className="sticky top-0 z-30 bg-surface-page/95 pt-[env(safe-area-inset-top)] backdrop-blur md:hidden print:hidden">
      <Link href={href(locale, place.back)} prefetch={false} className="inline-flex h-12 max-w-full items-center gap-1.5 pl-3 pr-5 text-base font-medium text-fg-primary" data-app-back>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
          <path d="M15 5 8 12l7 7" />
        </svg>
        <span className="truncate">{names[place.back] ?? back}</span>
      </Link>
    </div>
  );
}

/** The learner's five buttons. The back office and a team's page draw their own (`AppTabs`). */
export function PhoneTabs({ locale, words, label }: { locale: Locale; words: Readonly<Record<Tab, string>>; label: string }) {
  const place = placeOf(useRest());
  if (place.frame === "site" || place.area !== "learner") return null;
  return <AppTabs label={label} items={TABS.map((t) => ({ href: href(locale, t.segment), label: words[t.id], icon: t.icon, current: t.id === place.tab }))} />;
}

/** A row of three to five buttons at the foot of a phone screen (sitekit's `SiteTabBar`). */
export function AppTabs({ items, label }: { items: readonly { href: string; label: string; icon: string; current: boolean }[]; label: string }) {
  const pathname = usePathname();
  return (
    <SiteTabBar
      label={label}
      currentPath={pathname}
      currentStyle="ink"
      Link={TabLink}
      data={{ "data-app-tabs": "" }}
      // `current` is decided by the caller: the page read stands under one button only.
      items={items.map((item) => ({ path: item.href.slice(1), label: item.label, icon: <NavIcon route={item.icon} />, match: "exact" as const, covers: item.current ? [pathname.slice(1)] : [] }))}
    />
  );
}
