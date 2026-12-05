import type { Dictionary } from "../../i18n/dictionaries/de.ts";

/** Grammar topic titles in the reader's language, for the topics a panel names. Unknown ids are left out. */
export function topicTitles(dict: Pick<Dictionary, "grammar">, ids: readonly string[]): Record<string, string> {
  const topics = dict.grammar.topics as Record<string, { title: string } | undefined>;
  return Object.fromEntries(ids.flatMap((id) => (topics[id] ? [[id, topics[id]!.title]] : [])));
}
