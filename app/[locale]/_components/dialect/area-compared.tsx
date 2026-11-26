import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { DISPLAY } from "@/lib/variety/display";
import { CELLS, DIALECTS, ITEMS, REFERENCE } from "@/lib/dialects/register";
import { recogniseRows } from "@/lib/dialects/compare";
import { DialectProfile } from "./dialect-profile";
import { DialectCompare } from "./dialect-compare";
import { lessonHrefs } from "./lesson-hrefs";

/**
 * What a learner meets in one compared area: the same profile as on the
 * overview, then the same words here and in Zurich — the comparison itself,
 * opened on this pair, so the reader can switch either side.
 *
 * Only for the areas the register covers; the page shows neither for the
 * others rather than a thinner, guessed version.
 */
export function AreaCompared({ id, name, locale, T }: { id: string; name: string; locale: Locale; T: Dictionary["dialects"] }) {
  const nameOf = (area: string) => DISPLAY.areas.find((a) => a.id === area)?.endonym ?? area;
  return (
    <>
      <section aria-label={name} className="pt-10">
        <DialectProfile name={name} words={T.areas[id as keyof typeof T.areas]} forms={recogniseRows(id)} tag={DISPLAY.tag} taught={id === REFERENCE} t={T} intro={false} />
      </section>
      {id !== REFERENCE && (
        <section aria-labelledby="compare" className="mt-12 border-t border-border-subtle pt-10">
          <h2 id="compare" className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">
            {T.inCompare}
          </h2>
          <p className="mb-6 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{T.inCompareLead}</p>
          <DialectCompare
            cells={CELLS}
            items={ITEMS}
            dialects={DIALECTS.map((d) => ({ id: d, name: nameOf(d) }))}
            initial={[REFERENCE, id]}
            tag={DISPLAY.tag}
            lessons={lessonHrefs(locale)}
            t={T}
          />
          <Link href={`${href(locale, "dialect")}#compare`} className="mt-4 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {T.inCompareAll} →
          </Link>
        </section>
      )}
    </>
  );
}
