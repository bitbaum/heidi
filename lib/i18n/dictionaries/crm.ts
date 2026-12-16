import type { FieldId } from "../../kits/crm/columns.ts";

/**
 * The market screen of the back office (`/manage/growth/market`): import a
 * list, work down the organisations, add the people. German and English, like
 * the rest of the back office (`operator.ts`); `{n}` and the like are filled
 * in by the screen.
 */
export type CrmWords = {
  link: string;
  title: string;
  lead: string;
  importTitle: string;
  importLead: string;
  file: string;
  choose: string;
  noFile: string;
  read: string;
  segment: string;
  kind: string;
  kindHint: string;
  source: string;
  sourceHint: string;
  url: string;
  columns: string;
  ignore: string;
  fields: Record<FieldId, string>;
  plan: string;
  added: string;
  changed: string;
  same: string;
  skipped: string;
  doImport: string;
  imported: string;
  error: string;
  errors: Record<"nofile" | "empty" | "noname" | "segment" | "failed" | "denied", string>;
  recheck: string;
  sample: string;
  totals: string;
  focus: string;
  empty: string;
  more: string;
  sites: string;
  status: { listed: string; working: string; parked: string };
  work: string;
  park: string;
  relist: string;
  people: string;
  noPeople: string;
  addPerson: string;
  role: string;
  name: string;
  email: string;
  phone: string;
  sourceUrl: string;
  add: string;
  from: string;
  call: string;
  terms: string;
};

const de: CrmWords = {
  link: "Markt: alle Organisationen aus deinen Listen",
  title: "Markt",
  lead: "Alle Organisationen, an die du verkaufen kannst, aus Listen, die du importierst. Gruppen zuerst, weil eine Entscheidung viele Standorte abdeckt. Wähle, woran du arbeitest; das erscheint unter «Wachstum».",
  importTitle: "Liste importieren",
  importLead: "Eine Excel- oder CSV-Datei, etwa eine Heimliste. Du siehst zuerst, was erkannt wurde und was sich ändern würde; gespeichert wird erst beim Import. Jede Zeile behält ihre Quelle.",
  file: "Datei (.xlsx oder .csv)",
  choose: "Datei wählen",
  noFile: "Keine Datei gewählt",
  read: "Datei lesen",
  segment: "Kundengruppe",
  kind: "Art",
  kindHint: "Frei, etwa «Heim» oder «Spitex». Leer, wenn die Liste eine Spalte dafür hat.",
  source: "Quelle",
  sourceHint: "Wie die Liste heisst und wer sie veröffentlicht.",
  url: "Link zur Quelle (optional)",
  columns: "Was in jeder Spalte steht",
  ignore: "– nicht übernehmen –",
  fields: {
    name: "Name (Standort)",
    parent: "Träger / Gruppe",
    street: "Strasse",
    postcode: "PLZ",
    town: "Ort",
    district: "Bezirk / Region",
    phone: "Telefon",
    email: "E-Mail",
    website: "Website",
    size: "Grösse (Betten, Mitarbeitende)",
    kind: "Art",
    contactName: "Kontaktperson",
    contactRole: "Funktion",
  },
  plan: "Was der Import täte",
  added: "neu",
  changed: "geändert",
  same: "unverändert",
  skipped: "übersprungen",
  doImport: "Importieren",
  imported: "Importiert: {added} neu, {changed} geändert.",
  error: "Das ging nicht. Nichts wurde gespeichert.",
  errors: {
    nofile: "Wähle zuerst eine Datei.",
    empty: "In der Datei stehen keine Zeilen unter einer Kopfzeile.",
    noname: "Keine Spalte ist als Name oder Träger gewählt. Wähle unten, wo der Name steht.",
    segment: "Wähle eine Kundengruppe.",
    failed: "Das ging nicht. Nichts wurde gespeichert.",
    denied: "Nur Admins können importieren.",
  },
  recheck: "Vorschau neu berechnen",
  sample: "Die ersten Zeilen, wie sie gelesen wurden",
  totals: "{units} Einheiten · {groups} Gruppen · {sites} Standorte",
  focus: "im Fokus",
  empty: "Noch keine Liste. Importiere oben eine.",
  more: "Alle {n} zeigen",
  sites: "{n} Standorte",
  status: { listed: "Auf der Liste", working: "In Arbeit", parked: "Später" },
  work: "Daran arbeiten",
  park: "Später",
  relist: "Zurück auf die Liste",
  people: "Personen",
  noPeople: "Noch niemand. Füge die Person hinzu, die entscheidet, mit der Quelle, wo du sie gefunden hast.",
  addPerson: "Person hinzufügen",
  role: "Funktion",
  name: "Name",
  email: "E-Mail",
  phone: "Telefon",
  sourceUrl: "Wo du das gefunden hast (Link)",
  add: "Hinzufügen",
  from: "Quelle",
  call: "Anrufen",
  terms: "Bevor du eine fremde Liste importierst: prüfe ihre Nutzungsbedingungen. Die Listen auf zh.ch sind zum Eigengebrauch freigegeben; für mehr braucht es das Einverständnis des Kantons.",
};

