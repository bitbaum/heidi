/**
 * HOW EACH CANTON TESTS what somebody knows about Switzerland before
 * naturalisation, where it could be read on the canton's own page or in its
 * law (2026-12-31). A figure that could not be confirmed is left out and the
 * page says «ask the canton». `practice` is the canton's own material.
 */
export type CantonTest = {
  /** The canton's plate letters. */
  id: "ZH" | "BE" | "AG" | "BS" | "VD" | "GE" | "TI" | "FR";
  name: Readonly<Record<"de" | "en" | "fr" | "it" | "rm" | "ru", string>>;
  form: "test" | "test-and-talk" | "talk" | "course-and-test";
  questions?: number;
  minutes?: number;
  /** Right answers needed: a count, or a share in percent. */
  pass?: { need: number; of: number } | { percent: number };
  source: string;
  practice?: string;
};

export const CANTON_TESTS: readonly CantonTest[] = [
  { id: "ZH", name: { de: "Zürich", en: "Zurich", fr: "Zurich", it: "Zurigo", rm: "Turitg", ru: "Цюрих" }, form: "test", questions: 50, source: "https://www.zh.ch/de/migration-integration/einbuergerung/grundkenntnistest.html", practice: "https://www.zh.ch/de/migration-integration/einbuergerung/grundkenntnistest.html" },
  { id: "BE", name: { de: "Bern", en: "Bern", fr: "Berne", it: "Berna", rm: "Berna", ru: "Берн" }, form: "test", questions: 48, minutes: 90, pass: { percent: 60 }, source: "https://www.lexfind.ch/tolv/253827/de", practice: "https://www.einbuergerung.sid.be.ch/content/dam/einbuergerung_sid/dokumente/de/einbuergerungstest-de.pdf" },
  { id: "AG", name: { de: "Aargau", en: "Aargau", fr: "Argovie", it: "Argovia", rm: "Argovia", ru: "Аргау" }, form: "test-and-talk", questions: 45, minutes: 40, pass: { need: 34, of: 45 }, source: "https://www.ag.ch/media/kanton-aargau/dvi/dokumente/arp/buergerrecht-und-personenstand/einbuergerungen/handbuch-ordentliche-einbuergerungen/handbuch-anhang-2-hinweise-testablauf.pdf" },
  { id: "BS", name: { de: "Basel-Stadt", en: "Basel-Stadt", fr: "Bâle-Ville", it: "Basilea Città", rm: "Basilea-Citad", ru: "Базель-Штадт" }, form: "talk", source: "https://www.bs.ch/node/13837" },
  { id: "VD", name: { de: "Waadt", en: "Vaud", fr: "Vaud", it: "Vaud", rm: "Vad", ru: "Во" }, form: "test", questions: 48, pass: { percent: 70 }, source: "https://www.vd.ch/population/population-etrangere/naturalisation/demande-de-naturalisation-ordinaire/test-de-connaissances", practice: "https://prestations.vd.ch/pub/101112/#/" },
  { id: "GE", name: { de: "Genf", en: "Geneva", fr: "Genève", it: "Ginevra", rm: "Genevra", ru: "Женева" }, form: "test-and-talk", source: "https://www.ge.ch/devenir-suisse/naturalisation-ordinaire-depot-demande", practice: "https://www.ge.ch/connaitre-suisse-geneve" },
  { id: "TI", name: { de: "Tessin", en: "Ticino", fr: "Tessin", it: "Ticino", rm: "Tessin", ru: "Тичино" }, form: "course-and-test", source: "https://m3.ti.ch/CAN/RLeggi/public/index.php/raccolta-leggi/pdfatto/atto/7202" },
  { id: "FR", name: { de: "Freiburg", en: "Fribourg", fr: "Fribourg", it: "Friburgo", rm: "Friburg", ru: "Фрибур" }, form: "talk", source: "https://www.fr.ch/diaf/vie-quotidienne/demarches-et-documents/naturalisations-et-droit-de-cite", practice: "https://www.fr.ch/document/518846" },
];
