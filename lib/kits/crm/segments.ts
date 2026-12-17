/**
 * CUSTOMER TYPES (segments) as data: who a product sells to, how big that
 * market is, what to say to them, and where their lists come from.
 *
 * A product ships its own types as DEFAULTS (Heidi: `config/growth.ts`);
 * the workspace stores what someone changed or added (`crm_segments`). The
 * two are merged here, field by field, so a type added in the back office
 * needs no code, and a default the product improves still reaches a
 * workspace that never touched that field.
 *
 * Every market figure carries its source, as every fact in the CRM does: a
 * figure nobody can open is not shown.
 */

/** One official number about a market, with where it was read. */
export type Figure = {
  /** What is counted, as a person would say it: "Alters- und Pflegeheime". */
  label: string;
  value: number;
  /** "Betriebe", "Betten", "Beschäftigte", "%". */
  unit: string;
  /** Where it counts: "CH", "ZH". */
  area: string;
  /** The year the data is for. */
  year: number;
  /** Who published it: "BFS, SOMED". */
  source: string;
  url: string;
  /** The words or the table cell it was read from. */
  quote?: string;
  /** When it was read (ISO date). */
  seen: string;
  note?: string;
};

/** Where a list of this type's organisations can be had, and on what terms. */
export type LeadSource = {
  label: string;
  url: string;
  /** What it holds: "329 Heime mit Adresse, Telefon und Betten". */
  covers: string;
  /** What its terms allow, when they limit use. */
  terms?: string;
};

export type Profile = {
  /** Lowercase id, stable: it keys accounts and events. */
  id: string;
  name: string;
  /** What size means for this type ("beds", "staff"), as the lists give it. */
  sizeUnit?: string;
  /** Who reads what we write: the deciders, in a phrase. */
  audience?: string;
  /** Whom to ask for, most likely first: "Leitung Bildung", "Pflegedienstleitung". */
  roles?: string[];
  /** Their problem, in their room. */
  pain?: string;
  /** What the product does about it today. Present tense. */
  promise?: string;
  /** The offer: what saying yes costs them. */
  offer?: string;
  /** What is never written to them, however tempting. */
  avoid?: string[];
  /** The one page a first message links to. */
  proof?: string;
  figures?: Figure[];
  sources?: LeadSource[];
  /** Added in the back office (no product default). */
  custom?: boolean;
  /** Not offered for new work (kept for the accounts that have it). */
  hidden?: boolean;
};

/** The profile's free-text fields: every field whose value is a string, apart from the id. */
export type ProfileTextField = Exclude<{ [K in keyof Profile]-?: NonNullable<Profile[K]> extends string ? K : never }[keyof Profile], "id">;

/** A record rather than a list, so the compiler says when a text field is added and not listed. */
const TEXT_FIELDS: Record<ProfileTextField, true> = { name: true, sizeUnit: true, audience: true, pain: true, promise: true, offer: true, proof: true };
export const PROFILE_TEXT_FIELDS = Object.keys(TEXT_FIELDS) as ProfileTextField[];

/** A segment id from a name: "Hotels & Gastro" → "hotels-gastro". */
export function segmentId(name: string): string {
  return name
    .toLowerCase()
    .replace(/[äöü]/g, (c) => ({ ä: "ae", ö: "oe", ü: "ue" })[c]!)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

/**
 * The product's defaults with the workspace's changes on top, in the
 * defaults' order, then the types added in the workspace. A stored field
 * that is empty does not erase a default: to drop a type, hide it.
 */
export function mergeProfiles(defaults: readonly Profile[], stored: readonly (Partial<Profile> & { id: string })[]): Profile[] {
  const byId = new Map(stored.map((s) => [s.id, s]));
  const filled = (v: unknown) => v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && v.length === 0);
  const over = (base: Profile, s: Partial<Profile> | undefined): Profile => {
    if (!s) return base;
    const out: Profile = { ...base };
    for (const [k, v] of Object.entries(s)) if (k !== "id" && filled(v)) (out as Record<string, unknown>)[k] = v;
    if (s.hidden !== undefined) out.hidden = s.hidden;
    return out;
  };
  const merged = defaults.map((d) => over(d, byId.get(d.id)));
  const known = new Set(defaults.map((d) => d.id));
  for (const s of stored) if (!known.has(s.id) && s.name) merged.push(over({ id: s.id, name: s.name, custom: true }, s));
  return merged;
}

/** The figure a market line leads with: the workspace's area first, then the largest count of organisations. */
export function headline(profile: Profile, area?: string): Figure | null {
  const figures = profile.figures ?? [];
  if (figures.length === 0) return null;
  const local = area ? figures.filter((f) => f.area === area) : [];
  return (local.length ? local : figures)[0] ?? null;
}