const en: CrmWords = {
  link: "Market: every organisation from your lists",
  title: "Market",
  lead: "Every organisation you can sell to, from lists you import. Groups first, because one decision covers many sites. Choose what you work on; it shows under Growth.",
  importTitle: "Import a list",
  importLead: "An Excel or CSV file, such as a list of care homes. You first see what was recognised and what would change; nothing is saved until you import. Every row keeps its source.",
  file: "File (.xlsx or .csv)",
  choose: "Choose file",
  noFile: "No file chosen",
  read: "Read the file",
  segment: "Customer group",
  kind: "Kind",
  kindHint: "Free text, such as “home” or “home care”. Leave empty when the list has a column for it.",
  source: "Source",
  sourceHint: "What the list is called and who publishes it.",
  url: "Link to the source (optional)",
  columns: "What each column holds",
  ignore: "– leave out –",
  fields: {
    name: "Name (site)",
    parent: "Operator / group",
    street: "Street",
    postcode: "Postcode",
    town: "Town",
    district: "District / region",
    phone: "Phone",
    email: "Email",
    website: "Website",
    size: "Size (beds, staff)",
    kind: "Kind",
    contactName: "Contact person",
    contactRole: "Job title",
  },
  plan: "What the import would do",
  added: "new",
  changed: "changed",
  same: "unchanged",
  skipped: "skipped",
  doImport: "Import",
  imported: "Imported: {added} new, {changed} changed.",
  error: "That did not work. Nothing was saved.",
  errors: {
    nofile: "Choose a file first.",
    empty: "The file has no rows under a header row.",
    noname: "No column is set as name or operator. Choose below where the name is.",
    segment: "Choose a customer group.",
    failed: "That did not work. Nothing was saved.",
    denied: "Only admins can import.",
  },
  recheck: "Update the preview",
  sample: "The first rows, as read",
  totals: "{units} units · {groups} groups · {sites} sites",
  focus: "in focus",
  empty: "No list yet. Import one above.",
  more: "Show all {n}",
  sites: "{n} sites",
  status: { listed: "On the list", working: "Working on it", parked: "Later" },
  work: "Work on this",
  park: "Later",
  relist: "Back on the list",
  people: "People",
  noPeople: "Nobody yet. Add the person who decides, with the source where you found them.",
  addPerson: "Add a person",
  role: "Role",
  name: "Name",
  email: "Email",
  phone: "Phone",
  sourceUrl: "Where you found this (link)",
  add: "Add",
  from: "Source",
  call: "Call",
  terms: "Before you import someone else's list, check its terms of use. The lists on zh.ch are released for personal use; anything more needs the canton's consent.",
};

export const CRM_WORDS = { de, en } as const;
/** `lang` is the back office's language (`operator.ts` `wordsLocale`). */
export const crmWords = (lang: "de" | "en") => CRM_WORDS[lang];
