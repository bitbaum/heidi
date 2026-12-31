import { DEFAULT_LOCALE, type Locale } from "./locales.ts";
import { mailLanguage } from "../auth/mail-copy.ts";

/**
 * THE LANGUAGES THE BACK OFFICE IS WRITTEN IN. A reader of any other site
 * language reads English there (German on the dialect site). Adding one is
 * its words files (`dictionaries/*.<lang>.ts`) and a row here: every table
 * is a `Record<AdminLang, …>`, so a missing one is a type error.
 */
export const ADMIN_LANGS = ["de", "en", "ru"] as const;
export type AdminLang = (typeof ADMIN_LANGS)[number];

export const isAdminLang = (value: unknown): value is AdminLang => (ADMIN_LANGS as readonly unknown[]).includes(value);

export function adminLang(locale: string): AdminLang {
  if (isAdminLang(locale)) return locale;
  return mailLanguage(locale as Locale) === DEFAULT_LOCALE ? "de" : "en";
}

/**
 * The language a `@bitbaum/adminkit` screen is asked for: the package has its
 * own words in German and English only, so a Russian screen hands it our
 * words (`adminkit.ru.ts`) and asks for English underneath.
 */
export const kitLang = (lang: AdminLang): "de" | "en" => (lang === "ru" ? "en" : lang);
