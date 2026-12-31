import type { SourceId } from "../research/sources.ts";

/**
 * The languages of Switzerland, and English beside them, and what Heidi can honestly say about each.
 *
 * ONE SOURCE. The home page section, the page at `/languages`, the form that
 * takes an address and the route that stores it all read this list, so a
 * language cannot be "available" on one screen and "planned" on another.
 *
 * THREE STATES. `available` means a learner can start today. `written`
 * means its course exists in this repository (`course`, a `building` course
 * of `lib/course/registry.ts`) and is the next to open: a fact about work
 * that is done, not a promise of a day. `planned` means it is intended and
 * nothing more: no date, no "soon", no progress bar. A date we do not have
 * is a promise we would break. `languages.test.ts` holds a `written`
 * language to its course.
 *
 * Names are endonyms — what the speakers call it — so they need no
 * translation and read the same on all seven interfaces. The sentence about
 * each language is translated and lives in the dictionaries, keyed by `id`.
 */
export type LanguageStatus = "available" | "written" | "planned";

/**
 * THE LONGEST A STATUS LABEL MAY BE, in any interface language.
 *
 * The label is one line that never wraps (`LanguageStatusMark`), in capitals
 * in the mono face: about 8.5 px a letter, in a row 244 px wide on a 320 px
 * phone. «Geschrieben — geht als Nächstes auf» (35 letters, 297 px) ran out
 * of its row in German and Russian, and only the layout audit saw it, after
 * the push (2026-12-24). 28 letters fit; the check mark of the available one
 * is counted in.
 */
export const STATUS_LABEL_MAX = 28;

export type SwissLanguage = {
  id: string;
  /** BCP-47, for the `lang` attribute on the name. */
  tag: string;
  endonym: string;
  status: LanguageStatus;
  /** Where a learner starts, below the locale — only when `available`. */
  start?: string;
  /** The course that teaches it: a `building` course of the registry when `written`, an offered one when `available` (the row then starts THAT course). */
  course?: string;
};

export const SWISS_LANGUAGES = [
  // Its course is named like every other open one: without it «Start now» here opened the start page in whichever
  // course the device was already in, so a learner of French who tapped Züridütsch began a French lesson.
  { id: "gsw-zh", tag: "gsw", endonym: "Züridütsch", status: "available", start: "situations", course: "gsw-zh" },
  { id: "gsw", tag: "gsw", endonym: "Schwiizerdütsch", status: "planned" },
  { id: "de", tag: "de-CH", endonym: "Hochdeutsch", status: "available", start: "situations", course: "de-ch" },
  { id: "fr", tag: "fr-CH", endonym: "Français", status: "available", start: "situations", course: "fr-ch" },
  { id: "it", tag: "it-CH", endonym: "Italiano", status: "available", start: "situations", course: "it-ch" },
  { id: "rm", tag: "rm", endonym: "Rumantsch", status: "available", start: "situations", course: "rm" },
  // Not a language of the country, but the one many teams here share: last, and open.
  { id: "en", tag: "en-US", endonym: "English", status: "available", start: "situations", course: "en" },
] as const satisfies readonly SwissLanguage[];


/** The ones a person can ask to be told about: everything not yet taught, written or planned. */
export const PLANNED_LANGUAGES = SWISS_LANGUAGES.filter((l) => l.status !== "available");
export type PlannedLanguageId = (typeof PLANNED_LANGUAGES)[number]["id"];

export function isPlannedLanguage(value: unknown): value is PlannedLanguageId {
  return typeof value === "string" && PLANNED_LANGUAGES.some((l) => l.id === value);
}

/**
 * The national languages Heidi does not teach yet that have a region of their
 * own on the language map, each with a page at `/languages/<id>`.
 */
export const MAPPED_LANGUAGES = ["fr", "it", "rm"] as const satisfies readonly (typeof SWISS_LANGUAGES)[number]["id"][];
export type MappedLanguageId = (typeof MAPPED_LANGUAGES)[number];

export function isMappedLanguageId(value: unknown): value is MappedLanguageId {
  return typeof value === "string" && (MAPPED_LANGUAGES as readonly string[]).includes(value);
}

/**
 * The three languages in figures. A number is not translatable, so it lives
 * here and the sentence around it in the dictionaries.
 *
 *   main      share of the permanent resident population naming it as a main
 *             language, 2023 (Strukturerhebung), as the BFS publication of
 *             2025 rounds it
 *   regular   share of residents aged 15 and over using it regularly, 2024
 *             (Erhebung zur Sprache, Religion und Kultur), same publication
 *   communes  municipalities in its language region, counted from the BFS
 *             typology «Sprachgebiete 2020» on 1 January 2025 — the same table
 *             the map is coloured from (`scripts/build-language-map.py`), so
 *             the page and the picture cannot disagree. Of the 121 Italian
 *             ones, 106 are in Ticino and 15 in Graubünden.
 *   cantons   cantons with at least one municipality in that region, same table
 *   idioms    Romansh only: the five idioms with a written language of their
 *             own, west to east, and the common written language since 1982
 *
 * Every figure was read on 2026-11-26.
 */
export const LANGUAGE_FACTS: Record<
  MappedLanguageId,
  {
    main: number;
    regular: number;
    communes: number;
    cantons: readonly string[];
    idioms?: readonly string[];
    standard?: { name: string; year: number };
    sources: readonly SourceId[];
  }
> = {
  fr: {
    main: 23,
    regular: 35,
    communes: 607,
    cantons: ["GE", "VD", "NE", "JU", "FR", "VS", "BE"],
    sources: ["bfs-sprachliche-praktiken-2025", "bfs-sprachgebiete-2020"],
  },
  it: {
    main: 8,
    regular: 14,
    communes: 121,
    cantons: ["TI", "GR"],
    sources: ["bfs-sprachliche-praktiken-2025", "bfs-sprachgebiete-2020"],
  },
  rm: {
    main: 0.5,
    regular: 1,
    communes: 15,
    cantons: ["GR"],
    idioms: ["Sursilvan", "Sutsilvan", "Surmiran", "Puter", "Vallader"],
    standard: { name: "Rumantsch Grischun", year: 1982 },
    sources: ["bfs-sprachliche-praktiken-2025", "bfs-sprachgebiete-2020", "wikipedia-buendnerromanisch", "wikipedia-rumantsch-grischun"],
  },
};

/** The longest region a person may write. A canton or a town, not a letter. */
export const REGION_MAX = 80;
/** RFC 5321's limit on an address. */
export const EMAIL_MAX = 254;

/** The route the form posts to. */
export const INTEREST_ROUTE = "/api/languages/interest";

/** Where the link in the confirmation mail points. One spelling, for the route file and the mail. */
export const CONFIRM_ROUTE = "/api/languages/confirm";
/** What the confirm route adds to the languages page's address (`ok` or `expired`), and the form reads. */
export const CONFIRMED_PARAM = "confirmed";
