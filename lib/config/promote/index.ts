import type { AdminLang } from "../../i18n/admin-lang.ts";
import type { Place, Ready } from "../../kits/promote/model.ts";
import type { CourseId } from "../../course/registry.ts";
import { fill } from "../../i18n/fill.ts";
import { tracked } from "../../domain/growth/links.ts";
import type { PostLocale } from "../post-words.ts";
import { SITE_URL } from "../site.ts";
import { CH } from "./ch.ts";
import { SHEETS } from "./sheet.ts";
import { US } from "./us.ts";

/**
 * WHERE THE PRODUCT IS PROMOTED BY HAND (`/manage/promote`). The engine is
 * `lib/kits/promote`, which knows no product; a new country is a file like
 * `us.ts`, a sheet and a row here.
 */
export const PLACES: readonly Place<AdminLang>[] = [US, CH];
export const placeById = (id: unknown): Place<AdminLang> | undefined => PLACES.find((p) => p.id === id);

/** Which ready posts a place gets: the course they are about and the language they are read in. */
export const POSTS_FOR: Readonly<Record<string, { course: CourseId; locale: PostLocale }>> = {
  us: { course: "en", locale: "ru" },
  ch: { course: "gsw-zh", locale: "en" },
};

/** A page of the site, with where it was shared written into the address. */
export function shareLink(place: string, step: string, locale: string, path = ""): string {
  const [page = "", query = ""] = path.split("?");
  const url = `${SITE_URL}/${locale}${page ? `/${page}` : ""}${query ? `?${query}` : ""}`;
  return tracked(url, { source: `promote-${place}`, medium: "personal", campaign: step });
}

/** A page of the product a step opens for the person doing it: in their language, not counted as a visitor. */
export const sitePath = (locale: string, path: string): string => `/${locale}/${path}`;

/** The text as it goes out, and what it means to a reader of `lang`; null where that is the same language. */
export function readyText(place: string, step: string, ready: Ready<AdminLang>, lang: AdminLang, name: string): { text: string; means: string | null; link: string | null } {
  const link = ready.path === undefined ? null : shareLink(place, step, ready.in, ready.path);
  const say = (words: string) => fill(words, { name, link: link ?? "" });
  return { text: say(ready.text[ready.in]), means: ready.in === lang ? null : say(ready.text[lang]).replace(link ?? "\u0000", "…"), link };
}

/** The address on the sheet's code. Short, because it is printed: only what opens the course, and that it was a sheet. */
export const sheetLink = (place: string): string => {
  const sheet = SHEETS[place]!;
  return shareLink(place, "sheet", sheet.lang, sheet.path);
};
