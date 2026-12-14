import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { LANGUAGE_MAP, type MapShapeId } from "@/lib/geo/language-map";
import { MAP_AREAS, OTHER_COUNTRIES, SILENT_SHAPES, labelFits, type MapArea } from "@/lib/geo/language-areas";
import { SWISS_LANGUAGES } from "@/lib/config/languages";
import { DISPLAY } from "@/lib/variety/display";
import { MapCaption } from "./map-caption";

/**
 * Switzerland by language, as one map a reader can press.
 *
 * EVERY AREA IS A LINK: a Swiss German dialect area opens its dialect page,
 * French, Italian and Romansh open their language page. The same areas are
 * listed under the map as rows a thumb can hit, because Glarus at 390px is
 * twelve pixels wide. Names sit on the areas that have room for them, from
 * the width at which they can be read; the rest are named by the line under
 * the map when pointed at or focused, and always by the list.
 *
 * WHAT IS DRAWN, AND FROM WHAT. The borders are swisstopo's municipal
 * boundaries; a municipality takes the language region the BFS gives it. The
 * dialect areas are cantons inside the German-speaking region — a handle, not
 * an isogloss — and the note under the map says so. Nothing was drawn by
 * hand: `scripts/build-language-map.py` is the record.
 *
 * One ink and one red, like the rest of the site: the three other languages
 * are told apart by a hatch, not by a colour the tokens do not have.
 */
const HATCH: Record<string, React.ReactNode> = {
  fr: <path d="M0 8L8 0" className="stroke-map-hatch" strokeWidth={1.4} />,
  it: <circle cx={4} cy={4} r={1.4} className="fill-map-hatch" />,
  rm: <path d="M0 4H8" className="stroke-map-hatch" strokeWidth={1.4} />,
};

const PAD = 4;
const W = LANGUAGE_MAP.width + 2 * PAD;
const H = LANGUAGE_MAP.height + 2 * PAD;

export function areaName(area: MapArea): { name: string; lang: string } {
  if (area.kind === "language") {
    const language = SWISS_LANGUAGES.find((l) => l.id === area.language);
    return { name: language?.endonym ?? area.id, lang: language?.tag ?? "und" };
  }
  return { name: DISPLAY.areas.find((a) => a.id === area.id)?.endonym ?? area.id, lang: DISPLAY.tag };
}

function Swatch({ area, taught }: { area: MapArea; taught: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 shrink-0">
      <rect
        width={16}
        height={16}
        rx={2}
        fill={area.kind === "language" ? `url(#lm-${area.id})` : undefined}
        className={area.kind === "dialect" ? "fill-map-land stroke-map-edge" : "stroke-map-edge"}
      />
      {taught && <circle cx={8} cy={8} r={4} className="fill-accent" />}
    </svg>
  );
}

