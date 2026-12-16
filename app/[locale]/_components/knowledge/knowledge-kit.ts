import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import type { CourseData } from "@/lib/course/data";
import { courseDictionary } from "@/lib/course/words";
import { courseOf } from "@/lib/domain/progress/course";
import { shortName, type Course } from "@/lib/domain/progress/knowledge";

/**
 * What «Was du kannst» needs, gathered on the server: the course as plain
 * data (`course.ts`) and every row's name in the reader's language. The packs
 * stay on the server; the learner's data stays in the browser, where the two
 * meet (`use-knowledge.ts`).
 */
export type KnowledgeKit = {
  locale: Locale;
  course: Course;
  /** By node id: the full name, and the short one a row prints. */
  names: Readonly<Record<string, { title: string; short: string }>>;
  /** By area id. */
  areas: Readonly<Record<string, string>>;
  /** The language tag of the taught variety: the words that keep slipping are printed in it. */
  tag: string;
  t: Dictionary["knowledge"];
};

/**
 * `ids`: the questions of each topic and group, for their bars. The page
 * sends them; the personal page's card, which shows only the next step, does
 * not need them (the step is read from the learner model alone, `plan.ts`).
 */
export function knowledgeKit(locale: Locale, data: CourseData, { ids = false }: { ids?: boolean } = {}): KnowledgeKit {
  const dict = courseDictionary(locale, data.course, data.situations);
  const course = courseOf(data.outlines, { ids }, data.bank.items, { domains: data.domains, display: data.display, practisable: data.pool.practisable });
  const scenes = dict.situations.scenes as Record<string, { title: string } | undefined>;
  const topics = dict.grammar.topics as Record<string, { title: string } | undefined>;
  const groups = dict.vocabulary.groups as Record<string, string | undefined>;
  const domains = dict.situations.domains as Record<string, { title: string } | undefined>;

  const names: Record<string, { title: string; short: string }> = {};
  for (const node of course.nodes) {
    const title =
      node.kind === "scene" ? (scenes[node.ref]?.title ?? node.ref) : node.kind === "topic" ? (topics[node.ref]?.title ?? node.ref) : (groups[node.ref] ?? node.ref);
    names[node.id] = { title, short: node.kind === "topic" ? shortName(title) : title };
  }

  const areas: Record<string, string> = {};
  for (const area of course.areas) {
    areas[area.id] =
      area.kind === "grammar" ? dict.knowledge.areas.grammar : area.kind === "words" ? dict.knowledge.areas.words : (domains[area.id]?.title ?? area.id);
  }

  return { locale, course, names, areas, tag: data.display.tag, t: dict.knowledge };
}
