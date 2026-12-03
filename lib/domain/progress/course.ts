import { DOMAINS } from "../../situations/display.ts";
import { DISPLAY } from "../../variety/display.ts";
import { schedules } from "../practice/memory.ts";
import { PRACTISABLE } from "../practice/pool.ts";
import { PACK_ITEMS } from "../practice/published.ts";
import { itemsInScope } from "../practice/scope.ts";
import type { PracticeItem } from "../practice/types.ts";
import type { SceneOutline } from "../situations/scene.ts";
import { nodeId, type Course, type CourseArea, type CourseNode } from "./knowledge.ts";

/**
 * The course as the knowledge map draws it: every situation a sitting can be
 * opened on, by its area; every grammar topic with questions; every word
 * group. Read from the packs on each build, never typed, so content added
 * tomorrow is on the map tomorrow (owner rule: no hard-coded counts).
 *
 * SERVER-SIDE ONLY, like `pool.ts`: it reads the published items. The browser
 * gets the `Course`, plain data.
 *
 * `ids` sends each topic's and group's question ids, so the page can say
 * what is due and when it was last seen. About 3,000 ids: the map page sends
 * them, the personal page's card does not need them.
 */
export function courseOf(outlines: readonly SceneOutline[], { ids = false }: { ids?: boolean } = {}, items: readonly PracticeItem[] = PACK_ITEMS): Course {
  const outlineOf = new Map(outlines.map((o) => [o.id, o]));
  const areas: CourseArea[] = [];
  const nodes: CourseNode[] = [];

  for (const domain of DOMAINS) {
    const scenes = domain.scenes.filter((scene) => PRACTISABLE.scene.includes(scene.id));
    if (scenes.length === 0) continue;
    areas.push({ id: domain.id, kind: "situations" });
    for (const scene of scenes)
      nodes.push({ id: nodeId("scene", scene.id), kind: "scene", ref: scene.id, area: domain.id, size: outlineOf.get(scene.id)?.askable.length ?? 0 });
  }

  const topics = DISPLAY.grammar.filter((topic) => PRACTISABLE.topic.includes(topic.id));
  if (topics.length > 0) areas.push({ id: "grammar", kind: "grammar" });
  for (const topic of topics) {
    const own = itemsInScope(items, { kind: "topic", id: topic.id }).filter(schedules);
    nodes.push({ id: nodeId("topic", topic.id), kind: "topic", ref: topic.id, area: "grammar", size: own.length, ...(ids ? { ids: own.map((i) => i.id) } : {}) });
  }

  const groups = DISPLAY.vocabularyGroups
    .map((group) => ({ group, own: itemsInScope(items, { kind: "group", id: group }) }))
    .filter(({ own }) => own.length > 0);
  if (groups.length > 0) areas.push({ id: "words", kind: "words" });
  for (const { group, own } of groups) {
    const words = [...new Set(own.flatMap((i) => (i.source.kind === "word" ? [i.source.word] : [])))];
    const scheduled = own.filter(schedules);
    nodes.push({ id: nodeId("group", group), kind: "group", ref: group, area: "words", size: words.length, words, ...(ids ? { ids: scheduled.map((i) => i.id) } : {}) });
  }

  // A scene and the grammar its lines turn on: the relation drawn when either is selected.
  const present = new Set(nodes.map((n) => n.id));
  const links = new Map<string, { from: string; to: string }>();
  for (const item of items) {
    if (item.source.kind !== "situation" || !item.source.topic) continue;
    const from = nodeId("scene", item.source.scene);
    const to = nodeId("topic", item.source.topic);
    if (present.has(from) && present.has(to)) links.set(`${from}>${to}`, { from, to });
  }

  return { areas, nodes, links: [...links.values()] };
}

