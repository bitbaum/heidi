import type { Run } from "../../db/run.ts";
import { mergeProfiles, PROFILE_TEXT_FIELDS, segmentId, type Figure, type LeadSource, type Profile } from "../../kits/crm/segments.ts";
import { SPACE } from "./accounts.ts";

/**
 * Where a workspace's customer types are kept (`crm_segments`): only what
 * someone changed or added. The product's own types are its defaults
 * (`config/segments.ts`, `segmentDefaults`); `profilesIn` merges the two.
 *
 * Every text is cut to a sane length and every list to a few entries here,
 * so a form cannot store a novel; figures and sources keep only the fields
 * they are made of.
 */

type Stored = Partial<Profile> & { id: string };

const MAX_TEXT = 1200;
const text = (v: unknown, max = MAX_TEXT) => (typeof v === "string" && v.trim() ? v.replace(/\s+/g, " ").trim().slice(0, max) : undefined);
const list = (v: unknown, max = 8) =>
  Array.isArray(v)
    ? v
        .map((x) => text(x, 200))
        .filter((x): x is string => !!x)
        .slice(0, max)
    : undefined;

function figuresOf(v: unknown): Figure[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const out: Figure[] = [];
  for (const f of v.slice(0, 20)) {
    if (!f || typeof f !== "object") continue;
    const r = f as Record<string, unknown>;
    const value = Number(r.value);
    const year = Number(r.year);
    const label = text(r.label, 120);
    const url = text(r.url, 500);
    if (!label || !url || !Number.isFinite(value) || !Number.isInteger(year)) continue;
    out.push({ label, value, unit: text(r.unit, 40) ?? "", area: text(r.area, 20) ?? "", year, source: text(r.source, 120) ?? "", url, ...(text(r.quote, 400) ? { quote: text(r.quote, 400)! } : {}), seen: text(r.seen, 10) ?? "", ...(text(r.note, 300) ? { note: text(r.note, 300)! } : {}) });
  }
  return out;
}

function sourcesOf(v: unknown): LeadSource[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const out: LeadSource[] = [];
  for (const s of v.slice(0, 10)) {
    if (!s || typeof s !== "object") continue;
    const r = s as Record<string, unknown>;
    const label = text(r.label, 120);
    const url = text(r.url, 500);
    if (!label || !url) continue;
    out.push({ label, url, covers: text(r.covers, 300) ?? "", ...(text(r.terms, 400) ? { terms: text(r.terms, 400)! } : {}) });
  }
  return out;
}

/** A profile as it may be stored: known fields only, each cut to size. */
export function cleanProfile(p: Partial<Profile>): Omit<Stored, "id"> {
  const out: Omit<Stored, "id"> = {};
  for (const k of PROFILE_TEXT_FIELDS) {
    const v = text(p[k], k === "name" ? 80 : k === "proof" ? 500 : MAX_TEXT);
    if (v) out[k] = v;
  }
  const roles = list(p.roles);
  if (roles?.length) out.roles = roles;
  const avoid = list(p.avoid);
  if (avoid?.length) out.avoid = avoid;
  const figures = figuresOf(p.figures);
  if (figures?.length) out.figures = figures;
  const sources = sourcesOf(p.sources);
  if (sources?.length) out.sources = sources;
  return out;
}

export async function storedProfiles(run: Run, space = SPACE): Promise<Stored[]> {
  const rows = await run(`select id, name, profile, hidden from crm_segments where space = $1 order by created_at`, [space]);
  return rows.map((r) => {
    const profile = typeof r.profile === "string" ? JSON.parse(r.profile) : (r.profile ?? {});
    return { ...cleanProfile(profile as Partial<Profile>), id: String(r.id), name: String(r.name), hidden: r.hidden === true };
  });
}

/** The workspace's customer types: the product's defaults with its changes, then the ones it added. */
export async function profilesIn(run: Run, defaults: readonly Profile[], space = SPACE): Promise<Profile[]> {
  const stored = await storedProfiles(run, space).catch(() => []);
  return mergeProfiles(defaults, stored);
}

/** Saves a type's changed fields (or a new type). Returns its id, or null when it has no name. */
export async function saveProfile(run: Run, p: Partial<Profile> & { id?: string }, space = SPACE): Promise<string | null> {
  const clean = cleanProfile(p);
  const name = clean.name;
  const id = p.id ? segmentId(p.id) : name ? segmentId(name) : "";
  if (!id || !name) return null;
  const profile: Omit<Stored, "id"> = { ...clean };
  delete profile.name;
  await run(
    `insert into crm_segments (space, id, name, profile, hidden) values ($1, $2, $3, $4, $5)
     on conflict (space, id) do update set name = excluded.name, profile = crm_segments.profile || excluded.profile, hidden = excluded.hidden, updated_at = now()`,
    [space, id, name, JSON.stringify(profile), p.hidden === true],
  );
  return id;
}
