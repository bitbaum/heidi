import Link from "next/link";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { DISPLAY } from "@/lib/variety/display";
import { GRID } from "@/lib/dialects/grid-active";

/**
 * The Wortschatz «Mundart» switch: one link per dialect area, each opening
 * the atlas's words in that dialect (`vocabulary/dialects/<area>`). The
 * course's own area is the Wortschatz itself and leads there.
 */
export function DialectSwitch({ locale, current, title, lead }: { locale: Locale; current?: string; title: string; lead?: string }) {
  if (!GRID) return null;
  const ref = GRID.atlas.reference;
  const vocab = href(locale, "vocabulary");
  return (
    <nav aria-label={title} className="mt-8" data-dialect-switch>
      <h2 className="kicker">{title}</h2>
      {lead && <p className="mt-1 max-w-measure text-sm leading-relaxed text-fg-secondary">{lead}</p>}
      <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
        {DISPLAY.areas.map((area) => {
          const on = area.id === current || (!current && area.id === ref);
          return (
            <li key={area.id}>
              <Link
                href={area.id === ref ? vocab : `${vocab}/dialects/${area.id}`}
                aria-current={on ? "page" : undefined}
                lang={DISPLAY.tag}
                className={`inline-flex min-h-11 items-center rounded-control border px-3 text-sm font-medium transition-colors ${on ? "border-fg-primary bg-fg-primary text-surface-page" : "border-border-strong text-fg-primary hover:bg-surface-raised"}`}
              >
                {area.endonym}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
