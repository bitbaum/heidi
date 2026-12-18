import { pick, type PerLocale } from "./portal.ts";

/** The spreadsheet export (`/manage/money/metrics/export`). Sheet ids: `@bitbaum/adminkit/metrics, sheet.ts`. */
export type ExportWords = {
  title: string;
  lead: string;
  xlsx: string;
  csv: string;
  semicolon: string;
  sheets: { figures: string; pnl: string; mrr: string; cohorts: string; plan: string; ties: string; definitions: string };
};

const en: ExportWords = {
  title: "Download as a spreadsheet",
  lead: "Every statement, with each figure's status, basis, cases and formula. Money in francs as numbers; a figure not measured is an empty cell, never zero. Column names are in English.",
  xlsx: "All statements (Excel)",
  csv: "One statement as CSV",
  semicolon: "with semicolons, for a decimal comma",
  sheets: { figures: "Figures", pnl: "Profit and loss", mrr: "MRR movements", cohorts: "Cohorts", plan: "Plan against actual", ties: "Ties", definitions: "Definitions" },
};

const de: ExportWords = {
  title: "Als Tabelle herunterladen",
  lead: "Jeder Abschluss, mit Status, Grundlage, Fällen und Formel jeder Kennzahl. Geld in Franken als Zahl; eine nicht gemessene Kennzahl ist eine leere Zelle, nie null. Die Spaltennamen sind englisch.",
  xlsx: "Alle Abschlüsse (Excel)",
  csv: "Ein Abschluss als CSV",
  semicolon: "mit Semikolon, für das Dezimalkomma",
  sheets: { figures: "Kennzahlen", pnl: "Erfolgsrechnung", mrr: "MRR-Bewegungen", cohorts: "Kohorten", plan: "Plan gegen Ist", ties: "Abgleich", definitions: "Definitionen" },
};

const gsw: ExportWords = {
  ...de,
  title: "Als Tabälle abelade",
  lead: "Jede Abschluss, mit Status, Grundlag, Fäll und Formle vo jeder Kännzahl. Gäld i Franke als Zahl; e Kännzahl, wo nöd gmässe isch, isch e läeri Zälle, nie null. D Spaltenäme sind änglisch.",
  semicolon: "mit Semikolon, fürs Dezimalkomma",
};

const fr: ExportWords = {
  title: "Télécharger en tableur",
  lead: "Chaque état, avec le statut, la base, le nombre de cas et la formule de chaque indicateur. Les montants en francs, en nombres ; un indicateur non mesuré est une cellule vide, jamais zéro. Les noms de colonnes sont en anglais.",
  xlsx: "Tous les états (Excel)",
  csv: "Un état en CSV",
  semicolon: "avec points-virgules, pour la virgule décimale",
  sheets: { figures: "Indicateurs", pnl: "Compte de résultat", mrr: "Mouvements du MRR", cohorts: "Cohortes", plan: "Budget et réalisé", ties: "Concordances", definitions: "Définitions" },
};

const it: ExportWords = {
  title: "Scarica come foglio di calcolo",
  lead: "Ogni prospetto, con stato, base, casi e formula di ogni indicatore. Gli importi in franchi come numeri; un indicatore non misurato è una cella vuota, mai zero. I nomi delle colonne sono in inglese.",
  xlsx: "Tutti i prospetti (Excel)",
  csv: "Un prospetto in CSV",
  semicolon: "con punto e virgola, per la virgola decimale",
  sheets: { figures: "Indicatori", pnl: "Conto economico", mrr: "Movimenti del MRR", cohorts: "Coorti", plan: "Piano e consuntivo", ties: "Quadrature", definitions: "Definizioni" },
};

const rm: ExportWords = {
  title: "Telechargiar sco tabella",
  lead: "Mintga quint, cun stadi, basa, cas e formla da mintga cifra. Ils imports en francs sco dumbers; ina cifra betg mesirada è ina cellula vida, mai nulla. Ils nums da las colonnas èn en englais.",
  xlsx: "Tut ils quints (Excel)",
  csv: "In quint sco CSV",
  semicolon: "cun punctus e comma, per la comma decimala",
  sheets: { figures: "Cifras", pnl: "Quint da gudogn e perdita", mrr: "Moviments dal MRR", cohorts: "Cohortas", plan: "Plan e realitad", ties: "Cumparegliaziun", definitions: "Definiziuns" },
};

const ru: ExportWords = {
  title: "Скачать как таблицу",
  lead: "Каждый отчёт со статусом, основой, числом случаев и формулой каждого показателя. Суммы в франках числами; неизмеренный показатель — пустая ячейка, а не ноль. Названия столбцов на английском.",
  xlsx: "Все отчёты (Excel)",
  csv: "Один отчёт в CSV",
  semicolon: "с точкой с запятой, для десятичной запятой",
  sheets: { figures: "Показатели", pnl: "Прибыли и убытки", mrr: "Движение MRR", cohorts: "Когорты", plan: "План и факт", ties: "Сверка", definitions: "Определения" },
};

export const EXPORT_WORDS: PerLocale<ExportWords> = { de, gsw, fr, it, rm, en, ru };
export const exportWords = (locale: string) => pick(EXPORT_WORDS, locale);
