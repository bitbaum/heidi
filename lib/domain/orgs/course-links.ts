import { runPath } from "../progress/links.ts";
import { href } from "../../i18n/routes.ts";
import type { Locale } from "../../i18n/locales.ts";

/** Where the steps of a seat's course open, and that a situation comes back to `back`. */
export function courseLinks(locale: Locale, org: { id: string; sector: string }, course: string, back: string) {
  return { check: href(locale, `check/${org.sector}`), scene: (scene: string) => runPath(locale, scene, back), confirmation: `${href(locale, `me/course/${org.id}`)}/confirmation?course=${encodeURIComponent(course)}` };
}
