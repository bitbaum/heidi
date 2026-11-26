import Link from "next/link";
import { SECTORS, type SectorLocale } from "@/lib/config/sectors";

/**
 * THE WAY IN. Six names, and the one you are reading is marked.
 *
 * Links rather than a control, so a sector is shareable and the back button
 * works — and so the page still navigates with no JavaScript, which matters
 * more here than anywhere else on the site: the reader is often on a
 * locked-down machine in an institution.
 *
 * On a phone the six names are a list, one under the other with hairlines
 * between, the way every list here is: as chips they wrapped into a ragged
 * stack of six boxes of six widths. From `sm` there is room for one row of
 * chips, and they are chips again.
 *
 * Sector names are German and English, like the rest of this argument —
 * declared with `lang`, so a screen reader switches voice and
 * `audit:language` reads a decision rather than a leak.
 */
export function SectorChooser({
  base,
  chosen,
  lang,
  label,
  allLabel,
}: {
  /** The page's own address; a sector is `?sector=<id>` on it. */
  base: string;
  chosen: string | null;
  lang: SectorLocale;
  label: string;
  allLabel: string;
}) {
  return (
    <nav aria-label={label} className="mt-8">
      <h2 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{label}</h2>
      <ul
        lang={lang}
        className="grid-cols-safe mt-3 flex flex-col divide-y divide-border-subtle border-y border-border-subtle sm:flex-row sm:flex-wrap sm:gap-2 sm:divide-y-0 sm:border-y-0"
      >
        {SECTORS.map((sector) => {
          const current = sector.id === chosen;
          return (
            <li key={sector.id} className="min-w-0">
              <Link
                href={`${base}?sector=${sector.id}`}
                aria-current={current ? "page" : undefined}
                className="flex min-h-12 items-center justify-between gap-3 text-base font-medium text-fg-primary aria-[current=page]:font-semibold sm:choice sm:inline-flex sm:min-h-11 sm:px-4 sm:text-sm"
              >
                {sector.name[lang]}
                <span aria-hidden="true" className="shrink-0 text-fg-muted sm:hidden">
                  {current ? "✓" : "→"}
                </span>
              </Link>
            </li>
          );
        })}
        {chosen && (
          <li className="min-w-0">
            <Link
              href={base}
              className="inline-flex min-h-12 items-center text-base text-link underline underline-offset-4 hover:text-accent sm:min-h-11 sm:px-3 sm:text-sm"
            >
              {allLabel}
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
