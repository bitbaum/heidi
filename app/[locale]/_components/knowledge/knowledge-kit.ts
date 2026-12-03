import { getDictionary, type Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { SESSION_SIZE } from "@/lib/domain/practice/types";
import { OUTLINES } from "@/lib/domain/situations/scenes";
import { courseOf } from "@/lib/domain/progress/course";
import { shortName, type Course } from "@/lib/domain/progress/knowledge";

/**
 * What «Was du kannst» needs, gathered on the server: the course as plain
 * data (`course.ts`), every node's name in the reader's language, and the
 * words. The packs stay on the server; the learner's data stays in the
 * browser, where the two meet (`use-knowledge.ts`).
 */
export type KnowledgeKit = {
  locale: Locale;
  course: Course;
  /** By node id: the full name, the short one the map prints, and one line on what it is. */
  names: Readonly<Record<string, { title: string; short: string; about?: string }>>;
  /** By area id. */
  areas: Readonly<Record<string, string>>;
  /** How many questions «Üben» asks: the sitting's own length. */
  sitting: number;
  t: Dictionary["knowledge"];
};

/**
 * `ids`: the questions of each topic and group, for the map's numbers.
 * `lean`: names without the line on what each is, for the card alone.
 */
export function knowledgeKit(locale: Locale, { ids = false, lean = false }: { ids?: boolean; lean?: boolean } = {}): KnowledgeKit {
  const dict = getDictionary(locale);
  const course = courseOf(OUTLINES, { ids });
  const scenes = dict.situations.scenes as Record<string, { title: string; scene?: string } | undefined>;
  const topics = dict.grammar.topics as Record<string, { title: string; rule?: string } | undefined>;
  const groups = dict.vocabulary.groups as Record<string, string | undefined>;
  const domains = dict.situations.domains as Record<string, { title: string } | undefined>;

  const names: Record<string, { title: string; short: string; about?: string }> = {};
  for (const node of course.nodes) {
    if (node.kind === "scene") {
      const entry = scenes[node.ref];
      const title = entry?.title ?? node.ref;
      names[node.id] = { title, short: title, ...(entry?.scene ? { about: entry.scene } : {}) };
    } else if (node.kind === "topic") {
      const entry = topics[node.ref];
      const title = entry?.title ?? node.ref;
      names[node.id] = { title, short: shortName(title), ...(entry?.rule ? { about: entry.rule } : {}) };
    } else {
      const title = groups[node.ref] ?? node.ref;
      // What a group is, is the words in it: the first few, as the pack lists them.
      const words = node.words ?? [];
      names[node.id] = { title, short: title, ...(words.length > 0 ? { about: `${words.slice(0, 8).join(", ")}${words.length > 8 ? ", …" : ""}` } : {}) };
    }
  }

  const areas: Record<string, string> = {};
  for (const area of course.areas) {
    areas[area.id] =
      area.kind === "grammar" ? dict.knowledge.areas.grammar : area.kind === "words" ? dict.knowledge.areas.words : (domains[area.id]?.title ?? area.id);
  }

  if (lean) for (const id of Object.keys(names)) delete names[id]!.about;
  return { locale, course, names, areas, sitting: SESSION_SIZE, t: dict.knowledge };
}
