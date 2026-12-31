import { plural } from "../plural-ru.ts";
import type { FieldId } from "../../kits/crm/columns.ts";
import type { AdminLang } from "../admin-lang.ts";
import { crmRu } from "./crm.ru.ts";

/**
 * Growth's own words beyond `operator.ts`: the market screen
 * (`/manage/growth/market`: import a list, work down the organisations, add
 * the people), the quick add box and the replies box on `/manage/growth`. German and English here,
 * Russian in `crm.ru.ts`, like the rest of the back office (`operator.ts`);
 * `{n}` and the like are filled in by the screen.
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
  empty: string;
  more: string;
  sites: string;
  status: { listed: string; working: string; parked: string };
  work: string;
  park: string;
  relist: string;
  people: string;
  onePerson: string;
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
  quick: {
    title: string;
    lead: string;
    placeholder: string;
    add: string;
    adding: string;
    cost: string;
    added: string;
    existed: string;
    write: string;
    rows: string;
    rowsAdd: string;
    imported: string;
    facts: Record<"name" | "town" | "phone" | "email" | "website" | "person" | "role", string>;
    errors: Record<"empty" | "no-name" | "page" | "rows-no-name" | "failed" | "denied", string>;
  };
  moreDetails: string;
  importMore: string;
  back: string;
  all: string;
  row: string;
  stats: { units: string; groups: string; sites: string };
  /** The unit a list's size column counts (`kits/crm/columns.ts`, `sizeUnitOf`). */
  units: Record<string, string>;
  inMarket: string;
  then: string;
  posted: string;
  reply: {
    title: string;
    lead: string;
    placeholder: string;
    read: string;
    reading: string;
    cost: string;
    from: string;
    guessed: string;
    says: string;
    outcomes: Record<"meeting" | "interested" | "question" | "later" | "referral" | "no" | "unsubscribe" | "away", string>;
    unsure: string;
    next: string;
    marks: Record<"meeting" | "replied" | "snoozed" | "closed" | "keep", string>;
    until: string;
    confirm: string;
    answer: string;
    brackets: string;
    open: string;
    copy: string;
    copied: string;
    noAnswer: string;
    saved: string;
    another: string;
    discard: string;
    errors: Record<"empty" | "nobody" | "failed" | "denied", string>;
  };
};

