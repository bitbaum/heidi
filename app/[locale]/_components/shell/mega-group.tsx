"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href, navGroups, type MenuGroup, type RouteKey } from "@/lib/i18n/routes";
import { useDisplay } from "../course/use-display";
import { NavCard } from "./nav-card";

/**
 * One group's pages as cards — icon, name, and what is behind it — with the
 * dialect areas under "learn". `onPick` closes the panel when a card is
 * followed.
 *
 * No heading inside it: the trigger the reader just pressed already says
 * «Üben», and repeating it one line below is the menu explaining itself to
 * somebody who is looking at the answer.
 *
 * The dialects follow the pages as one quiet wrapped line, which is a list
 * you scan rather than a grid you read — and the one Heidi actually teaches
 * is marked, because "eleven areas exist, we teach this one" is the true
 * shape.
 */
export function MegaGroup({
  group,
  locale,
  dict,
  isCurrent,
  onPick,
  hidden,
}: {
  group: MenuGroup;
  locale: Locale;
  dict: Dictionary;
  isCurrent: (segment: string) => boolean;
  onPick: () => void;
  /** The menu's pages the request's course has nothing on (`course/offers.ts`). */
  hidden: readonly RouteKey[];
}) {
  const display = useDisplay();
  const routes = navGroups(hidden).find((g) => g.group === group)?.routes ?? [];

  return (
    <div>
      <ul className={`grid gap-3 ${routes.length >= 5 ? "grid-cols-5" : routes.length === 4 ? "grid-cols-4" : "grid-cols-3"}`}>
        {routes.map((route) => (
          <li key={route.key} className="min-w-0">
            <NavCard route={route} locale={locale} dict={dict} current={isCurrent(route.segment)} onPick={onPick} narrow={routes.length >= 5} />
          </li>
        ))}
      </ul>
      {/* Only a course with dialect areas has a line of them; the others had the heading over nothing. */}
      {group === "learn" && display.areas.length > 0 && (
        <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-border-subtle pt-4">
          <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">{dict.dialect.areasTitle}</span>
          {display.areas.map((area) => (
            <Link
              key={area.id}
              href={`${href(locale, "dialect")}/${area.id}`}
              prefetch={false}
              onClick={onPick}
              lang={display.tag} dir={display.dir}
              title={area.taught ? dict.dialect.taught : undefined}
              className={`whitespace-nowrap text-sm ${
                area.taught ? "font-semibold text-dialect hover:text-accent" : "text-fg-secondary hover:text-fg-primary"
              }`}
            >
              {area.endonym}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
