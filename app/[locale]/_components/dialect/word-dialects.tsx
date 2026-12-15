import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { DISPLAY } from "@/lib/variety/display";
import { GRID } from "@/lib/dialects/grid-active";
import { cellOf, headline, mapsOfWord, referenceDisagreements } from "@/lib/dialects/grid";
import { SOURCES, type SourceId } from "@/lib/research/sources";
import { MyDialectMark } from "./my-dialect-mark";

/**
 * One headword across the dialect areas: mock-up 2 of
 * `docs/product/mockups/dialects-2026-12.html`, built.
 *
 * The taught area first, the rest in the pack's order. Every form is the
 * atlas's own label with the share of the area's surveyed places that show
 * it; an area the atlas does not answer says «not recorded yet» and never
 * borrows the taught form. Where the atlas's Zurich is not the course's
 * Zurich, the page says so instead of hiding it.
 */
export function WordDialects({ target, t, mine }: { target: string; t: Dictionary["dialect"]["grid"]; mine: string }) {
  if (!GRID) return null;
  const map = mapsOfWord(GRID, target)[0];
  if (!map) return null;
  const source = GRID.atlas.source;
  const ref = GRID.atlas.reference;
  const areas = [...DISPLAY.areas].sort((a, b) => Number(b.id === ref) - Number(a.id === ref));
  const differs = referenceDisagreements(GRID, source).find((d) => d.map === map.id);
  const cite = SOURCES[source as SourceId];

  return (
    <section aria-labelledby="word-dialects" data-word-dialects className="mt-8 border-t border-border-subtle pt-6">
      <h2 id="word-dialects" className="font-heading text-lg font-semibold text-fg-primary">
        {t.wordsTitle}
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-fg-muted">{t.wordsLead}</p>
      <table className="mt-4 w-full border-collapse text-base">
        <tbody>
          {areas.map((area) => {
            const cell = cellOf(map, area.id, source);
            const own = area.id === ref;
            return (
              <tr key={area.id} className={`border-b border-border-subtle ${own ? "bg-surface-page" : ""}`}>
                <th scope="row" className="py-2 pr-3 text-left align-top text-sm font-normal text-fg-muted">
                  <span lang={DISPLAY.tag} dir={DISPLAY.dir}>{area.endonym}</span>
                  <MyDialectMark area={area.id} label={mine} className="ml-2" />
                  {own && <span className="block text-caption">{t.yours}: <span lang={DISPLAY.tag} dir={DISPLAY.dir} className="text-dialect">{target}</span></span>}
                </th>
                <td className="py-2 align-top">
                  {cell.kind === "unknown" ? (
                    <span className="text-sm text-fg-muted">{t.unknown}</span>
                  ) : (
                    <ul className="flex flex-col gap-0.5">
                      {cell.forms.slice(0, 2).map((f) => (
                        <li key={f.form} className="flex items-baseline justify-between gap-3">
                          <span lang={DISPLAY.tag} dir={DISPLAY.dir} className="font-medium text-dialect">{headline(f.form)}</span>
                          <span className="whitespace-nowrap font-mono text-caption text-fg-muted">{f.percent} %</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {differs && (
        <p className="mt-3 text-sm leading-relaxed text-fg-secondary" data-word-dialects-differs>
          {fill(t.refDiffers, { forms: headline(differs.atlas[0]!.form) })}
        </p>
      )}
      <p className="mt-3 text-sm text-fg-muted">
        {t.source}:{" "}
        <a href={cite.url} rel="noreferrer" className="text-link underline underline-offset-4 hover:text-accent">
          SDS {map.id} «{map.title}»
        </a>
        {" · "}
        {t.atlasNote}
      </p>
    </section>
  );
}
