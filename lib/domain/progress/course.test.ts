import { test } from "node:test";
import assert from "node:assert/strict";
import { DOMAINS } from "../../situations/display.ts";
import { DISPLAY } from "../../variety/display.ts";
import { PRACTISABLE } from "../practice/pool.ts";
import { OUTLINES } from "../situations/scenes.ts";
import { courseOf } from "./course.ts";
import { drillPath, runPath } from "./links.ts";

const COURSE = courseOf(OUTLINES, { ids: true });

test("the course holds every practisable situation, every topic with questions and every word group, read from the packs", () => {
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

test("every node has something in it, and only «Was du kannst» is sent the question ids", () => {
  for (const node of COURSE.nodes) assert.ok(node.size > 0, `${node.id} is empty`);
  for (const node of COURSE.nodes.filter((n) => n.kind !== "scene")) assert.ok((node.ids?.length ?? 0) > 0, `${node.id} has no questions`);
  assert.ok(courseOf(OUTLINES).nodes.every((n) => n.ids === undefined));
});

test("links into practice follow the sitting's address: one scope key, goal=nail, the way back", () => {
  assert.equal(drillPath("de", { key: "scene", id: "apero" }), "/de/practice/session?scene=apero");
  assert.equal(drillPath("en", { key: "module", id: "care" }, { nail: true, back: "/en/progress" }), "/en/practice/session?module=care&goal=nail&back=%2Fen%2Fprogress");
  assert.equal(drillPath("de", { key: "scenes", ids: ["tram"] }), "/de/practice/session?scene=tram");
  assert.equal(drillPath("de", { key: "scenes", ids: ["tram", "apero"] }), "/de/practice/session?scenes=tram%2Capero");
  assert.equal(drillPath("de", { key: "words", words: ["nöd", "grad"] }, { nail: true }), "/de/practice/session?words=n%C3%B6d%2Cgrad&goal=nail");
  assert.equal(runPath("ru", "restaurant"), "/ru/situations/restaurant/run");
  assert.equal(runPath("de", "restaurant", "/de/organisations/care"), "/de/situations/restaurant/run?back=%2Fde%2Forganisations%2Fcare");
});
