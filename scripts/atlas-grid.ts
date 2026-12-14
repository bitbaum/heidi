/**
 * Builds `lib/variety/packs/gsw-atlas.ts` from the digitised Sprachatlas der
 * deutschen Schweiz (SDS, survey 1939–58) that dialektkarten.ch publishes.
 *
 *   pnpm run atlas:grid            fetch, aggregate, write
 *   pnpm run atlas:grid -- FILE    the same from a saved copy of the index
 *
 * WHAT IS KEPT, AND WHY ONLY THAT. The index ties every variant of every map
 * to its survey points. We keep, per map and per dialect area, how many of
 * the area's places show each form, plus the distances computed from those
 * counts. No coordinates, no point lists, no map drawings: counts and the map
 * number to cite. The site states no licence (the SDS volumes are © Francke
 * 1962–1997); whether we may ship more than per-form citations is the owner's
 * question to sprachatlas.ch / UZH, recorded in
 * `docs/product/dialects-and-scale-2026-12.md`.
 *
 * THE OUTPUT IS GENERATED. It is never edited by hand: change this script and
 * run it again. `lib/dialects/grid.test.ts` holds the file to its shape.
 */
import { readFileSync, writeFileSync } from "node:fs";

const INDEX_URL = "https://dialektkarten.ch/static/geojson/swg_v3/featuremaps.json";
const OUT = new URL("../lib/variety/packs/gsw-atlas.ts", import.meta.url);

/**
 * SDS canton codes → the pack's dialect areas (`family.areas`). The SDS writes
 * BA for both Basel cantons, UW for Obwalden and Nidwalden, AP for both
 * Appenzells and WS for Valais. TI holds the Walser village of Bosco/Gurin,
 * which belongs to no area of ours and is left out.
 */
const AREA_OF: Record<string, string> = {
  ZH: "zueriduetsch",
  BE: "baerndueuetsch",
  BA: "baseldytsch",
  LU: "innerschwyzertuetsch",
  UR: "innerschwyzertuetsch",
  SZ: "innerschwyzertuetsch",
  UW: "innerschwyzertuetsch",
  ZG: "innerschwyzertuetsch",
  SG: "ostschwiizertuetsch",
  TG: "ostschwiizertuetsch",
  AP: "ostschwiizertuetsch",
  SH: "ostschwiizertuetsch",
  AG: "aargauerdueuetsch",
  GL: "glarnertueuetsch",
  SO: "solothurnerdueuetsch",
  FR: "seyslerdueuetsch",
  GR: "buendnerdueuetsch",
  WS: "wallisertitsch",
};
const AREAS = [...new Set(Object.values(AREA_OF))];
const REFERENCE = "zueriduetsch";

/** SDS volumes I–III map sounds and forms; IV–VIII map words. */
const isWordMap = (volume: number) => volume >= 4;

type RawMap = { fileid: string; title: string; variants: { id: string; name: string; points: string[] }[] };

const raw: RawMap[] = process.argv[2]
  ? JSON.parse(readFileSync(process.argv[2], "utf8"))
  : await (await fetch(INDEX_URL)).json();

const canton = (point: string) => /^[A-Z]+/.exec(point)?.[0] ?? "";

/** «nüd, nüt (2 Symbole)» → «nüd, nüt»: the parenthesis describes the drawing. */
const label = (name: string) => name.replace(/\s*\([^)]*\)\s*$/, "").trim();

type AreaCount = { places: number; forms: [string, number][] };
type Map = { id: string; title: string; volume: number; areas: Record<string, AreaCount> };

const maps: Map[] = raw.map((m) => {
  const [numbers, title] = m.title.split(": ");
  const id = numbers!.split(",")[0]!.trim();
  const places: Record<string, Set<string>> = {};
  const counts: Record<string, Record<string, number>> = {};
  for (const v of m.variants) {
    for (const point of v.points) {
      const area = AREA_OF[canton(point)];
      if (!area) continue;
      (places[area] ??= new Set()).add(point);
      const forms = (counts[area] ??= {});
      forms[label(v.name)] = (forms[label(v.name)] ?? 0) + 1;
    }
  }
  const areas: Record<string, AreaCount> = {};
  for (const area of AREAS) {
    if (!places[area]) continue;
    const forms = Object.entries(counts[area]!).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    areas[area] = { places: places[area]!.size, forms };
  }
  return { id, title: title!.trim(), volume: Number(id.split("/")[0]), areas };
});

/** The form(s) most places in an area show on one map. */
const majority = (count: AreaCount | undefined): Set<string> | undefined => {
  if (!count || count.forms.length === 0) return undefined;
  const top = count.forms[0]![1];
  return new Set(count.forms.filter(([, n]) => n === top).map(([f]) => f));
};

/** On how many maps two areas' commonest forms share nothing. */
function distance(a: string, b: string, words: boolean | null): [number, number] {
  let differ = 0;
  let compared = 0;
  for (const map of maps) {
    if (words !== null && isWordMap(map.volume) !== words) continue;
    const x = majority(map.areas[a]);
    const y = majority(map.areas[b]);
    if (!x || !y) continue;
    compared += 1;
    if (![...x].some((f) => y.has(f))) differ += 1;
  }
  return [differ, compared];
}

const pairs: Record<string, Record<string, { all: [number, number]; sounds: [number, number]; words: [number, number] }>> = {};
for (const a of AREAS) {
  pairs[a] = {};
  for (const b of AREAS) {
    if (a === b) continue;
    pairs[a]![b] = { all: distance(a, b, null), sounds: distance(a, b, false), words: distance(a, b, true) };
  }
}

const wordMaps = maps.filter((m) => isWordMap(m.volume));
const fetched = new Date().toISOString().slice(0, 10);

const body = `/* GENERATED by scripts/atlas-grid.ts on ${fetched}. Do not edit: change the script and run it again. */
import type { AtlasData } from "../../dialects/atlas-types.ts";

/**
 * The Sprachatlas der deutschen Schweiz (SDS, survey 1939–58), digitised at
 * dialektkarten.ch, counted per dialect area: how many of an area's surveyed
 * places show each form. ${maps.length} maps read, ${wordMaps.length} of them
 * about words; the rest (sounds and forms) feed only the distances.
 */
export const SDS_ATLAS: AtlasData = {
  source: "dialektkarten-sds",
  url: ${JSON.stringify(INDEX_URL)},
  fetched: ${JSON.stringify(fetched)},
  reference: ${JSON.stringify(REFERENCE)},
  mapsRead: ${maps.length},
  words: [
${wordMaps.map(({ id, title, areas }) => `    ${JSON.stringify({ id, title, areas })},`).join("\n")}
  ],
  distances: {
${Object.entries(pairs).map(([a, row]) => `    ${JSON.stringify(a)}: ${JSON.stringify(row)},`).join("\n")}
  },
};
`;
writeFileSync(OUT, body);
console.log(`wrote ${OUT.pathname}: ${maps.length} maps, ${wordMaps.length} word maps, ${AREAS.length} areas`);
