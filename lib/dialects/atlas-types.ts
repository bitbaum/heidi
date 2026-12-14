/**
 * The shape of an atlas counted per dialect area (`scripts/atlas-grid.ts`).
 * Language-neutral: any variety family with a dialect atlas fills the same
 * shape, keyed by the pack's own `DialectArea.id`s.
 */

/** [form as the atlas labels it, number of the area's surveyed places showing it]. */
export type AtlasForm = readonly [form: string, places: number];

export type AtlasAreaCount = {
  /** Surveyed places of the area that answer this map. */
  places: number;
  /** Commonest first. A place can show more than one form. */
  forms: readonly AtlasForm[];
};

export type AtlasWordMap = {
  /** The atlas's own map number, e.g. "4/167": what a citation names. */
  id: string;
  /** The map's Standard German title, e.g. "nicht". */
  title: string;
  areas: Readonly<Record<string, AtlasAreaCount>>;
};

/** [maps on which the two areas' commonest forms share nothing, maps both answer]. */
export type Differ = readonly [differ: number, compared: number];

export type AtlasData = {
  source: string;
  url: string;
  /** ISO date the index was fetched. */
  fetched: string;
  /** The area the course teaches; its column is compared, never typed. */
  reference: string;
  mapsRead: number;
  words: readonly AtlasWordMap[];
  /** Per pair of areas: over all maps, over sound maps, over word maps. */
  distances: Readonly<Record<string, Readonly<Record<string, { all: Differ; sounds: Differ; words: Differ }>>>>;
};
