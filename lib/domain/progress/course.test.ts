import { test } from "node:test";
import assert from "node:assert/strict";
import { getDictionary } from "../../i18n/index.ts";
import type { Locale } from "../../i18n/locales.ts";
import { DOMAINS } from "../../situations/display.ts";
import { DISPLAY } from "../../variety/display.ts";
import { layoutMap, overlaps } from "../../visual/knowledge-map/layout.ts";
import { PRACTISABLE } from "../practice/pool.ts";
import { OUTLINES } from "../situations/scenes.ts";
import { courseOf } from "./course.ts";
import { shortName } from "./knowledge.ts";
import { drillPath, runPath } from "./links.ts";

const COURSE = courseOf(OUTLINES, { ids: true });

test("the map holds every practisable situation, every topic with questions and every word group, read from the packs", () => {
  const scenes = COURSE.nodes.filter((n) => n.kind === "scene").map((n) => n.ref);
  assert.deepEqual([...scenes].sort(), [...PRACTISABLE.scene].sort());
  assert.deepEqual(COURSE.nodes.filter((n) => n.kind === "topic").map((n) => n.ref).sort(), [...PRACTISABLE.topic].sort());
  const groups = COURSE.nodes.filter((n) => n.kind === "group").map((n) => n.ref);
  for (const group of groups) assert.ok(DISPLAY.vocabularyGroups.includes(group));
  // Situations sit in their own area, in the packs' order.
  for (const node of COURSE.nodes.filter((n) => n.kind === "scene"))
    assert.ok(DOMAINS.find((d) => d.id === node.area)?.scenes.some((s) => s.id === node.ref), `${node.ref} is not in ${node.area}`);
  assert.deepEqual(COURSE.areas.map((a) => a.id).slice(-2), ["grammar", "words"]);
});

test("every node has something in it, and only the map page is sent the question ids", () => {
  for (const node of COURSE.nodes) assert.ok(node.size > 0, `${node.id} is empty`);
  for (const node of COURSE.nodes.filter((n) => n.kind !== "scene")) assert.ok((node.ids?.length ?? 0) > 0, `${node.id} has no questions`);
  assert.ok(courseOf(OUTLINES).nodes.every((n) => n.ids === undefined));
});

test("links join a situation to the grammar its lines use, and nothing else", () => {
  const ids = new Set(COURSE.nodes.map((n) => n.id));
  assert.ok(COURSE.links.length > 0);
  for (const link of COURSE.links) {
    assert.ok(link.from.startsWith("scene:") && link.to.startsWith("topic:"));
    assert.ok(ids.has(link.from) && ids.has(link.to));
  }
});

for (const locale of ["de", "ru", "fr", "rm"] as Locale[]) {
  test(`the real course in ${locale} lays out at 320px with no label meeting another`, () => {
    const dict = getDictionary(locale);
    const scenes = dict.situations.scenes as Record<string, { title: string } | undefined>;
    const topics = dict.grammar.topics as Record<string, { title: string } | undefined>;
    const groups = dict.vocabulary.groups as Record<string, string | undefined>;
    const domains = dict.situations.domains as Record<string, { title: string } | undefined>;
    const label = (kind: string, ref: string) =>
      kind === "scene" ? (scenes[ref]?.title ?? ref) : kind === "topic" ? shortName(topics[ref]?.title ?? ref) : (groups[ref] ?? ref);
    const clusters = COURSE.areas.map((a) => ({
      id: a.id,
      label: a.kind === "grammar" ? dict.knowledge.areas.grammar : a.kind === "words" ? dict.knowledge.areas.words : (domains[a.id]?.title ?? a.id),
    }));
    const nodes = COURSE.nodes.map((n) => ({ id: n.id, cluster: n.area, label: label(n.kind, n.ref), weight: 0.5 }));
    // 320px phone, less the page's 20px margins on each side.
    const layout = layoutMap({ clusters, nodes }, 280);
    const labels = layout.nodes.map((n) => n.label.rect);
    for (let i = 0; i < labels.length; i++) {
      assert.ok(labels[i]!.x >= 0 && labels[i]!.x + labels[i]!.w <= 280.5, `${layout.nodes[i]!.id} leaves the width`);
      for (let j = i + 1; j < labels.length; j++) assert.ok(!overlaps(labels[i]!, labels[j]!), `${layout.nodes[i]!.id} meets ${layout.nodes[j]!.id}`);
    }
    // No word of a label was cut across two lines.
    for (const n of layout.nodes) assert.equal(n.label.lines.join(" "), nodes.find((x) => x.id === n.id)!.label.split(/\s+/).join(" "), `${n.id} was cut`);
  });
}

test("links into practice follow the sitting's address: one scope key, goal=nail, the way back", () => {
  assert.equal(drillPath("de", { key: "scene", id: "apero" }), "/de/practice/session?scene=apero");
  assert.equal(drillPath("en", { key: "module", id: "care" }, { nail: true, back: "/en/progress" }), "/en/practice/session?module=care&goal=nail&back=%2Fen%2Fprogress");
  assert.equal(drillPath("de", { key: "scenes", ids: ["tram"] }), "/de/practice/session?scene=tram");
  assert.equal(drillPath("de", { key: "scenes", ids: ["tram", "apero"] }), "/de/practice/session?scenes=tram%2Capero");
  assert.equal(drillPath("de", { key: "words", words: ["nöd", "grad"] }, { nail: true }), "/de/practice/session?words=n%C3%B6d%2Cgrad&goal=nail");
  assert.equal(runPath("ru", "restaurant"), "/ru/situations/restaurant/run");
});
