import type { Glossary } from "./meaning.ts";

/**
 * The glosses of everything a page sends to the browser: the page's data is
 * walked, and every text in it that has a gloss brings it along.
 *
 * An exercise's first line is then in the reader's language in the page
 * itself. Without it the browser drew the page, fetched the whole set and only
 * then had a meaning: a German reader of the French course read the first
 * lines of a guided run in English (2026-12-24).
 */
export function glossesIn(payload: unknown, glossary: Glossary): Glossary {
  const found: Record<string, string> = {};
  const walk = (value: unknown): void => {
    if (typeof value === "string") {
      if (Object.hasOwn(glossary, value)) found[value] = glossary[value]!;
    } else if (Array.isArray(value)) value.forEach(walk);
    else if (value !== null && typeof value === "object") Object.values(value).forEach(walk);
  };
  walk(payload);
  return found;
}
