import { createSearch } from "@bitbaum/searchkit";
import { SEARCH_TOGETHER, SPEAK_FIRST, type Lang } from "./languages.ts";

/**
 * THE LANGUAGE PICKER'S LIST AND SEARCH (`exchange/lang-picker.tsx`). A
 * language is found by its name in the reader's language, by its own name in
 * its own script («日本語», «עברית», «ትግርኛ») and by its code. Matching is
 * `@bitbaum/searchkit`'s, the fleet's one search. Pure: the names are handed
 * in, so the same code runs in the browser and in a test.
 */
export type LangEntry = { code: string; name: string; own: string };

/** A language's name in the interface language `tag`. The code when the runtime has no name: never blank. */
export function displayName(code: string, tag: string): string {
  try {
    return new Intl.DisplayNames([tag], { type: "language" }).of(code) || code;
  } catch {
    return code;
  }
}

/** A language's own name in its own script: «日本語», «עברית», «한국어», «ትግርኛ». The code when there is none. */
export function ownDisplayName(code: string): string {
  try {
    const name = new Intl.DisplayNames([code], { type: "language" }).of(code);
    return name && name !== code ? name : code;
  } catch {
    return code;
  }
}

/** One entry per code. A name that could not be resolved is the code: never blank. */
export function langEntries(codes: readonly string[], name: (code: string) => string, own: (code: string) => string): LangEntry[] {
  const said = (text: string, code: string) => (text && text.trim() ? text : code);
  return codes.map((code) => ({ code, name: said(name(code), code), own: said(own(code), code) }));
}

/** «I speak»: the languages most people here speak first, the rest by name in the reader's language. */
export function speakOrder(entries: readonly LangEntry[], tag: string): LangEntry[] {
  const first = SPEAK_FIRST.map((code) => entries.find((e) => e.code === code)).filter((e): e is LangEntry => e !== undefined);
  const rest = entries.filter((e) => !(SPEAK_FIRST as readonly string[]).includes(e.code)).sort((a, b) => a.name.localeCompare(b.name, tag));
  return [...first, ...rest];
}

/** What a row says: the own name, then the reader's name for it; once when they are the same word. */
export function langLabel(entry: LangEntry): { own: string | null; name: string } {
  const same = entry.own.localeCompare(entry.name, undefined, { sensitivity: "base" }) === 0;
  return { own: same || entry.own === entry.code ? null : entry.own, name: entry.name };
}

/**
 * The entries a query finds, in the list's own order. Serbian, Croatian and
 * Bosnian are three entries shown together: a search for one shows all three.
 * An empty query is the whole list.
 */
export function findLangs(entries: readonly LangEntry[], query: string): LangEntry[] {
  if (!query.trim()) return [...entries];
  const order = new Map(entries.map((entry, i) => [entry, i]));
  const family = (entry: LangEntry) => {
    const group = SEARCH_TOGETHER.find((codes) => (codes as readonly string[]).includes(entry.code));
    return group ? entries.filter((e) => (group as readonly string[]).includes(e.code)).map((e) => `${e.name} ${e.own}`).join(" ") : "";
  };
  const searcher = createSearch(entries, {
    fields: [
      { name: "name", get: (entry) => entry.name },
      { name: "own", get: (entry) => entry.own },
      { name: "code", get: (entry) => entry.code },
      { name: "family", get: family },
    ],
  });
  return searcher
    .search(query)
    .map((hit) => hit.item)
    .sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));
}

export type { Lang };
