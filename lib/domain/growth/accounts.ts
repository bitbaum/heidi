import type { Run } from "../../db/run.ts";
import type { ImportPlan } from "../../kits/crm/importing.ts";
import type { Account, AccountStatus, Contact, ContactState, Fact, Provenance } from "../../kits/crm/model.ts";

/**
 * Where the CRM's accounts and contacts are kept (`crm_accounts`,
 * `crm_contacts`). Every call names its `space` (the workspace), so the
 * same tables can later serve several companies; Heidi uses `SPACE`.
 *
 * An import is one statement however long the list (`jsonb_to_recordset`),
 * and it never touches `status`: re-importing a list leaves the work done
 * on an account as it was.
 */

export const SPACE = "heidi";
export const STATUSES: readonly AccountStatus[] = ["listed", "working", "parked"];

type Row = Record<string, unknown>;
const json = <T>(v: unknown, fallback: T): T => (v == null ? fallback : typeof v === "string" ? (JSON.parse(v) as T) : (v as T));

function toAccount(r: Row): Account {
  return {
    key: String(r.key),
    name: String(r.name),
    level: r.level === "group" ? "group" : "site",
    ...(r.parent_key ? { parentKey: String(r.parent_key) } : {}),
    segment: String(r.segment),
    ...(r.kind ? { kind: String(r.kind) } : {}),
    place: json(r.place, {}),
    ...(r.phone ? { phone: String(r.phone) } : {}),
    ...(r.website ? { website: String(r.website) } : {}),
    ...(r.email ? { email: String(r.email) } : {}),
    ...(r.size_value != null && r.size_unit ? { size: { value: Number(r.size_value), unit: String(r.size_unit) } } : {}),
    tags: json(r.tags, []),
    provenance: json(r.provenance, []),
    ...(json<Fact[]>(r.facts, []).length ? { facts: json<Fact[]>(r.facts, []) } : {}),
    status: STATUSES.includes(r.status as AccountStatus) ? (r.status as AccountStatus) : "listed",
  };
}

export async function accountsIn(run: Run, space = SPACE, segment?: string): Promise<Account[]> {
  const rows = await run(`select * from crm_accounts where space = $1 ${segment ? "and segment = $2" : ""} order by name`, segment ? [space, segment] : [space]);
  return rows.map(toAccount);
}

export async function accountByKey(run: Run, key: string, space = SPACE): Promise<Account | null> {
  const [row] = await run(`select * from crm_accounts where space = $1 and key = $2`, [space, key]);
  return row ? toAccount(row) : null;
}

/** Writes a plan as it stands: new accounts in, changed ones updated, status left alone. */
export async function applyPlan(run: Run, plan: Pick<ImportPlan, "accounts" | "contacts">, space = SPACE): Promise<void> {
  if (plan.accounts.length) {
    const rows = plan.accounts.map((a) => ({
      key: a.key,
      name: a.name,
      level: a.level,
      parent_key: a.parentKey ?? null,
      segment: a.segment,
      kind: a.kind ?? null,
      place: a.place,
      phone: a.phone ?? null,
      website: a.website ?? null,
      email: a.email ?? null,
      size_value: a.size?.value ?? null,
      size_unit: a.size?.unit ?? null,
      provenance: a.provenance,
    }));
    await run(
      `insert into crm_accounts (space, key, name, level, parent_key, segment, kind, place, phone, website, email, size_value, size_unit, provenance)
       select $1, r.key, r.name, r.level, r.parent_key, r.segment, r.kind, coalesce(r.place, '{}'), r.phone, r.website, r.email, r.size_value, r.size_unit, coalesce(r.provenance, '[]')
       from jsonb_to_recordset($2::jsonb) as r(key text, name text, level text, parent_key text, segment text, kind text, place jsonb, phone text, website text, email text, size_value integer, size_unit text, provenance jsonb)
       on conflict (space, key) do update set
         name = excluded.name, level = excluded.level, parent_key = coalesce(excluded.parent_key, crm_accounts.parent_key),
         segment = excluded.segment, kind = coalesce(excluded.kind, crm_accounts.kind), place = excluded.place,
         phone = coalesce(excluded.phone, crm_accounts.phone), website = coalesce(excluded.website, crm_accounts.website),
         email = coalesce(excluded.email, crm_accounts.email), size_value = coalesce(excluded.size_value, crm_accounts.size_value),
         size_unit = coalesce(excluded.size_unit, crm_accounts.size_unit),
         provenance = (select coalesce(jsonb_agg(distinct p), '[]') from jsonb_array_elements(crm_accounts.provenance || excluded.provenance) p),
         updated_at = now()`,
      [space, JSON.stringify(rows)],
    );
  }
  for (const c of plan.contacts) await addContact(run, c, space);
}

