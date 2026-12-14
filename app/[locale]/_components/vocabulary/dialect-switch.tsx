import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { DISPLAY } from "@/lib/variety/display";
import { GRID } from "@/lib/dialects/grid-active";
import { DialectSelect } from "./dialect-select";

/**
 * The Wortschatz «Mundart» switch: one compact dropdown, each choice opening
 * the atlas's words in that dialect (`vocabulary/dialects/<area>`). It was a
 * row of twelve buttons, six rows deep on a phone, above the words it was
 * for. The course's own area is the Wortschatz itself and leads there.
 */
export function DialectSwitch({ locale, current, title, lead }: { locale: Locale; current?: string; title: string; lead?: string }) {
  if (!GRID) return null;
  const ref = GRID.atlas.reference;
  const vocab = href(locale, "vocabulary");
  const options = DISPLAY.areas.map((area) => ({ id: area.id, name: area.endonym, href: area.id === ref ? vocab : `${vocab}/dialects/${area.id}` }));
  return (
    <div className="mt-8 max-w-measure" data-dialect-switch>
      <DialectSelect label={title} options={options} value={current ?? ref} />
      {lead && <p className="mt-2 text-sm leading-relaxed text-fg-muted">{lead}</p>}
    </div>
  );
}
