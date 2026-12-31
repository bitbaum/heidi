import { test } from "node:test";
import assert from "node:assert/strict";
import { ACTIVE_COURSE } from "./registry.ts";
import { closedCourse } from "./closed-course.fixture.ts";
import { courseData, coursesBuilt } from "./data.ts";
import { DISPLAY, displayFor } from "../variety/display.ts";
import { domainsFor, scenesFor } from "../situations/display.ts";
import { SITUATIONS } from "../situations/active.ts";
import { resolveCourse } from "./choice.ts";
import { courseById } from "./registry.ts";

/**
 * SCALE (A06): a request builds its own course and nothing else, and only
 * what it reads. First in this file, before any test below reads a bank.
 */
test("asking for one course builds that course only, and none of its heavy fields until read", () => {
  const before = coursesBuilt();
  const data = courseData("it-ch");
  assert.deepEqual(coursesBuilt(), [...before.filter((id) => id !== "it-ch"), "it-ch"]);
  for (const field of ["bank", "runScenes", "pool", "mastery", "reading"] as const) {
    assert.equal(typeof Object.getOwnPropertyDescriptor(data, field)?.get, "function", `${field} was built before anybody read it`);
  }
  void data.bank;
  assert.equal(Object.getOwnPropertyDescriptor(data, "bank")?.get, undefined, "read once, the bank is kept as a value");
  assert.equal(courseData("it-ch"), data, "built once, then kept");
});

test("a page and a client component see the same projection of a course: one object per course", () => {
  const course = courseById("fr-ch")!;
  const data = courseData("fr-ch");
  assert.equal(data.display, displayFor(course));
  assert.equal(data.domains, domainsFor(course));
  assert.equal(data.scenes, scenesFor(course));
  assert.equal(displayFor(courseById(ACTIVE_COURSE.id)!), DISPLAY, "the default course's projection IS the module constant");
});

test("the default course's data is exactly what the module-level aliases hold", () => {
  const data = courseData(ACTIVE_COURSE.id);
  assert.deepEqual(data.display, DISPLAY);
  assert.deepEqual(data.situations, SITUATIONS);
  assert.equal(courseData(ACTIVE_COURSE.id), data, "built once, then kept");
});

test("another course's data is its own: its pack, its situations, its projection", () => {
  const other = courseData("de-ch");
  assert.equal(other.pack.tag, "de-CH");
  assert.equal(other.display.tag, "de-CH");
  assert.notEqual(other.display.tag, DISPLAY.tag);
  for (const pack of other.situations) assert.equal(pack.variety, "de-CH");
  assert.throws(() => courseData("nope" as never));
});

test("with the switch off, every request is the build's course, whatever the cookie says", () => {
  assert.equal(resolveCourse("de-ch", false), ACTIVE_COURSE);
  assert.equal(resolveCourse("de-ch", true).id, "de-ch");
  assert.equal(resolveCourse("klingon", true), ACTIVE_COURSE);
});

test("the default course's bank, runs and paths are the module-level aliases, unchanged", async () => {
  const { PACK_ITEMS, ASKED_ITEMS, CHECKS, LISTENING, SAY_ITEMS } = await import("../domain/practice/published.ts");
  const { RUN_SCENES, OUTLINES } = await import("../domain/situations/scenes.ts");
  const { DOMAINS } = await import("../situations/display.ts");
  const { activeGuided } = await import("../variety/guided.ts");
  const data = courseData(ACTIVE_COURSE.id);
  assert.equal(data.bank.items, PACK_ITEMS);
  assert.equal(data.bank.asked, ASKED_ITEMS);
  assert.equal(data.bank.checks, CHECKS);
  assert.equal(data.bank.listening, LISTENING);
  assert.equal(data.bank.say, SAY_ITEMS);
  assert.equal(data.runScenes, RUN_SCENES);
  assert.equal(data.outlines, OUTLINES);
  assert.equal(data.domains, DOMAINS);
  assert.deepEqual(data.guided, activeGuided());
});