const de: CrmWords = {
  link: "Markt: alle Organisationen aus deinen Listen",
  title: "Markt",
  lead: "Alle Organisationen, an die du verkaufen kannst. Wähle, woran du arbeitest: Es erscheint unter «Wachstum», mit einem Entwurf für die erste Mail.",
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
  empty: "Noch niemand im Markt. Füge oben einen Kunden hinzu oder importiere eine ganze Liste.",
  more: "Alle {n} zeigen",
  sites: "{n} Standorte",
  status: { listed: "Auf der Liste", working: "In Arbeit", parked: "Später" },
  work: "Daran arbeiten",
  park: "Später",
  relist: "Zurück auf die Liste",
  people: "Personen",
  onePerson: "1 Person",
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
  quick: {
    title: "Kunden hinzufügen",
    lead: "Ein Name genügt. Oder eine Website, eine E-Mail-Signatur, ein Stelleninserat, Zeilen aus Excel. Was du hinzufügst, ist sofort in deiner Arbeit, mit einem Entwurf für die erste Mail.",
    placeholder: "Senevita AG\noder: www.haus-sonne.ch\noder: eine Signatur, ein Inserat, Zeilen aus Excel",
    add: "Hinzufügen",
    adding: "Liest …",
    cost: "Ein Name braucht nichts. Text und Websites liest ein kostenloses Modell, höchstens 3 Versuche; jeder Wert muss wörtlich im Text stehen. Niemand wird angeschrieben.",
    added: "Hinzugefügt: {name}",
    existed: "Schon da: {name}. Jetzt in deiner Arbeit.",
    write: "Erste Mail schreiben",
    rows: "{n} Zeilen aus einer Tabelle: {added} neu, {changed} geändert.",
    rowsAdd: "Alle hinzufügen",
    imported: "{added} Organisationen hinzugefügt. Sie stehen unten im Markt.",
    facts: { name: "Name", town: "Ort", phone: "Telefon", email: "E-Mail", website: "Website", person: "Person", role: "Funktion" },
    errors: {
      empty: "Füge zuerst etwas ein.",
      "no-name": "Darin steht kein Name einer Organisation. Füge den Namen dazu.",
      page: "Diese Seite liess sich nicht lesen. Kopiere ihren Text und füge ihn hier ein.",
      "rows-no-name": "In diesen Zeilen ist keine Spalte mit Namen zu erkennen. Nimm unten «Liste importieren», dort wählst du die Spalten.",
      failed: "Das ging nicht. Nichts wurde gespeichert.",
      denied: "Nur Admins können Kunden hinzufügen.",
    },
  },
  moreDetails: "Mehr Angaben",
  importMore: "Ganze Liste importieren (Excel oder CSV)",
  back: "Wachstum",
  all: "Alle",
  row: "Zeile",
  stats: { units: "Organisationen", groups: "davon {n} mit mehreren Standorten", sites: "Standorte" },
  units: { beds: "Betten", staff: "Mitarbeitende", places: "Plätze" },
  inMarket: "Im Markt",
  then: "Danach",
  posted: "Schon gepostet",
  reply: {
    title: "Antwort bekommen?",
    lead: "Füge sie ein, wie sie kam. Du siehst, von wem sie ist, was sie sagt, den nächsten Schritt und einen Entwurf für deine Antwort. Gespeichert wird erst, wenn du bestätigst.",
    placeholder: "Die ganze Mail, mit Absender und Betreff",
    read: "Lesen",
    reading: "Liest …",
    cost: "Ein kostenloses Modell liest sie, höchstens 3 Versuche, und muss den Satz zitieren, nach dem es geht. Gespeichert wird nur dieser Satz.",
    from: "Von",
    guessed: "Nicht sicher, von wem. Prüfe die Wahl.",
    says: "Sie schreiben",
    outcomes: {
      meeting: "Ja zu einem Gespräch",
      interested: "Interessiert",
      question: "Eine Frage",
      later: "Später",
      referral: "Verweist auf jemand anderen",
      no: "Kein Interesse",
      unsubscribe: "Will keine Mails mehr",
      away: "Abwesend (automatische Antwort)",
    },
    unsure: "Nicht sicher erkannt. Wähle den nächsten Schritt selbst.",
    next: "Nächster Schritt",
    marks: { meeting: "Gespräch vereinbart", replied: "Hat geantwortet", snoozed: "Später wieder", closed: "Abschliessen", keep: "Nichts ändern" },
    until: "Wieder in «Heute» am",
    confirm: "Bestätigen",
    answer: "Deine Antwort",
    brackets: "Ergänze, was in [Klammern] steht.",
    open: "Im Mailprogramm öffnen",
    copy: "Kopieren",
    copied: "Kopiert",
    noAnswer: "Hier ist keine Antwort nötig.",
    saved: "Gespeichert: {org}, {mark}.",
    another: "Nächste Antwort",
    discard: "Verwerfen",
    errors: {
      empty: "Füge zuerst die Antwort ein.",
      nobody: "Noch niemand angeschrieben. Füge zuerst Kunden hinzu.",
      failed: "Das ging nicht. Nichts wurde gespeichert.",
      denied: "Nur Admins können das.",
    },
  },
};

