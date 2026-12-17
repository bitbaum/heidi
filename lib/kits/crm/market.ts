import type { Account, Size } from "./model.ts";

/**
 * THE MARKET as one list to work down: each group with its sites, and each
 * site without a group, as one UNIT, because one decision covers a group.
 *
 * Order: units the product marks as in focus (a region, a kind) first;
 * then the largest by total size; then the most sites. Size counts only
 * where the list gave it, in its own unit: a unit without size is not
 * ranked as if it were small, it is ranked after those that have one.
 */

export type MarketUnit = {
  key: string;
  name: string;
  group: Account | null;
  sites: Account[];
  size: Size | null;
  /** Sites the product's `focus` accepts. */
  inFocus: number;
  status: Account["status"];
};

export function market(accounts: readonly Account[], focus: (site: Account) => boolean = () => false): MarketUnit[] {
  const groups = new Map(accounts.filter((a) => a.level === "group").map((g) => [g.key, g]));
  const units = new Map<string, MarketUnit>();
  for (const site of accounts.filter((a) => a.level === "site")) {
    const group = site.parentKey ? (groups.get(site.parentKey) ?? null) : null;
    const key = group?.key ?? site.key;
    const unit = units.get(key) ?? { key, name: group?.name ?? site.name, group, sites: [], size: null, inFocus: 0, status: (group ?? site).status };
    unit.sites.push(site);
    if (site.size) unit.size = unit.size && unit.size.unit === site.size.unit ? { value: unit.size.value + site.size.value, unit: unit.size.unit } : (unit.size ?? { ...site.size });
    if (focus(site)) unit.inFocus++;
    units.set(key, unit);
  }
  for (const g of groups.values()) if (!units.has(g.key)) units.set(g.key, { key: g.key, name: g.name, group: g, sites: [], size: null, inFocus: 0, status: g.status });
  const rank = { working: 0, listed: 1, parked: 2 } as const;
  return [...units.values()]
    .map((u) => ({ ...u, sites: u.sites.sort((a, b) => (b.size?.value ?? 0) - (a.size?.value ?? 0) || a.name.localeCompare(b.name)) }))
    .sort(
      (a, b) =>
        rank[a.status] - rank[b.status] ||
        Number(b.inFocus > 0) - Number(a.inFocus > 0) ||
        Number(b.size !== null) - Number(a.size !== null) ||
        (b.size?.value ?? 0) - (a.size?.value ?? 0) ||
        b.sites.length - a.sites.length ||
        a.name.localeCompare(b.name),
    );
}

/**
 * What the market holds, as counts the person can check against the list.
 * `groups` counts units under an operator; `multi`, those with more than one
 * site, where one conversation reaches several.
 */
export function marketTotals(units: readonly MarketUnit[]) {
  const sites = units.reduce((n, u) => n + u.sites.length, 0);
  const sizes = new Map<string, number>();
  for (const u of units) for (const s of u.sites) if (s.size) sizes.set(s.size.unit, (sizes.get(s.size.unit) ?? 0) + s.size.value);
  return { units: units.length, groups: units.filter((u) => u.group).length, multi: units.filter((u) => u.sites.length > 1).length, sites, sizes: [...sizes].map(([unit, value]) => ({ unit, value })) };
}
