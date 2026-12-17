/**
 * THE CRM MODEL: who a product sells to, and who there to talk to.
 *
 * Built to leave the app it lives in. Nothing here names a product, a
 * country's sectors or a language: segments, kinds and the units of size are
 * strings the product chooses. The same model serves a language school
 * selling to care homes, a hardware shop selling to schools, or a founder
 * raising from funds.
 *
 * - An ACCOUNT is an organisation: a single site, or a group that owns
 *   sites (a chain, a city department, a fund family). A site points to its
 *   group with `parentKey`, so one decision-maker can be reached for many.
 * - A CONTACT is a person (or a role) at an account. Several per account:
 *   the one who decides, the one who uses, the one who forwards.
 * - Every fact carries its PROVENANCE: where it was read and when. A fact
 *   without a source is not kept (the repo's "nothing made up" rule).
 *
 * Accounts are matched across imports by `key`, built from the name and the
 * place, never by the row number of somebody's spreadsheet.
 */

export type Provenance = {
  /** What it came from, as a person would name it: "Pflegeheimliste Kanton Zürich", "their website". */
  source: string;
  url?: string;
  /** The file it was imported from, and the row (1-based, header = 1). */
  file?: string;
  row?: number;
  /** The words a value was taken from, when it came from prose. */
  quote?: string;
  /** When it was read (ISO date). */
  seen: string;
};

/** Something known about an account beyond its list row (its own words, a job ad), with where it was read. */
export type Fact = { text: string } & Provenance;

export type Place = { street?: string; postcode?: string; town?: string; district?: string; country?: string };

export type Size = { value: number; unit: string };

export type AccountStatus = "listed" | "working" | "parked";

export type Account = {
  key: string;
  name: string;
  /** "site" for one place, "group" for an owner of sites. */
  level: "site" | "group";
  parentKey?: string;
  segment: string;
  /** The product's finer kind inside the segment ("home", "spitex"). */
  kind?: string;
  place: Place;
  phone?: string;
  website?: string;
  email?: string;
  size?: Size;
  tags: string[];
  provenance: Provenance[];
  /** What is known beyond the list, each with its source: what a first message may say about them. */
  facts?: Fact[];
  /** listed: in the market, nobody chose it yet; working: someone works on it; parked: not now. */
  status: AccountStatus;
};

export type ContactState = "unverified" | "confirmed" | "bounced" | "opted-out";

export type Contact = {
  id: string;
  accountKey: string;
  /** The role first: names change, the role is who decides. */
  role: string;
  name?: string;
  email?: string;
  phone?: string;
  provenance: Provenance[];
  state: ContactState;
};

/** A segment as the product defines it: a kind of customer with its own story and its own unit of size. */
export type Segment = {
  id: string;
  label: string;
  /** What size means here ("beds", "staff", "pupils"). */
  sizeUnit?: string;
  kinds?: { id: string; label: string }[];
};

// ---------- normalising

const FOLD: Record<string, string> = { ä: "ae", ö: "oe", ü: "ue", ß: "ss", é: "e", è: "e", ê: "e", à: "a", â: "a", ô: "o", ç: "c", î: "i", ï: "i" };

/** A name as a matching key: lower case, umlauts folded, punctuation and legal forms dropped. */
export function nameKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/[äöüßéèêàâôçîï]/g, (c) => FOLD[c] ?? c)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(ag|gmbh|sa|sarl|sagl|ltd|inc|llc|eg|kg|e v|ev|verein|genossenschaft)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** The key that finds an account again: its name and, for a site, its postcode or town. */
export function accountKey(name: string, place: Place = {}, level: Account["level"] = "site"): string {
  const where = level === "site" ? (place.postcode ?? "").replace(/\s+/g, "") || nameKey(place.town ?? "") : "";
  return `${level === "group" ? "g" : "s"}:${nameKey(name).replace(/ /g, "-")}${where ? `@${where}` : ""}`.slice(0, 160);
}

/**
 * A phone number in international form (+41447142725), or null. National
 * numbers are read in `country`'s plan; only the shapes below are known, so
 * anything else stays as it was typed rather than being guessed.
 */
export function phoneOf(raw: string, country = "CH"): string | null {
  // "+41 (0)44 …": the bracketed trunk zero is dialled at home only.
  const digits = raw.replace(/\(0\)/g, "").replace(/[^\d+]/g, "");
  if (!digits) return null;
  if (digits.startsWith("+")) return digits.length >= 8 ? digits : null;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  const codes: Record<string, string> = { CH: "41", LI: "423", DE: "49", AT: "43", FR: "33", IT: "39" };
  const code = codes[country];
  if (code && digits.startsWith("0") && digits.length >= 9) return `+${code}${digits.slice(1)}`;
  return null;
}

/**
 * A stored number (+E.164) the way people read it: Swiss and Liechtenstein
 * numbers in their usual groups ("+41 43 322 69 69", "+423 237 00 00");
 * any other number as stored.
 */
export function phoneLabel(phone: string): string {
  const ch = /^\+41(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(phone);
  if (ch) return `+41 ${ch.slice(1).join(" ")}`;
  const li = /^\+423(\d{3})(\d{2})(\d{2})$/.exec(phone);
  if (li) return `+423 ${li.slice(1).join(" ")}`;
  return phone;
}

const EMAIL = /^[^\s@<>]{1,64}@[^\s@<>]{1,190}\.[a-z]{2,24}$/i;
export const emailOf = (raw: string) => (EMAIL.test(raw.trim()) ? raw.trim().toLowerCase() : null);

export function websiteOf(raw: string): string | null {
  const t = raw.trim();
  if (!t || /\s/.test(t)) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`);
    return u.hostname.includes(".") ? u.toString() : null;
  } catch {
    return null;
  }
}