const en: CrmWords = {
  link: "Market: every organization from your lists",
  title: "Market",
  lead: "Every organization you can sell to. Choose what you work on: it shows under Growth, with a draft of the first mail.",
  importTitle: "Import a list",
  importLead: "An Excel or CSV file, such as a list of care homes. You first see what was recognized and what would change; nothing is saved until you import. Every row keeps its source.",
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
  empty: "Nobody in the market yet. Add a customer above or import a whole list.",
  more: "Show all {n}",
  sites: "{n} sites",
  status: { listed: "On the list", working: "Working on it", parked: "Later" },
  work: "Work on this",
  park: "Later",
  relist: "Back on the list",
  people: "People",
  onePerson: "1 person",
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
  quick: {
    title: "Add customers",
    lead: "A name is enough. Or a website, an email signature, a job ad, rows from Excel. Whatever you add is in your work at once, with a draft of the first mail.",
    placeholder: "Senevita AG\nor: www.haus-sonne.ch\nor: a signature, a job ad, rows from Excel",
    add: "Add",
    adding: "Reading …",
    cost: "A name needs nothing. Text and websites are read by a free model, at most 3 tries; every value must stand word for word in the text. Nobody is written to.",
    added: "Added: {name}",
    existed: "Already there: {name}. Now in your work.",
    write: "Write the first mail",
    rows: "{n} rows from a table: {added} new, {changed} changed.",
    rowsAdd: "Add them all",
    imported: "{added} organizations added. They are in the market below.",
    facts: { name: "Name", town: "Town", phone: "Phone", email: "Email", website: "Website", person: "Person", role: "Role" },
    errors: {
      empty: "Paste something first.",
      "no-name": "There is no organization's name in this. Add the name.",
      page: "This page could not be read. Copy its text and paste it here.",
      "rows-no-name": "No column in these rows looks like a name. Use “Import a whole list” below, where you choose the columns.",
      failed: "That did not work. Nothing was saved.",
      denied: "Only admins can add customers.",
    },
  },
  moreDetails: "More details",
  importMore: "Import a whole list (Excel or CSV)",
  back: "Growth",
  all: "All",
  row: "row",
  stats: { units: "Organizations", groups: "{n} of them with several sites", sites: "Sites" },
  units: { beds: "beds", staff: "staff", places: "places" },
  inMarket: "In the market",
  then: "After that",
  posted: "Already posted",
  reply: {
    title: "Got an answer?",
    lead: "Paste it as it came. You see who it is from, what it says, the next step and a draft of your answer. Nothing is saved until you confirm.",
    placeholder: "The whole mail, with sender and subject",
    read: "Read",
    reading: "Reading …",
    cost: "A free model reads it, at most 3 tries, and must quote the sentence it goes by. Only that sentence is saved.",
    from: "From",
    guessed: "Not sure who it is from. Check the choice.",
    says: "They write",
    outcomes: {
      meeting: "Yes to a meeting",
      interested: "Interested",
      question: "A question",
      later: "Later",
      referral: "Points to someone else",
      no: "Not interested",
      unsubscribe: "Wants no more mail",
      away: "Away (automatic reply)",
    },
    unsure: "Not recognized for sure. Choose the next step yourself.",
    next: "Next step",
    marks: { meeting: "Meeting agreed", replied: "Replied", snoozed: "Back later", closed: "Close", keep: "Change nothing" },
    until: "Back in Today on",
    confirm: "Confirm",
    answer: "Your answer",
    brackets: "Fill in what is in [brackets].",
    open: "Open in your mail app",
    copy: "Copy",
    copied: "Copied",
    noAnswer: "No answer needed here.",
    saved: "Saved: {org}, {mark}.",
    another: "Next answer",
    discard: "Discard",
    errors: {
      empty: "Paste the answer first.",
      nobody: "Nobody written to yet. Add customers first.",
      failed: "That did not work. Nothing was saved.",
      denied: "Only admins can do this.",
    },
  },
};

export const CRM_WORDS: Record<AdminLang, CrmWords> = { de, en, ru: crmRu };
/** `lang` is the back office's language (`admin-lang.ts`). */
export const crmWords = (lang: AdminLang): CrmWords => CRM_WORDS[lang];

/**
 * A unit's word after its number. German and English write one form; Russian
 * writes its three, apart by a bar («место|места|мест»).
 */
export function unitAfter(n: number, word: string): string {
  const [one, few, many] = word.split("|");
  return few && many ? plural(n, one!, few, many) : word;
}