/**
 * What was learned about an account (a website found and checked, an
 * address read on its pages, its own words): fields only fill where they are
 * empty, never overwrite what a list or a person put there; the source is
 * kept beside it, and facts are added once.
 */
export async function learn(
  run: Run,
  key: string,
  found: { website?: string; email?: string; phone?: string },
  provenance: Provenance,
  facts: readonly Fact[] = [],
  space = SPACE,
): Promise<boolean> {
  const rows = await run(
    `update crm_accounts set
       website = coalesce(website, $3), email = coalesce(email, $4), phone = coalesce(phone, $5),
       provenance = (select coalesce(jsonb_agg(distinct p), '[]') from jsonb_array_elements(provenance || $6::jsonb) p),
       facts = facts || (select coalesce(jsonb_agg(f), '[]') from jsonb_array_elements($7::jsonb) f where not facts @> jsonb_build_array(jsonb_build_object('text', f->'text'))),
       updated_at = now()
     where space = $1 and key = $2 returning key`,
    [space, key, found.website ?? null, found.email ?? null, found.phone ?? null, JSON.stringify([provenance]), JSON.stringify(facts)],
  );
  return rows.length > 0;
}

export async function setStatus(run: Run, key: string, status: AccountStatus, space = SPACE): Promise<boolean> {
  if (!STATUSES.includes(status)) return false;
  const rows = await run(`update crm_accounts set status = $3, updated_at = now() where space = $1 and key = $2 returning key`, [space, key, status]);
  return rows.length > 0;
}

/** Adds a person to an account, unless the same name or address is already there. */
export async function addContact(run: Run, c: Omit<Contact, "id">, space = SPACE): Promise<string | null> {
  const existing = await contactsOf(run, c.accountKey, space);
  const same = existing.find((x) => (c.email && x.email === c.email) || (c.name && x.name?.toLowerCase() === c.name.toLowerCase()));
  if (same) return same.id;
  const [row] = await run(
    `insert into crm_contacts (space, account_key, role, name, email, phone, provenance, state) values ($1, $2, $3, $4, $5, $6, $7, $8) returning id`,
    [space, c.accountKey, c.role.slice(0, 120), c.name?.slice(0, 120) ?? null, c.email ?? null, c.phone ?? null, JSON.stringify(c.provenance), c.state],
  );
  return row ? String(row.id) : null;
}

const STATES: readonly ContactState[] = ["unverified", "confirmed", "bounced", "opted-out"];

export async function contactsOf(run: Run, accountKey: string, space = SPACE): Promise<Contact[]> {
  const rows = await run(`select * from crm_contacts where space = $1 and account_key = $2 order by created_at`, [space, accountKey]);
  return rows.map((r) => ({
    id: String(r.id),
    accountKey: String(r.account_key),
    role: String(r.role ?? ""),
    ...(r.name ? { name: String(r.name) } : {}),
    ...(r.email ? { email: String(r.email) } : {}),
    ...(r.phone ? { phone: String(r.phone) } : {}),
    provenance: json<Provenance[]>(r.provenance, []),
    state: STATES.includes(r.state as ContactState) ? (r.state as ContactState) : "unverified",
  }));
}

/** How many contacts each account has, for the market list. */
export async function contactCounts(run: Run, space = SPACE): Promise<Map<string, number>> {
  const rows = await run(`select account_key, count(*)::int as n from crm_contacts where space = $1 group by account_key`, [space]);
  return new Map(rows.map((r) => [String(r.account_key), Number(r.n)]));
}

/** Every contact in a workspace, by account: one query for the market list. */
export async function contactsByAccount(run: Run, space = SPACE): Promise<Map<string, Contact[]>> {
  const rows = await run(`select * from crm_contacts where space = $1 order by created_at`, [space]);
  const out = new Map<string, Contact[]>();
  for (const r of rows) {
    const c: Contact = {
      id: String(r.id),
      accountKey: String(r.account_key),
      role: String(r.role ?? ""),
      ...(r.name ? { name: String(r.name) } : {}),
      ...(r.email ? { email: String(r.email) } : {}),
      ...(r.phone ? { phone: String(r.phone) } : {}),
      provenance: json<Provenance[]>(r.provenance, []),
      state: STATES.includes(r.state as ContactState) ? (r.state as ContactState) : "unverified",
    };
    out.set(c.accountKey, [...(out.get(c.accountKey) ?? []), c]);
  }
  return out;
}
