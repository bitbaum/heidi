/**
 * THE ERNST GÖHNER STIFTUNG'S FINAL-REPORT FORM, as its own leaflet states it.
 *
 * Source: "Merkblatt für Schlussberichte", Ernst Göhner Stiftung, Zug,
 * "Stand Dezember 2026", PDF opened and its text extracted on 2026-12-15:
 * https://www.ernst-goehner-stiftung.ch/fileadmin/user_upload/ernst-goehner-stiftung/Downloads/Merkbl%C3%A4tter/EGS_Merkblatt_Schlussberichte_DE.pdf
 *
 * The quotes below are the leaflet's own words. Nothing is added: where the
 * leaflet sets no number (what a "wesentliche Abweichung", a material
 * variance, is), the kit sets none either and asks the owner to judge.
 */
export const GOEHNER = {
  funder: "Ernst Göhner Stiftung",
  source: "https://www.ernst-goehner-stiftung.ch/fileadmin/user_upload/ernst-goehner-stiftung/Downloads/Merkbl%C3%A4tter/EGS_Merkblatt_Schlussberichte_DE.pdf",
  version: "Stand Dezember 2026",
  read: "2026-12-15",
  /** "spätestens 6 Monate nach Abschluss des Projekts" */
  dueMonthsAfterEnd: 6,
  due: "spätestens 6 Monate nach Abschluss des Projekts",
  beforeNewApplication: "bevor Sie für dieselbe Trägerschaft ein neues Gesuch stellen",
  /** The description: at most three A4 pages, with these subjects. */
  maxPages: 3,
  description:
    "Kurze inhaltliche Beschreibung (max. 3 A4-Seiten) mit Angaben zu Projektverlauf, Zielerreichung, besonderen Schwierigkeiten, besonderen Erfolgen, Statistiken, Nachhaltigkeit, allfälliger Weiterführung des Projekts (diesfalls unter Angabe der Trägerschaft und der Finanzierung)",
  maxMedia: 3,
  media: "Wenn vorhanden: maximal 3 aussagekräftige (auch kritische) Medienberichte",
  accounts: "Schlussabrechnung mit Gegenüberstellung zum eingereichten Budget. Bitte kommentieren Sie dabei allfällige wesentliche Abweichungen.",
  funding:
    "Finanzierung: möglichst detaillierte Zusammenstellung der finanzierenden Stellen/Organisationen mit Angabe des Beitrags sowie Aussage über die Verwendung des Überschusses bzw. die Art der Defizitdeckung. Der Beitrag der Ernst Göhner Stiftung sollte aus der Aufstellung ersichtlich sein.",
  header: "Projektnummer, definitiver Projekttitel, Dauer des Projekts",
  holder: "Aktuelle Adresse der Trägerschaft mit Kontaktperson, ggf. Partnerschaften",
} as const;
