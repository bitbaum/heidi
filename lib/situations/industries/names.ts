import type { Locale } from "../../i18n/locales.ts";

/**
 * THE INDUSTRIES, BY NAME: the one list of the kinds of work the site knows.
 * The learner picks one in their profile («Where do you work?»), a path and a
 * heading of situations carry it, and the organisation pages offer it. Kept
 * apart from the records (`index.ts`) because the browser reads the names
 * and needs none of the content.
 *
 * `name` stands alone (a tile, a heading); `short` follows «more weight on».
 */
export const INDUSTRY_IDS = ["office", "finance", "tech", "pharma", "retail", "logistics", "public", "hospitality", "construction", "care", "health", "school"] as const;
export type IndustryId = (typeof INDUSTRY_IDS)[number];

type Names = Readonly<Record<Locale, { name: string; short: string }>>;

export const INDUSTRY_NAMES: Readonly<Record<IndustryId, Names>> = {
  office: {
    de: { name: "Büro", short: "Büro" },
    gsw: { name: "Büro", short: "s Büro" },
    en: { name: "Office", short: "office work" },
    fr: { name: "Bureau", short: "le bureau" },
    it: { name: "Ufficio", short: "l’ufficio" },
    rm: { name: "Biro", short: "biro" },
    ru: { name: "Офис", short: "офис" },
  },
  finance: {
    de: { name: "Bank und Versicherung", short: "Bank und Versicherung" },
    gsw: { name: "Bank und Versicherig", short: "Bank und Versicherig" },
    en: { name: "Banking and insurance", short: "banking and insurance" },
    fr: { name: "Banque et assurance", short: "la banque et l’assurance" },
    it: { name: "Banca e assicurazioni", short: "banca e assicurazioni" },
    rm: { name: "Banca ed assicuranza", short: "banca ed assicuranza" },
    ru: { name: "Банк и страхование", short: "банковское дело и страхование" },
  },
  tech: {
    de: { name: "Informatik", short: "Informatik" },
    gsw: { name: "Informatik", short: "d Informatik" },
    en: { name: "Tech and software", short: "tech" },
    fr: { name: "Informatique", short: "l’informatique" },
    it: { name: "Informatica", short: "l’informatica" },
    rm: { name: "Informatica", short: "informatica" },
    ru: { name: "ИТ и разработка", short: "ИТ" },
  },
  pharma: {
    de: { name: "Pharma, Labor, Produktion", short: "Labor und Produktion" },
    gsw: { name: "Pharma, Labor, Produkzioon", short: "Labor und Produkzioon" },
    en: { name: "Pharma, lab, production", short: "lab and production work" },
    fr: { name: "Pharma, laboratoire, production", short: "le laboratoire et la production" },
    it: { name: "Farmaceutica, laboratorio, produzione", short: "laboratorio e produzione" },
    rm: { name: "Farma, labor, producziun", short: "labor e producziun" },
    ru: { name: "Фармацевтика, лаборатория, производство", short: "лабораторию и производство" },
  },
  retail: {
    de: { name: "Verkauf und Detailhandel", short: "Verkauf" },
    gsw: { name: "Verchauf und Detailhandel", short: "de Verchauf" },
    en: { name: "Shops and sales", short: "shop work" },
    fr: { name: "Vente et commerce de détail", short: "la vente" },
    it: { name: "Vendita e commercio", short: "la vendita" },
    rm: { name: "Vendita e commerzi", short: "vendita" },
    ru: { name: "Торговля и магазины", short: "торговлю" },
  },
  logistics: {
    de: { name: "Logistik und Transport", short: "Logistik" },
    gsw: { name: "Logistik und Transport", short: "d Logistik" },
    en: { name: "Logistics and transport", short: "logistics" },
    fr: { name: "Logistique et transport", short: "la logistique" },
    it: { name: "Logistica e trasporti", short: "la logistica" },
    rm: { name: "Logistica e transport", short: "logistica" },
    ru: { name: "Логистика и транспорт", short: "логистику" },
  },
  public: {
    de: { name: "Verwaltung und Schalter", short: "Verwaltung" },
    gsw: { name: "Verwaltig und Schalter", short: "d Verwaltig" },
    en: { name: "Public offices", short: "public office work" },
    fr: { name: "Administration et guichet", short: "l’administration" },
    it: { name: "Amministrazione e sportello", short: "l’amministrazione" },
    rm: { name: "Administraziun e fanestrigl", short: "administraziun" },
    ru: { name: "Госслужба и приём граждан", short: "работу в администрации" },
  },
  hospitality: {
    de: { name: "Gastro und Hotel", short: "Gastro" },
    gsw: { name: "Gastro und Hotel", short: "d Gastro" },
    en: { name: "Hospitality", short: "hospitality" },
    fr: { name: "Restauration et hôtellerie", short: "la restauration" },
    it: { name: "Ristorazione e albergo", short: "la ristorazione" },
    rm: { name: "Gastronomia ed hotel", short: "gastronomia" },
    ru: { name: "Гастрономия и отели", short: "гастрономию" },
  },
  construction: {
    de: { name: "Bau und Handwerk", short: "Bau" },
    gsw: { name: "Bau und Handwerch", short: "de Bau" },
    en: { name: "Construction and trades", short: "construction" },
    fr: { name: "Construction et artisanat", short: "le chantier" },
    it: { name: "Edilizia e artigianato", short: "il cantiere" },
    rm: { name: "Construcziun e mastergn", short: "construcziun" },
    ru: { name: "Стройка и ремесло", short: "стройку" },
  },
  care: {
    de: { name: "Pflege und Betreuung", short: "Pflege" },
    gsw: { name: "Pflege und Betreuig", short: "d Pflege" },
    en: { name: "Care and support", short: "care" },
    fr: { name: "Soins et accompagnement", short: "les soins" },
    it: { name: "Cura e assistenza", short: "le cure" },
    rm: { name: "Tgira ed assistenza", short: "tgira" },
    ru: { name: "Уход и забота", short: "уход" },
  },
  health: {
    de: { name: "Gesundheit und Spital", short: "Gesundheit" },
    gsw: { name: "Gsundheit und Spital", short: "d Gsundheit" },
    en: { name: "Health and hospital", short: "health care" },
    fr: { name: "Santé et hôpital", short: "la santé" },
    it: { name: "Salute e ospedale", short: "la sanità" },
    rm: { name: "Sanadad ed ospital", short: "sanadad" },
    ru: { name: "Здравоохранение и больница", short: "медицину" },
  },
  school: {
    de: { name: "Schule und Kinder", short: "Schule" },
    gsw: { name: "Schuel und Chind", short: "d Schuel" },
    en: { name: "School and children", short: "school" },
    fr: { name: "École et enfants", short: "l’école" },
    it: { name: "Scuola e bambini", short: "la scuola" },
    rm: { name: "Scola ed uffants", short: "scola" },
    ru: { name: "Школа и дети", short: "школу" },
  },
};

const each = (locale: Locale, key: "name" | "short") => Object.fromEntries(INDUSTRY_IDS.map((id) => [id, INDUSTRY_NAMES[id][locale][key]])) as Record<IndustryId, string>;

/** The names in one language, by id: what the dictionaries carry. */
export const industryNames = (locale: Locale) => each(locale, "name");
export const industryShorts = (locale: Locale) => each(locale, "short");
