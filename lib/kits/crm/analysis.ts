import type { Contact } from "./model.ts";
import type { MarketUnit } from "./market.ts";

/**
 * THE MARKET IN NUMBERS: what a list holds, read the way a person selling
 * into it asks.
 *
 *   How many?          organisations (one decision each), sites, total size.
 *   Can I reach them?  how many have a phone, a website, an address, a person.
 *   Where is the bulk? how few organisations hold half of all size: a market
 *                      where twelve operators hold half the beds is sold
 *                      differently from one of three hundred equals.
 *   How big is each?   sites by size band.
 *   Where?             by district (or town, where the list has no district).
 *
 * Every number is a count of rows the person can open; nothing is
 * estimated. A unit without size is counted, never ranked as small.
 */

export type Band = { label: string; min: number; max: number | null; sites: number; size: number };
export type Region = { name: string; sites: number; size: number; units: number };

export type Analysis = {
  units: number;
  sites: number;
  /** Total size per unit of size, as the list gave it ("beds"). */
  sizes: { unit: string; value: number }[];
  reach: { phone: number; website: number; email: number; person: number };
  /** In the main size unit. `half`: the fewest organisations that hold at least half of it. */
  concentration: { unit: string; total: number; half: number; top: { key: string; name: string; value: number; share: number; sites: number; status: MarketUnit["status"] }[] } | null;
  bands: Band[] | null;
  /** By district when most sites name one, else by town; largest first. */
  regions: { by: "district" | "town"; rows: Region[] } | null;
  status: Record<MarketUnit["status"], number>;
};

/** Upper edges of the size bands: [50, 100, 200] gives under 50, 50–99, 100–199, 200 and more. */
export const DEFAULT_BANDS = [50, 100, 200] as const;

export function analyse(units: readonly MarketUnit[], people: ReadonlyMap<string, readonly Contact[]> = new Map(), edges: readonly number[] = DEFAULT_BANDS): Analysis {
  const sites = units.flatMap((u) => u.sites);
  const sizes = new Map<string, number>();
  for (const s of sites) if (s.size) sizes.set(s.size.unit, (sizes.get(s.size.unit) ?? 0) + s.size.value);
  const main = [...sizes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  const keysOf = (u: MarketUnit) => [u.key, ...(u.group ? [u.group.key] : []), ...u.sites.map((s) => s.key)];
  const peopleOf = (u: MarketUnit) => keysOf(u).flatMap((k) => people.get(k) ?? []);
  const any = (u: MarketUnit, f: (a: MarketUnit["sites"][number]) => unknown) => [...(u.group ? [u.group] : []), ...u.sites].some(f);
  const reach = {
    phone: units.filter((u) => any(u, (a) => a.phone) || peopleOf(u).some((c) => c.phone)).length,
    website: units.filter((u) => any(u, (a) => a.website)).length,
    email: units.filter((u) => any(u, (a) => a.email) || peopleOf(u).some((c) => c.email)).length,
    person: units.filter((u) => peopleOf(u).some((c) => c.name)).length,
  };

  let concentration: Analysis["concentration"] = null;
  if (main) {
    const sized = units
      .map((u) => ({ key: u.key, name: u.name, sites: u.sites.length, status: u.status, value: u.sites.reduce((n, s) => n + (s.size?.unit === main ? s.size.value : 0), 0) }))
      .filter((u) => u.value > 0)
      .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
    const total = sized.reduce((n, u) => n + u.value, 0);
    let held = 0;
    let half = 0;
    for (const u of sized) {
      if (held * 2 >= total) break;
      held += u.value;
      half++;
    }
    concentration = { unit: main, total, half, top: sized.slice(0, 10).map((u) => ({ ...u, share: total ? u.value / total : 0 })) };
  }

  let bands: Band[] | null = null;
  if (main) {
    const lows = [0, ...edges];
    bands = lows.map((min, i) => {
      const max = i < edges.length ? edges[i]! - 1 : null;
      const label = max === null ? `${min}+` : min === 0 ? `<${edges[0]}` : `${min}–${max}`;
      const inBand = sites.filter((s) => s.size?.unit === main && s.size.value >= min && (max === null || s.size.value <= max));
      return { label, min, max, sites: inBand.length, size: inBand.reduce((n, s) => n + s.size!.value, 0) };
    });
  }

  let regions: Analysis["regions"] = null;
  if (sites.length) {
    const withDistrict = sites.filter((s) => s.place.district?.trim()).length;
    const by: "district" | "town" = withDistrict >= sites.length * 0.6 ? "district" : "town";
    const rows = new Map<string, Region & { unitKeys: Set<string> }>();
    for (const u of units)
      for (const s of u.sites) {
        const name = (by === "district" ? s.place.district : s.place.town)?.trim();
        if (!name) continue;
        const r = rows.get(name) ?? { name, sites: 0, size: 0, units: 0, unitKeys: new Set<string>() };
        r.sites++;
        if (s.size?.unit === main) r.size += s.size.value;
        r.unitKeys.add(u.key);
        rows.set(name, r);
      }
    const list = [...rows.values()].map(({ unitKeys, ...r }) => ({ ...r, units: unitKeys.size })).sort((a, b) => b.size - a.size || b.sites - a.sites || a.name.localeCompare(b.name));
    if (list.length) regions = { by, rows: list };
  }

  const status = { listed: 0, working: 0, parked: 0 } as Record<MarketUnit["status"], number>;
  for (const u of units) status[u.status]++;

  return { units: units.length, sites: sites.length, sizes: [...sizes].map(([unit, value]) => ({ unit, value })), reach, concentration, bands, regions, status };
}

/** A share as a whole percent, never "0 %" for something that is there: "<1 %". */
export function percent(part: number, whole: number): string {
  if (whole <= 0) return "–";
  const p = (100 * part) / whole;
  return p > 0 && p < 1 ? "<1 %" : `${Math.round(p)} %`;
}
