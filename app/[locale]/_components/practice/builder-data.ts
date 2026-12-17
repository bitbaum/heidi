
import type { Locale } from "@/lib/i18n/locales";
import type { PracticeItem } from "@/lib/domain/practice/types";
import type { CourseData } from "@/lib/course/data";
import { courseDictionary } from "@/lib/course/words";
import { subjectOf } from "@/lib/domain/practice/subject";
import type { Target } from "@/lib/domain/practice/builder";

/**
 * What the «Was willst du üben?» builder can offer, from the packs, with the
 * titles the pages themselves use. SERVER-SIDE: only ids, titles and subject
 * keys travel to the browser, never the questions.
 *
 * A scene and an area are sent as line counts per scene (their subjects all
 * start `line:<scene>:`), which keeps the payload a few kilobytes; a word
 * group and a grammar topic name their subjects.
 */
type Shape = Omit<Target, "title" | "meta"> & { domain?: string };

type Shapes = { topic: Shape[]; scene: Shape[]; group: Shape[]; module: Shape[] };

/** Per course, built the first time its builder is shown. */
const SHAPES = new WeakMap<CourseData, Shapes>();

function shapesOf(data: CourseData): Shapes {
  const known = SHAPES.get(data);
  if (known) return known;
  const shapes = buildShapes(data);
  SHAPES.set(data, shapes);
  return shapes;
}

function buildShapes(data: CourseData): Shapes {
  const PACK_ITEMS: readonly PracticeItem[] = data.bank.items;
  const { practisable: PRACTISABLE, moduleScenes, sittingPool } = data.pool;
  const { scenes: SCENES, domains: DOMAINS } = data;
  const subjects = (items: readonly { id: string; source: PracticeItem["source"] }[]) => [...new Set(items.map(subjectOf))];
  const lineCount = (scene: string) =>
    new Set(PACK_ITEMS.filter((item) => item.source.kind === "situation" && item.source.scene === scene && item.source.line !== undefined).map(subjectOf)).size;
  const lines = Object.fromEntries(PRACTISABLE.scene.map((id) => [id, lineCount(id)]));
  const groups = [...new Set(PACK_ITEMS.flatMap((item) => (item.source.kind === "word" ? [item.source.group] : [])))];
  return {
    topic: PRACTISABLE.topic.map((id) => ({ kind: "topic" as const, id, subjects: subjects(sittingPool({ kind: "topic", id })) })),
    scene: PRACTISABLE.scene.map((id) => ({ kind: "scene" as const, id, lines: { [id]: lines[id]! }, domain: SCENES.find((s) => s.id === id)?.domain })),
    group: groups.map((id) => ({ kind: "group" as const, id, subjects: subjects(sittingPool({ kind: "group", id })) })),
    module: DOMAINS.map((domain) => ({
      kind: "module" as const,
      id: domain.id,
      lines: Object.fromEntries(moduleScenes(domain.id).filter((id) => id in lines).map((id) => [id, lines[id]!])),
    })).filter((shape) => Object.keys(shape.lines).length > 0),
  };
}

export type BuilderTargets = { topic: Target[]; scene: Target[]; group: Target[]; module: Target[] };

export function builderTargets(locale: Locale, data: CourseData): BuilderTargets {
  const dict = courseDictionary(locale, data.course, data.situations);
  const SHAPES = shapesOf(data);
  const domainTitle = (id: string) => dict.situations.domains[id as keyof typeof dict.situations.domains]?.title ?? id;
  const strip = ({ domain, ...shape }: Shape) => {
    void domain;
    return shape;
  };
  return {
    topic: SHAPES.topic.map((shape) => ({ ...strip(shape), title: dict.grammar.topics[shape.id as keyof typeof dict.grammar.topics]?.title ?? shape.id })),
    scene: SHAPES.scene.map((shape) => ({
      ...strip(shape),
      title: dict.situations.scenes[shape.id as keyof typeof dict.situations.scenes]?.title ?? shape.id,
      ...(shape.domain ? { meta: domainTitle(shape.domain) } : {}),
    })),
    group: SHAPES.group.map((shape) => ({ ...strip(shape), title: dict.vocabulary.groups[shape.id as keyof typeof dict.vocabulary.groups] ?? shape.id })),
    module: SHAPES.module.map((shape) => ({ ...strip(shape), title: domainTitle(shape.id) })),
  };
}
