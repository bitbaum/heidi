/**
 * The languages the SITE speaks. Not the language it teaches.
 *
 * These are two different axes, and keeping them apart is the whole reason the
 * variety pack works:
 *
 *   COURSE   what you are learning: Zurich German, Swiss Standard German,
 *            Swiss French, English (`lib/course/registry.ts`). Chosen by the
 *            learner, one per request.
 *   locale   what Heidi speaks to YOU while you learn it. Seven.
 *
 * THESE ARE THE ONLY TWO CHOICES A LEARNER HAS (`lib/course/read-in.ts`):
 * Heidi explains in the locale, wherever the course is written in it, and
 * nothing else names a language to explain in.
 *
 * A French speaker in Zürich is learning exactly the same Züridütsch as a
 * German one; only the scaffolding language differs. Conflating the two would
 * mean a Lesya deployment had to re-translate the site as well as swap the
 * pack, which is precisely the coupling the pack exists to prevent.
 *
 * Why these: German is the language of the place and therefore the
 * default. French, Italian and Romansh are the other national languages, and a
 * product about belonging in Switzerland that speaks only one of them is
 * making a statement it does not mean to make. English is here because a very
 * large share of the people with this exact problem are expats. Swiss German
 * and Russian were added after those five.
 */

import { defineLanguages, pickLocale } from "@bitbaum/langkit";

export const LOCALES = ["de", "gsw", "fr", "it", "rm", "en", "ru"] as const;

export type Locale = (typeof LOCALES)[number];

/**
 * German, not English. The site is about living in a German-speaking city;
 * defaulting to English would quietly agree that you never really arrive.
 */
export const DEFAULT_LOCALE: Locale = "de";

/**
 * The fleet's language layer (`@bitbaum/langkit`): each language's own name,
 * the guess from a browser's Accept-Language, and the BCP-47 tag dates and
 * plurals are formatted with — Swiss variants where they exist. What is
 * Heidi's own stays below: the switcher's groups and order, the short labels
 * and what the assistant explains in.
 */
export const LANGUAGES = defineLanguages({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  formatTags: {
    de: "de-CH",
    gsw: "gsw-CH",
    fr: "fr-CH",
    it: "it-CH",
    rm: "rm-CH",
  },
});

/**
 * The language readers of a page read when a text does not exist in theirs:
 * whoever reads the site in Swiss German reads Standard German.
 */
export const READ_IN: Readonly<Record<string, Locale>> = { gsw: "de" };

/**
 * The interface language written in the variety a language tag names, if this
 * site has one: `gsw-u-sd-chzh` is read in `gsw`. Null for a variety nobody
 * has translated the interface into. For callers that hold a pack's tag and
 * must not write the locale's name themselves.
 */
export function localeForTag(tag: string): Locale | null {
  const primary = tag.split("-")[0]?.toLowerCase() ?? "";
  return isLocale(primary) ? primary : null;
}

export function isLocale(value: string): value is Locale {
  return LANGUAGES.isLocale(value);
}

/** Endonyms — a language picker that names languages in the reader's language is useless. */
export const LOCALE_NAMES = Object.fromEntries(
  LOCALES.map((locale) => [locale, LANGUAGES.name(locale)]),
) as Record<Locale, string>;

/**
 * A language's own name by its tag, for a tag that may not be an interface
 * language (a course's gloss language): the tag itself where this site has no
 * name for it.
 */
export function languageName(tag: string): string {
  return (LOCALE_NAMES as Readonly<Record<string, string>>)[tag] ?? tag;
}

/**
 * Short label for the compact switcher.
 *
 * Swiss German is "GSW", as the URL says (`/gsw/`); the open menu names it
 * in full.
 */
export const LOCALE_SHORT: Record<Locale, string> = {
  de: "DE",
  gsw: "GSW",
  fr: "FR",
  it: "IT",
  rm: "RM",
  en: "EN",
  ru: "RU",
};

