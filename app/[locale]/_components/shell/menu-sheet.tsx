"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dictionary } from "@/lib/i18n";
import { LOCALE_NAMES, MENU_ORDER, isLocale, type Locale } from "@/lib/i18n/locales";
import { ABOUT_HUB, href, MENU_GROUPS, navGroups, OWN_MENU, WELCOME, type NavGroup, type Route, type RouteKey } from "@/lib/i18n/routes";
import { ADULT_NAV_GROUP, menuFor } from "@/lib/domain/social/child";
import { useChildProfile } from "../social/use-child";
import { useBrowserStore } from "@/lib/browser/store";
import { focusScope } from "@/lib/domain/practice/focus";
import { focusStore } from "@/lib/browser/focus-store";
import { FeedbackLink } from "./feedback-link";
import { LanguageLink } from "./language-link";
import { NavIcon } from "./nav-icon";
import { SessionLink } from "../session/links";
import { ThemeRow } from "./theme-control";
import { SECTOR_PAGE, SECTORS, sectorLocale } from "@/lib/config/sectors";

/**
 * What the phone menu holds, top to bottom, in the order of how often it is
 * wanted:
 *
 *   1. ONE filled button — practise now. A returning learner opens the menu
 *      to carry on; that is one press, and it honours their own situations.
 *   2. The two doors that are always open: the start page and Heidi.
 *   3. What there is to learn, and what you do with it.
 *   4. Your settings, and one entry for everything about the project.
 *   5. The two things you set once: the language and light or dark.
 *
 * ROWS, NOT TILES. It was a grid of fourteen bordered boxes in two columns:
 * every page the same weight as every other, a bare noun in each, and the eye
 * had to read them all. A row has room for a line saying WHAT IS BEHIND IT
 * (`nav.blurbs`, the words the wide menu already used), so a newcomer can
 * choose without opening four pages to find out, and a list with hairlines is
 * calmer than a wall of boxes.
 *
 * `SiteHeader` owns the sheet's frame, its layer and how it is dismissed.
 */
