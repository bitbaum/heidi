import { ENGLISH_NAMES } from "../../i18n/dictionaries/language-names.ts";
import { READ_IN } from "../../i18n/locales.ts";
import { siblingOf, type VarietyPack } from "../../variety/pack.ts";
import { learnerLanguage } from "../meaning/meaning.ts";

/** The languages a made line can carry its meaning in: the ones the questions can also turn a sentence in (`near-miss-tables.ts`). */
const EXPLAINED = ["de", "en", "fr", "it", "ru"] as const;

/** Site languages that have no entry among the languages a course explains itself in. */
const PAGE_NAMES: Readonly<Record<string, string>> = { rm: "Romansh (Rumantsch Grischun)" };

export type Spoken = { tag: string; name: string };

const named = (tag: string): Spoken => ({ tag, name: PAGE_NAMES[tag] ?? ENGLISH_NAMES[tag] ?? tag });

/** What a page's titles are written in: the page's language, and for a Swiss German page the language its readers write. */
export function titleLanguage(locale: string): Spoken {
  return named(PAGE_NAMES[locale] || ENGLISH_NAMES[locale] ? locale : (READ_IN as Readonly<Record<string, string>>)[locale] ?? "en");
}

/** The course's bridge: what every line's first meaning is in. */
export function bridgeLanguage(pack: Pick<VarietyPack, "bridges">): Spoken {
  const bridge = siblingOf(pack) ?? pack.bridges[0]!;
  const tag = bridge.tag.split("-")[0]!;
  return { tag, name: ENGLISH_NAMES[tag] ?? bridge.name };
}

/** The reader's own language for the meanings, or null where the bridge is it. */
export function meaningLanguage(locale: string, pack: Pick<VarietyPack, "bridges">): Spoken | null {
  const tag = learnerLanguage(locale, EXPLAINED);
  return tag === null || tag === bridgeLanguage(pack).tag ? null : named(tag);
}