/** BCP-47 for <html lang> and hreflang. Swiss variants where they exist. */
export const LOCALE_TAGS = Object.fromEntries(
  LOCALES.map((locale) => [locale, LANGUAGES.formatTag(locale)]),
) as Record<Locale, string>;

const RTL_PRIMARY_SUBTAGS = new Set(["ar", "fa", "he", "ps", "sd", "ug", "ur", "yi"]);

/** Writing direction for any BCP-47 language tag (reads its primary subtag). */
export function writingDirectionForTag(tag: string): "ltr" | "rtl" {
  const primary = tag.split("-")[0]?.toLowerCase() ?? "";
  return RTL_PRIMARY_SUBTAGS.has(primary) ? "rtl" : "ltr";
}

/** Writing direction for an interface locale, stamped on `<html dir>`. */
export function localeDirection(locale: Locale): "ltr" | "rtl" {
  return writingDirectionForTag(LOCALE_TAGS[locale]);
}

/**
 * What the assistant should explain in, named so a model recognises it.
 *
 * Romansh is low-resource enough that a model asked to explain in it will
 * produce something unreliable, aimed at roughly 40,000 speakers who would
 * immediately see it was wrong. So Romansh readers get German explanations
 * from the assistant while the site around it stays Romansh, and the interface
 * says so rather than pretending.
 */
export const EXPLANATION_LANGUAGE: Record<Locale, string> = {
  de: "German",
  // The site can speak what it teaches. The model writes this variety all
  // day; here it writes the explanations in it too — and the deterministic
  // gate checks those exactly like any other generated line.
  gsw: "Zurich German (Züridütsch)",
  fr: "French",
  it: "Italian",
  rm: "German",
  en: "English",
  ru: "Russian",
};

/**
 * The language a reader reads a course's hand-written text in when the course
 * did not write it in theirs (`hand-written.ts`): German for Swiss German and
 * Romansh readers, as the assistant explains to them in German above;
 * English for everybody else.
 */
export const READS_WHEN_UNWRITTEN: Record<Locale, "de" | "en"> = {
  de: "de",
  gsw: "de",
  fr: "en",
  it: "en",
  rm: "de",
  en: "en",
  ru: "en",
};

/**
 * The switcher groups languages rather than listing six abbreviations in a row.
 *
 * Inline codes in a header are not a choice, they are a wall — and they
 * silently claim every entry is the same kind of thing. They are not.
 *
 * FOUR are the national languages of the country this product is about.
 * Switzerland has exactly four, and Swiss German is not among them — it is a
 * group of dialects OF one of them. This file used to say "four are the
 * national languages" in the comment above while listing FIVE in the map
 * below, which put Schwiizerdütsch in the same row as Rumantsch and stated
 * something false about the country on a site whose whole credibility is
 * Swiss language facts.
 *
 * So it gets its own line: it is the thing being taught, not a fifth official
 * language and not a foreign one. The remaining two are here because many of
 * the people with this problem arrived speaking them.
 */
export type LocaleGroup = "national" | "dialect" | "other";

export const LOCALE_GROUP: Record<Locale, LocaleGroup> = {
  de: "national",
  gsw: "dialect",
  fr: "national",
  it: "national",
  rm: "national",
  en: "other",
  ru: "other",
};

/**
 * The dialect first. It is what this site teaches and the one language here a
 * reader will not find on any other site, so someone who can read it should
 * not have to scan past four national languages to reach it.
 */
export const GROUP_ORDER: readonly LocaleGroup[] = [
  "dialect",
  "national",
  "other",
];

export function localesInGroup(group: LocaleGroup): Locale[] {
  return LOCALES.filter((l) => LOCALE_GROUP[l] === group);
}

/** Every locale in the order the switcher shows them, for any other list of languages. */
export const MENU_ORDER: readonly Locale[] =
  GROUP_ORDER.flatMap(localesInGroup);

/**
 * Best match for an Accept-Language header, else the default. Most wanted
 * first; a language the reader marked `q=0` ("not this one") is never chosen.
 */
export function negotiate(header: string | null): Locale {
  return pickLocale(LANGUAGES, { acceptLanguage: header }).locale;
}
