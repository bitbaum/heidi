import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { LOCALE_TAGS, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import { DISPLAY } from "@/lib/variety/display";
import { branchSiblings, neighboursOf } from "@/lib/variety/neighbours";

/**
 * WHERE AN AREA SITS AMONG THE OTHERS — computed, not claimed. Every number
 * and every name is derived from data the pack already vouches for: the
 * branch, the cantons, the reference town (`neighbours.ts`). Moved out of the
 * area page unchanged, to keep that page readable.
 */
export function AreaAround({ area, locale, t }: { area: (typeof DISPLAY.areas)[number]; locale: Locale; t: Dictionary["dialect"] }) {
  const neighbours = neighboursOf(area, DISPLAY.areas);
  const siblings = branchSiblings(area, DISPLAY.areas);
  const num = (value: number) => new Intl.NumberFormat(LOCALE_TAGS[locale]).format(value);
  return (
    <section aria-labelledby="around" className="mt-12 border-t border-border-subtle pt-10">
      <h2
        id="around"
        className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary"
      >
        {t.aroundTitle}
      </h2>
      <p className="mb-6 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{t.aroundLead}</p>

      <div className="grid grid-cols-safe gap-x-10 gap-y-8 sm:grid-cols-2">
        <div className="min-w-0">
          <h3 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.nearestTitle}</h3>
          <ul className="mt-3 flex flex-col gap-1">
            {neighbours.map((neighbour) => (
              <li key={neighbour.area.id}>
                <Link
                  href={`${href(locale, "dialect")}/${neighbour.area.id}`}
                  className="inline-flex min-h-11 items-center gap-2 wrap-anywhere text-sm text-link underline underline-offset-4 hover:text-accent"
                >
                  {neighbour.area.endonym}
                  <span className="font-mono text-caption text-fg-muted no-underline">
                    {fill(t.kmAway, { km: num(neighbour.km) })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* NEAR AND RELATED ARE DIFFERENT ANSWERS, and the page keeps them
            apart on purpose: Wallisertitsch is a long way from Glarus and
            shares its branch, Aargau is close to Zurich and shares its
            branch. Collapsing the two columns would be telling a learner
            that geography is dialectology. */}
        {siblings.length > 0 && (
          <div className="min-w-0">
            <h3 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.siblingsTitle}</h3>
            <ul className="mt-3 flex flex-col gap-1">
              {siblings.map((sibling) => (
                <li key={sibling.id}>
                  <Link
                    href={`${href(locale, "dialect")}/${sibling.id}`}
                    className="inline-flex min-h-11 items-center wrap-anywhere text-sm text-link underline underline-offset-4 hover:text-accent"
                  >
                    {sibling.endonym}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
