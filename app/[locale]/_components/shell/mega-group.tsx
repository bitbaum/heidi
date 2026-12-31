"use client";

import Link from "next/link";
import type { ChromeWords } from "@/lib/i18n/chrome-words";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { useDisplay } from "../course/use-display";

/**
 * The dialect areas under the «Lernen» panel's cards (sitekit's `group.extra`).
 *
 * One quiet wrapped line, which is a list you scan rather than a grid you
 * read — and the one Heidi actually teaches is marked, because "eleven areas
 * exist, we teach this one" is the true shape. The panel itself closes when
 * one of these is followed (sitekit's `MenuDismiss`).
 */
export function DialectLine({ locale, dict }: { locale: Locale; dict: ChromeWords }) {
  const display = useDisplay();
  // Only a course with dialect areas has a line of them; the others had the heading over nothing.
  if (display.areas.length === 0) return null;
  return (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
      <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">{dict.dialect.areasTitle}</span>
      {display.areas.map((area) => (
        <Link
          key={area.id}
          href={`${href(locale, "dialect")}/${area.id}`}
          prefetch={false}
          lang={display.tag}
          dir={display.dir}
          title={area.taught ? dict.dialect.taught : undefined}
          className={`whitespace-nowrap text-sm ${
            area.taught ? "font-semibold text-dialect hover:text-accent" : "text-fg-secondary hover:text-fg-primary"
          }`}
        >
          {area.endonym}
        </Link>
      ))}
    </div>
  );
}
