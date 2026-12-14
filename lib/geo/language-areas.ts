import { LANGUAGE_MAP, type MapShapeId } from "./language-map.ts";
import { LANGUAGE_FACTS, MAPPED_LANGUAGES, type MappedLanguageId } from "../config/languages.ts";
import type { SourceId } from "../research/sources.ts";

/**
 * What each area of the language map is, and where a tap on it leads.
 *
 * ONE MAP, TWO KINDS OF AREA. A Swiss German dialect area opens its dialect
 * page (`/dialect/<id>`, the pack's own area id); French, Italian and Romansh
 * open their language page (`/languages/<id>`, the ids of
 * `lib/config/languages`). The lakes and the one German-speaking village of
 * the Jura are drawn and lead nowhere: a shape that is not a link is not
 * offered as one.
 */
export type MapArea =
  | { id: MapShapeId; kind: "dialect"; path: string }
  | { id: MapShapeId; kind: "language"; language: MappedLanguageId; path: string };

export function isMappedLanguage(value: string): value is MappedLanguageId {
  return (MAPPED_LANGUAGES as readonly string[]).includes(value);
}

const SILENT: readonly string[] = ["water", "de-other"];

/** Every area a reader can open, dialects first, in the map's own order. */
export const MAP_AREAS: readonly MapArea[] = (Object.keys(LANGUAGE_MAP.shapes) as MapShapeId[])
  .filter((id) => !SILENT.includes(id))
  .map((id): MapArea =>
    isMappedLanguage(id) ? { id, kind: "language", language: id, path: `languages/${id}` } : { id, kind: "dialect", path: `dialect/${id}` },
  )
  .sort((a, b) => Number(a.kind === "language") - Number(b.kind === "language"));

/** Areas in another country than Switzerland: drawn with a national border of their own. */
export const OTHER_COUNTRIES: readonly MapShapeId[] = ["liechtensteinerisch"];

/** The shapes that are drawn and are not links. */
export const SILENT_SHAPES = (Object.keys(LANGUAGE_MAP.shapes) as MapShapeId[]).filter((id) => SILENT.includes(id));

/**
 * The areas big enough to carry their name on a wide screen. Measured from
 * the paths rather than listed, so a regenerated map labels what fits: an
 * area is named when its largest piece is wider than its name would be.
 */
export function labelFits(id: MapShapeId, name: string): boolean {
  const d = LANGUAGE_MAP.shapes[id].d;
  let widest = 0;
  for (const piece of d.split("M").filter(Boolean)) {
    const numbers = piece.replace(/[lz]/g, " ").trim().split(/\s+/).map(Number);
    let x = numbers[0]!;
    let min = x;
    let max = x;
    for (let i = 2; i < numbers.length; i += 2) {
      x += numbers[i]!;
      min = Math.min(min, x);
      max = Math.max(max, x);
    }
    widest = Math.max(widest, max - min);
  }
  // A label of this many letters is about 9 units a letter wide at the size
  // the map draws it (`text-xs` on a map at least 768px wide).
  return widest >= name.length * 9 + 40;
}

/** What the map itself is drawn and coloured from. */
export const MAP_SOURCES: readonly SourceId[] = ["swisstopo-boundaries", "bfs-sprachgebiete-2020"];

export function mapSources(): SourceId[] {
  return [...new Set([...MAP_SOURCES, ...MAPPED_LANGUAGES.flatMap((id) => LANGUAGE_FACTS[id].sources)])];
}