test("another course builds its own bank and runs, with none of the default course's lines in them", async () => {
  const { PACK_ITEMS, ASKED_ITEMS } = await import("../domain/practice/published.ts");
  const { RUN_SCENES } = await import("../domain/situations/scenes.ts");
  const before = { items: PACK_ITEMS.length, asked: ASKED_ITEMS.length, runs: JSON.stringify(RUN_SCENES).length };
  const other = courseData("de-ch");
  const zurich = new Set(SITUATIONS.flatMap((p) => p.situations.flatMap((s) => s.phrases.map((ph) => ph.target))));
  const own = new Set(other.situations.flatMap((p) => p.situations.flatMap((s) => s.phrases.map((ph) => ph.target))));
  const foreign = [...zurich].filter((t) => !own.has(t));
  assert.ok(other.bank.items.length > 0, "the course has questions");
  for (const item of other.bank.items) assert.ok(item.id.startsWith("de-ch/"), `${item.id} is scoped to its course`);
  const text = JSON.stringify([other.bank.items, other.runScenes]);
  for (const line of foreign) assert.ok(!text.includes(JSON.stringify(line)), `a Zurich line reached de-ch: ${line}`);
  assert.equal(other.runScenes.length, other.scenes.length);
  assert.equal(other.outlines.length, other.runScenes.length);
  for (const run of other.runScenes) assert.ok(other.scenes.some((s) => s.id === run.id));
  // Building it changed nothing of the default course's.
  assert.deepEqual(
    { items: PACK_ITEMS.length, asked: ASKED_ITEMS.length, runs: JSON.stringify(RUN_SCENES).length },
    before,
  );
  assert.equal(courseData("de-ch").bank, other.bank, "built once, then kept");
});

test("an API request's course comes from its cookie, and not with the switch off", async () => {
  const { routeCourse } = await import("./route.ts");
  const { courseAccess } = await import("./choice.ts");
  const asking = (cookie?: string) => ({ headers: new Headers(cookie ? { cookie } : {}) });
  const on = { HEIDI_MULTI_COURSE: "1" };
  assert.equal(routeCourse(asking("heidi-course=de-ch"), courseAccess(false, { HEIDI_MULTI_COURSE: "0" })), ACTIVE_COURSE);
  assert.equal(routeCourse(asking("heidi-course=de-ch"), courseAccess(false, {})).id, "de-ch", "on by default, and the course is offered");
  assert.equal(routeCourse(asking(), courseAccess(false, on)), ACTIVE_COURSE);
  closedCourse("rm");
  assert.equal(routeCourse(asking("heidi-course=rm"), courseAccess(false, on)), ACTIVE_COURSE, "a building course needs the preview list");
  assert.equal(routeCourse(asking("a=1; heidi-course=rm"), courseAccess(false, { ...on, HEIDI_COURSES_PREVIEW: "rm" })).id, "rm");
});

test("another course's pool, map and mastery draw on its own questions and scenes", async () => {
  const { PRACTISABLE } = await import("../domain/practice/pool.ts");
  const other = courseData("de-ch");
  const own = new Set(other.bank.asked.map((i) => i.id));
  for (const item of other.pool.sittingPool({ kind: "all" })) assert.ok(own.has(item.id));
  for (const id of other.pool.practisable.scene) assert.ok(other.scenes.some((s) => s.id === id));
  assert.equal(courseData(ACTIVE_COURSE.id).pool.practisable, PRACTISABLE);
  const scene = other.pool.practisable.scene[0];
  if (scene) {
    const plan = other.mastery.sceneSubject(scene);
    for (const item of plan.items) assert.ok(item.id.startsWith("de-ch/"));
  }
});

test("every registered course builds its data from its own packs, and none holds another's scene ids by accident", async () => {
  const { COURSES } = await import("./registry.ts");
  for (const course of COURSES) {
    const data = courseData(course.id);
    for (const pack of data.situations) assert.equal(pack.variety, data.pack.tag, course.id);
    const ids = data.scenes.map((s) => s.id);
    assert.deepEqual([...new Set(ids)], ids, `${course.id}: a scene id twice`);
    assert.deepEqual(data.runScenes.map((r) => r.id).sort(), [...ids].sort(), `${course.id}: a run per scene`);
    if (course.id !== ACTIVE_COURSE.id) for (const item of data.bank.items) assert.ok(item.id.startsWith(`${course.id}/`), `${course.id}: ${item.id}`);
  }
});