export function LanguageMap({
  locale,
  t,
  selected,
  list = true,
  labels = true,
}: {
  locale: Locale;
  t: Dictionary["dialects"]["map"];
  /** The area whose page this is: drawn filled, and named as the current one. */
  selected?: MapShapeId;
  /** The rows under the map. Off where the page lists the areas itself. */
  list?: boolean;
  /** Names on the map itself, from `md`. Off where the map is drawn small. */
  labels?: boolean;
}) {
  const taught = DISPLAY.areas.find((a) => a.taught)?.id as MapShapeId | undefined;
  const link = (area: MapArea) => href(locale, area.path);
  const named = labels ? MAP_AREAS.map((area) => ({ area, ...areaName(area) })).filter((a) => labelFits(a.area.id, a.name)) : [];
  const at = (id: MapShapeId) => LANGUAGE_MAP.shapes[id].at;

  return (
    <figure className="m-0">
      <MapCaption hint={t.hint}>
        <div className="relative">
          <svg viewBox={`${-PAD} ${-PAD} ${W} ${H}`} role="group" aria-label={t.label} className="block h-auto w-full">
            <defs>
              {Object.entries(HATCH).map(([id, mark]) => (
                <pattern key={id} id={`lm-${id}`} width={8} height={8} patternUnits="userSpaceOnUse">
                  <rect width={8} height={8} className="fill-map-land" />
                  {mark}
                </pattern>
              ))}
            </defs>
            {SILENT_SHAPES.map((id) => (
              <path
                key={id}
                d={LANGUAGE_MAP.shapes[id].d}
                fillRule="evenodd"
                className={id === "water" ? "fill-map-water stroke-map-edge" : "fill-map-land stroke-map-edge"}
                strokeWidth={1}
              />
            ))}
            {MAP_AREAS.map((area) => {
              const { name } = areaName(area);
              const current = area.id === selected;
              return (
                <Link
                  key={area.id}
                  href={link(area)}
                  prefetch={false}
                  aria-label={name}
                  aria-current={current ? "page" : undefined}
                  data-name={name}
                  className="map-area outline-none"
                >
                  <path
                    d={LANGUAGE_MAP.shapes[area.id].d}
                    fillRule="evenodd"
                    strokeLinejoin="round"
                    fill={area.kind === "language" && !current ? `url(#lm-${area.id})` : undefined}
                    className={current ? "fill-accent stroke-fg-primary" : area.kind === "dialect" ? "fill-map-land stroke-map-edge" : "stroke-map-edge"}
                    strokeWidth={1.25}
                  />
                </Link>
              );
            })}
            {/* Another country: Liechtenstein is drawn with its own national
                border, dashed and heavier than any Swiss line, so nobody reads
                it as a canton (`OTHER_COUNTRIES`). */}
            {OTHER_COUNTRIES.map((id) => (
              <path key={`border-${id}`} d={LANGUAGE_MAP.shapes[id].d} fillRule="evenodd" className="fill-none stroke-fg-primary" strokeWidth={2.5} strokeDasharray="6 4" pointerEvents="none" />
            ))}
            {/* The variety taught here: one red dot, above every shape so no
                hover can cover it, and deaf to the pointer so the link under
                it still takes the tap. */}
            {taught && taught !== selected && taught in LANGUAGE_MAP.shapes && (
              <g pointerEvents="none">
                <circle cx={at(taught)[0]} cy={at(taught)[1]} r={11} className="fill-accent" />
                <circle cx={at(taught)[0]} cy={at(taught)[1]} r={21} className="fill-none stroke-accent" strokeWidth={3} />
              </g>
            )}
          </svg>
          {/* Names in HTML over the drawing, so they keep one readable size
              whatever the map's width; deaf to the pointer, like the dot. */}
          {named.map(({ area, name, lang }) => {
            const [x, y] = at(area.id);
            const lift = area.id === taught && taught !== selected ? 34 : 0;
            return (
              <span
                key={area.id}
                lang={lang}
                aria-hidden="true"
                style={{ left: `${((x + PAD) / W) * 100}%`, top: `${((y - lift + PAD) / H) * 100}%` }}
                className={`pointer-events-none absolute hidden -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-sm bg-surface-page/85 px-1 text-xs font-semibold leading-tight md:block ${
                  area.id === selected ? "text-accent" : "text-fg-primary"
                }`}
              >
                {name}
              </span>
            );
          })}
        </div>
      </MapCaption>

      {list && <MapAreaList locale={locale} t={t} selected={selected} className="mt-6 border-t border-border-subtle" />}

      <figcaption className="mt-4 max-w-measure text-sm leading-relaxed text-fg-muted">
        {t.note} <span className="whitespace-nowrap">{t.credit}</span>
      </figcaption>
    </figure>
  );
}

/**
 * Every area of the map as a row a thumb can hit — Glarus is twelve pixels
 * wide at 390. Under the map, or on its own where the page sets the map
 * beside its title. Its swatches use the map's hatches, so it is only ever
 * rendered on a page that draws the map.
 */
export function MapAreaList({ locale, t, selected, className = "" }: { locale: Locale; t: Dictionary["dialects"]["map"]; selected?: MapShapeId; className?: string }) {
  const taught = DISPLAY.areas.find((a) => a.taught)?.id as MapShapeId | undefined;
  return (
    <ul className={`${className} grid grid-cols-safe gap-x-8 min-[440px]:grid-cols-2 lg:grid-cols-3`}>
      {MAP_AREAS.map((area) => {
        const { name, lang } = areaName(area);
        return (
          <li key={area.id} className="min-w-0 border-b border-border-subtle">
            <Link href={href(locale, area.path)} aria-current={area.id === selected ? "page" : undefined} className="group flex min-h-12 items-center gap-3 py-2">
              <Swatch area={area} taught={area.id === taught} />
              <span className="min-w-0 flex-1">
                <span lang={lang} className={`block text-base font-semibold leading-snug ${area.id === selected ? "text-accent" : "text-fg-primary"}`}>
                  {name}
                </span>
                <span className="block text-caption text-fg-muted">{area.id === taught ? t.taught : area.kind === "dialect" ? t.kindDialect : t.kindLanguage}</span>
              </span>
              <span aria-hidden="true" className="shrink-0 text-fg-muted transition-transform group-hover:translate-x-1 group-hover:text-fg-primary motion-reduce:transition-none">
                →
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
