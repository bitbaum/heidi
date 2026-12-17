import { sizeUnitOf, type FieldId } from "./columns.ts";
import { accountKey, emailOf, nameKey, phoneOf, websiteOf, type Account, type Contact, type Provenance } from "./model.ts";

/**
 * FROM A LIST TO ACCOUNTS, with nothing written yet. `planImport` reads
 * the rows under the chosen column meanings and says what would happen:
 * which accounts are new, which changed (and what), which rows could not be
 * read and why. The person looks at that and presses import; the app's
 * store then writes the plan as it stands.
 *
 * - A row's operator column ("Trägerschaft") makes a GROUP account, and the
 *   row's site points to it. A site whose operator has the same name is
 *   its own group: no parent.
 * - Every account and contact keeps the file, the row and the date as its
 *   provenance.
 * - Status is never changed by an import: re-importing a list does not undo
 *   the work done on an account.
 */

export type ImportOptions = {
  segment: string;
  kind?: string;
  /** How the list is named, for provenance: "Pflegeheimliste Kanton Zürich". */
  source: string;
  url?: string;
  file?: string;
  seen: string;
  country?: string;
};

export type Change = { key: string; name: string; fields: { field: string; was: string; now: string }[] };

export type ImportPlan = {
  accounts: Account[];
  contacts: Omit<Contact, "id">[];
  added: string[];
  changed: Change[];
  same: number;
  skipped: { row: number; why: "no-name" | "duplicate" }[];
};

const COMPARED = ["name", "parentKey", "phone", "email", "website", "street", "postcode", "town", "district", "size"] as const;

function flat(a: Account): Record<(typeof COMPARED)[number], string> {
  return {
    name: a.name,
    parentKey: a.parentKey ?? "",
    phone: a.phone ?? "",
    email: a.email ?? "",
    website: a.website ?? "",
    street: a.place.street ?? "",
    postcode: a.place.postcode ?? "",
    town: a.place.town ?? "",
    district: a.place.district ?? "",
    size: a.size ? `${a.size.value} ${a.size.unit}` : "",
  };
}

export function planImport(header: readonly string[], rows: readonly string[][], columns: readonly (FieldId | null)[], options: ImportOptions, existing: ReadonlyMap<string, Account>): ImportPlan {
  const col = (field: FieldId) => columns.indexOf(field);
  const at = (row: readonly string[], field: FieldId) => {
    const i = col(field);
    return i >= 0 ? (row[i] ?? "").trim() : "";
  };
  const sizeColumn = col("size");
  const unit = sizeColumn >= 0 ? (sizeUnitOf(header[sizeColumn] ?? "") ?? "size") : undefined;
  const country = options.country ?? "CH";

  const byKey = new Map<string, Account>();
  const contacts: Omit<Contact, "id">[] = [];
  const skipped: ImportPlan["skipped"] = [];
  const provenance = (row: number): Provenance => ({ source: options.source, ...(options.url ? { url: options.url } : {}), ...(options.file ? { file: options.file } : {}), row, seen: options.seen });

  rows.forEach((row, i) => {
    const line = i + 2;
    if (row.every((cell) => !cell.trim())) return;
    const parentName = at(row, "parent");
    const name = at(row, "name") || parentName;
    if (!name) return skipped.push({ row: line, why: "no-name" });
    const place = Object.fromEntries(
      (["street", "postcode", "town", "district"] as const).map((f) => [f, at(row, f)]).filter(([, v]) => v),
    ) as Account["place"];
    if (country) place.country = country;
    const hasParent = parentName && nameKey(parentName) !== nameKey(name);
    let parentKey: string | undefined;
    if (hasParent) {
      parentKey = accountKey(parentName, {}, "group");
      const group = byKey.get(parentKey);
      if (group) {
        if (group.provenance.length < 3) group.provenance.push(provenance(line));
      }
      else byKey.set(parentKey, { key: parentKey, name: parentName, level: "group", segment: options.segment, place: { country }, tags: [], provenance: [provenance(line)], status: existing.get(parentKey)?.status ?? "listed" });
    }
    const key = accountKey(name, place, "site");
    if (byKey.has(key)) return skipped.push({ row: line, why: "duplicate" });
    const size = Number(at(row, "size").replace(/['’\s]/g, ""));
    const account: Account = {
      key,
      name,
      level: "site",
      ...(parentKey ? { parentKey } : {}),
      segment: options.segment,
      ...(at(row, "kind") || options.kind ? { kind: at(row, "kind") || options.kind } : {}),
      place,
      ...(phoneOf(at(row, "phone"), country) ? { phone: phoneOf(at(row, "phone"), country)! } : {}),
      ...(emailOf(at(row, "email")) ? { email: emailOf(at(row, "email"))! } : {}),
      ...(websiteOf(at(row, "website")) ? { website: websiteOf(at(row, "website"))! } : {}),
      ...(unit && Number.isFinite(size) && size > 0 ? { size: { value: size, unit } } : {}),
      tags: [],
      provenance: [provenance(line)],
      status: existing.get(key)?.status ?? "listed",
    };
    byKey.set(key, account);
    const person = at(row, "contactName");
    const role = at(row, "contactRole");
    if (person || role) contacts.push({ accountKey: key, role: role || "", ...(person ? { name: person } : {}), provenance: [provenance(line)], state: "unverified" });
  });

  const accounts = [...byKey.values()];
  const added: string[] = [];
  const changed: Change[] = [];
  let same = 0;
  for (const a of accounts) {
    const before = existing.get(a.key);
    if (!before) {
      added.push(a.key);
      continue;
    }
    const was = flat(before);
    const now = flat(a);
    const fields = COMPARED.filter((f) => now[f] !== was[f] && now[f] !== "").map((f) => ({ field: f, was: was[f], now: now[f] }));
    if (fields.length) changed.push({ key: a.key, name: a.name, fields });
    else same++;
  }
  return { accounts, contacts, added, changed, same, skipped };
}
