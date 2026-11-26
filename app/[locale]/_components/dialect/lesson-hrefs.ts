import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { ITEMS, lessonOf } from "@/lib/dialects/register";

/** Where the course teaches the taught form of each item, as links in the reader's language. */
export function lessonHrefs(locale: Locale): Record<string, string> {
  return Object.fromEntries(
    ITEMS.flatMap((item) => {
      const lesson = lessonOf(item);
      if (!lesson) return [];
      return [[item, lesson.route === "grammar" ? `${href(locale, "grammar")}/${lesson.topic}` : href(locale, "vocabulary")]];
    }),
  );
}
