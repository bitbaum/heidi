/**
 * WHICH COLUMN IS WHAT, guessed from a list's header row, in the languages
 * such lists come in (German, French, Italian, English). The guess is shown
 * to the person before anything is imported and they can change it: a
 * wrong guess costs a tap, not a wrong database.
 */

export const FIELDS = ["name", "parent", "street", "postcode", "town", "district", "phone", "email", "website", "size", "kind", "contactName", "contactRole"] as const;
export type FieldId = (typeof FIELDS)[number];

/** Header words per field, folded to letters only. The first field whose word the header contains wins. */
const WORDS: Record<FieldId, string[]> = {
  contactName: ["kontaktperson", "ansprechperson", "ansprechpartner", "contactperson", "contactname", "personnedecontact", "personadicontatto"],
  contactRole: ["funktion", "position", "jobtitle", "fonction", "funzione", "rolle", "role"],
  parent: ["traegerschaft", "trägerschaft", "traeger", "träger", "betreiber", "operator", "konzern", "gruppe", "group", "owner", "organismeresponsable", "ente"],
  name: ["standort", "institution", "einrichtung", "betrieb", "organisation", "organization", "firma", "company", "name", "nom", "nome", "bezeichnung"],
  street: ["strasse", "straße", "adresse", "address", "rue", "via", "street"],
  postcode: ["plz", "postleitzahl", "zip", "postcode", "postalcode", "npa", "cap"],
  town: ["ort", "gemeinde", "city", "town", "localite", "localita", "ville", "citta", "comune"],
  district: ["bezirk", "district", "region", "kanton", "canton", "cantone"],
  phone: ["telefon", "tel", "phone", "telephone", "telefono", "natel"],
  email: ["email", "mail", "courriel"],
  website: ["website", "webseite", "homepage", "url", "web", "sito", "siteweb"],
  size: ["betten", "bettenzahl", "plaetze", "plätze", "mitarbeitende", "beschaeftigte", "employees", "staff", "beds", "lits", "letti", "fte", "groesse", "size"],
  kind: ["typ", "type", "art", "kategorie", "category", "genre", "tipo"],
};

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zäöüß]/g, "");

/** For each column, the field it most likely holds, or null. A field is given to one column only. */
export function guessColumns(header: readonly string[]): (FieldId | null)[] {
  const taken = new Set<FieldId>();
  const order: FieldId[] = ["contactName", "contactRole", "parent", "email", "website", "phone", "postcode", "street", "size", "district", "town", "kind", "name"];
  const out: (FieldId | null)[] = header.map(() => null);
  for (const field of order) {
    const words = WORDS[field].map(fold);
    const i = header.findIndex((h, j) => out[j] === null && words.some((w) => fold(h) === w || (w.length > 3 && fold(h).includes(w))));
    if (i >= 0 && !taken.has(field)) {
      out[i] = field;
      taken.add(field);
    }
  }
  return out;
}

/** The unit a size column counts, from its header ("Betten-zahl" → "beds"). */
export function sizeUnitOf(header: string): string | undefined {
  const h = fold(header);
  if (/bett|beds|lits|letti/.test(h)) return "beds";
  if (/mitarbeit|beschaeft|employ|staff|fte/.test(h)) return "staff";
  if (/platz|plaetze|plätze|places|posti/.test(h)) return "places";
  return undefined;
}

/** The row that holds the header: the first among the first ten with at least two recognised columns. */
export function headerRow(rows: readonly string[][]): number {
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    if (guessColumns(rows[i]!).filter(Boolean).length >= 2) return i;
  }
  return 0;
}
