/**
 * The languages of Switzerland, and what Heidi can honestly say about each.
 *
 * ONE SOURCE. The home page section, the page at `/languages`, the form that
 * takes an address and the route that stores it all read this list, so a
 * language cannot be "available" on one screen and "planned" on another.
 *
 * TWO STATES, AND NO THIRD. `available` means a learner can start today.
 * `planned` means it is intended and nothing more: no date, no "soon", no
 * progress bar. A date we do not have is a promise we would break, and "in
 * development" is a claim about work somebody would have to be doing.
 * `languages.test.ts` holds the copy to that.
 *
 * Names are endonyms — what the speakers call it — so they need no
 * translation and read the same on all seven interfaces. The sentence about
 * each language is translated and lives in the dictionaries, keyed by `id`.
 */
export type LanguageStatus = "available" | "planned";

export type SwissLanguage = {
  id: string;
  /** BCP-47, for the `lang` attribute on the name. */
  tag: string;
  endonym: string;
  status: LanguageStatus;
  /** Where a learner starts, below the locale — only when `available`. */
  start?: string;
};

export const SWISS_LANGUAGES = [
  { id: "gsw-zh", tag: "gsw", endonym: "Züridütsch", status: "available", start: "situations" },
  { id: "gsw", tag: "gsw", endonym: "Schwiizerdütsch", status: "planned" },
  { id: "de", tag: "de-CH", endonym: "Hochdeutsch", status: "planned" },
  { id: "fr", tag: "fr-CH", endonym: "Français", status: "planned" },
  { id: "it", tag: "it-CH", endonym: "Italiano", status: "planned" },
  { id: "rm", tag: "rm", endonym: "Rumantsch", status: "planned" },
] as const satisfies readonly SwissLanguage[];

export type SwissLanguageId = (typeof SWISS_LANGUAGES)[number]["id"];

/** The ones a person can ask to be told about: everything not yet taught. */
export const PLANNED_LANGUAGES = SWISS_LANGUAGES.filter((l) => l.status === "planned");
export type PlannedLanguageId = (typeof PLANNED_LANGUAGES)[number]["id"];

export function isPlannedLanguage(value: unknown): value is PlannedLanguageId {
  return typeof value === "string" && PLANNED_LANGUAGES.some((l) => l.id === value);
}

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