export function MenuSheet({
  locale,
  dict,
  isCurrent,
  aboutCurrent,
  groupLabel,
  onPick,
  course,
  hidden,
}: {
  locale: Locale;
  dict: Dictionary;
  isCurrent: (segment: string) => boolean;
  aboutCurrent: boolean;
  groupLabel: (group: NavGroup) => string;
  /** Closes the sheet when a destination is followed. */
  onPick: () => void;
  /** «Course: Zurich German», first, when the site teaches more than one (`CourseMenuRow`). */
  course?: React.ReactNode;
  /** The menu's pages the request's course has nothing on (`course/offers.ts`). */
  hidden: readonly RouteKey[];
}) {
  // X01: a child's profile has no adult social heading or route (`lib/domain/social/child.ts`).
  const child = useChildProfile();
  const groups = menuFor(navGroups(hidden), child);
  const menuGroups = MENU_GROUPS.filter((g) => !child || g !== ADULT_NAV_GROUP);
  const blurbs = dict.nav.blurbs as Record<string, string | undefined>;
  // "Practise" means this learner's own situations once they have chosen.
  const practiseScope = focusScope(useBrowserStore(focusStore));
  const pathname = usePathname();
  // The path below the locale, so changing language keeps you on this page.
  const parts = pathname.split("/").filter(Boolean);
  const rest = (parts.length > 0 && isLocale(parts[0]) ? parts.slice(1) : parts).join("/");

  const row = (route: Route, blurb = blurbs[route.key]) => (
    <SheetRow
      key={route.key}
      to={href(locale, route.segment)}
      current={isCurrent(route.segment)}
      onPick={onPick}
      icon={route.key}
      label={dict.nav[route.key]}
      blurb={blurb}
    />
  );
  const [home, settings] = OWN_MENU;

  return (
    <nav aria-label={dict.nav.menu} className="mx-auto w-full max-w-shell px-5 pb-12 pt-4 sm:px-8">
      {course}
      <SessionLink
        locale={locale}
        scope={practiseScope}
        onClick={onPick}
        className="flex min-h-14 items-center justify-between gap-3 rounded-control bg-action px-5 text-lg font-semibold text-on-action"
      >
        {dict.nav.quickPractice}
        <span aria-hidden="true">→</span>
      </SessionLink>

      <ul className="mt-3">
        {row(home)}
        {/* The chat under the name the bar at the foot of every screen gives it. */}
        <SheetRow
          to={href(locale, "chat")}
          current={isCurrent("chat")}
          onPick={onPick}
          icon="chat"
          label={dict.chat.dock.open}
          blurb={blurbs.chat}
        />
      </ul>

      {menuGroups.map((group) => (
        <section key={group} className="mt-6">
          <h2 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{groupLabel(group)}</h2>
          <ul className="mt-1">{(groups.find((g) => g.group === group)?.routes ?? []).map((r) => row(r))}</ul>
        </section>
      ))}

      {/* ACCOUNT: what is the person's own. The plans sat between the start
          page and the chat, the settings under the organisations; one heading
          holds both now (G, 2026-12-06: the menu "could be a little bit messy"). */}
      <section className="mt-6" data-menu-account>
        <h2 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{dict.nav.groupAccount}</h2>
        <ul className="mt-1">
          <SheetRow to={href(locale, "plans")} current={isCurrent("plans")} onPick={onPick} icon="plans" label={dict.nav.plans} blurb={blurbs.plans} />
          {row(settings)}
        </ul>
      </section>

      {/* ABOUT HEIDI: the page a visitor sees (signed in, `/` is the
          dashboard, so this is the only way back to it) and the project's
          own pages behind their hub. */}
      <section className="mt-6" data-menu-about>
        <h2 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{groupLabel("about")}</h2>
        <ul className="mt-1">
          <SheetRow to={href(locale, WELCOME)} current={isCurrent(WELCOME)} onPick={onPick} icon="welcome" label={dict.nav.welcome} blurb={blurbs.welcome} />
          <SheetRow to={href(locale, ABOUT_HUB)} current={aboutCurrent} onPick={onPick} icon="about" label={dict.nav.about} blurb={blurbs.aboutHub} />
        </ul>
      </section>

      {/* Heidi for organisations, with each kind of organisation one tap away. */}
      <section className="mt-6" data-menu-orgs>
        <h2 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{dict.nav.organisations}</h2>
        <ul className="mt-1">
          <SheetRow
            to={href(locale, "organisations")}
            current={isCurrent("organisations") && !SECTORS.some((s) => isCurrent(`organisations/${s.id}`))}
            onPick={onPick}
            icon="organisations"
            label={SECTOR_PAGE.back[sectorLocale(locale)]}
            blurb={blurbs.organisations}
          />
          {SECTORS.map((sector) => (
            <SheetRow
              key={sector.id}
              to={href(locale, `organisations/${sector.id}`)}
              current={isCurrent(`organisations/${sector.id}`)}
              onPick={onPick}
              label={sector.name[sectorLocale(locale)]}
            />
          ))}
        </ul>
      </section>

      {/* SET ONCE, so last: the language and the appearance. Both used to
          hold a box in the bar at every width. The language is a native
          disclosure — closed it is one line naming the current one, and it
          opens without JavaScript; the choices are links, so each language
          stays crawlable and keeps you on the page you are reading. */}
      <div className="mt-6 flex flex-col gap-4 rounded-control bg-surface-raised p-4">
        <details className="group">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
            <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">{dict.footer.languageTitle}</span>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-fg-primary">
              {LOCALE_NAMES[locale]}
              <svg aria-hidden="true" width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" className="transition-transform group-open:rotate-180">
                <path d="M2 4.5 6 8.5 10 4.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </summary>
          <ul className="mt-1 grid grid-cols-2 gap-x-4">
            {MENU_ORDER.map((l) => (
              <li key={l}>
                <LanguageLink
                  language={l}
                  href={rest ? `/${l}/${rest}` : `/${l}`}
                  hrefLang={l}
                  lang={l}
                  prefetch={false}
                  onClick={onPick}
                  aria-current={l === locale ? "true" : undefined}
                  className={`inline-flex min-h-11 min-w-11 items-center break-words text-sm ${
                    l === locale ? "font-semibold text-fg-primary" : "text-fg-secondary"
                  }`}
                >
                  {LOCALE_NAMES[l]}
                </LanguageLink>
              </li>
            ))}
          </ul>
        </details>
        <ThemeRow t={dict.settings.theme} />
      </div>
      {/* The feedback widget's launcher, drawn here instead of floating on
          the page — see `feedback-link.tsx`. Nothing without the widget. */}
      <FeedbackLink label={dict.shell.feedback} className="mt-4 text-sm font-medium text-fg-secondary" />
    </nav>
  );
}

/** One page in the phone menu: a whole-row target, its icon, and what is there. */
function SheetRow({
  to,
  current,
  onPick,
  icon,
  label,
  blurb,
}: {
  to: string;
  current: boolean;
  onPick: () => void;
  /** Absent for a row under another row (a kind of organisation): indented to the label. */
  icon?: string;
  label: string;
  blurb?: string;
}) {
  return (
    <li className="min-w-0 border-b border-border-subtle last:border-b-0">
      <Link
        href={to}
        prefetch={false}
        onClick={onPick}
        aria-current={current ? "page" : undefined}
        className="flex min-h-14 items-center gap-3.5 py-2.5"
      >
        {icon ? <NavIcon route={icon} className={current ? "text-fg-primary" : "text-fg-muted"} /> : <span aria-hidden="true" className="w-5 shrink-0" />}
        <span className="min-w-0 flex-1">
          <span className={`block text-base text-fg-primary ${current ? "font-semibold" : "font-medium"}`}>{label}</span>
          {blurb && <span className="block text-sm leading-snug text-fg-muted">{blurb}</span>}
        </span>
        {current && <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-fg-primary" />}
      </Link>
    </li>
  );
}
