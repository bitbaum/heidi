import { test } from "node:test";
import assert from "node:assert/strict";
import { ACTIVE_COURSE } from "./registry.ts";
import { closedCourse } from "./closed-course.fixture.ts";
import { COURSE_ATTRIBUTE, currentCourse } from "./current.ts";
import { CHOICE_KEY, courseName, courseOptions, hasChosen, readChoice, switchCourse, type ChoiceStorage } from "./choice.ts";
import { COURSES } from "./registry.ts";

const page = (attribute: string | null) => ({ documentElement: { getAttribute: (name: string) => (name === COURSE_ATTRIBUTE ? attribute : null) } });

test("the browser's course is the one the server wrote on the page, else the deployment's own", () => {
  assert.equal(currentCourse(null), ACTIVE_COURSE, "on the server there is no page");
  assert.equal(currentCourse(page(null)), ACTIVE_COURSE, "switch off: no attribute");
  assert.equal(currentCourse(page("de-ch")).id, "de-ch");
  assert.equal(currentCourse(page("klingon")), ACTIVE_COURSE, "a name this build does not know");
});

test("a course menu exists only with the switch on and more than one course to offer", () => {
  const closed = closedCourse("rm");
  assert.deepEqual(courseOptions("en", false), []);
  assert.deepEqual(courseOptions("en", true, [ACTIVE_COURSE]), []);
  const options = courseOptions("fr", true, COURSES);
  assert.deepEqual(options.map((o) => o.id), COURSES.map((c) => c.id));
  assert.equal(options.find((o) => o.id === closed.id)?.preview, true, "a building course is marked a preview");
  assert.equal(options.find((o) => o.id === "de-ch")?.preview, undefined, "an offered course is not");
  assert.equal(options.find((o) => o.id === ACTIVE_COURSE.id)?.preview, undefined);
  for (const o of options) assert.equal(o.name.charAt(0), o.name.charAt(0).toLocaleUpperCase("fr"), "capitalised for a menu");
  assert.equal(courseName(COURSES.find((c) => c.id === "gsw-zh")!, "xx"), "Zurich German", "a locale without names reads English");
});

test("switching keeps the choice, tells the server, and reloads; onboarding asks only once", () => {
  const map = new Map<string, string>();
  const storage: ChoiceStorage = { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
  const cookies: string[] = [];
  (globalThis as { document?: { cookie: string } }).document = {
    set cookie(line: string) {
      cookies.push(line);
    },
    get cookie() {
      return cookies.join("; ");
    },
  };
  try {
    assert.equal(hasChosen(storage), false);
    assert.equal(hasChosen(storage, "a=1; heidi-course=en"), true, "a cookie that names a course is a choice");
    assert.equal(hasChosen(storage, "a=1"), false);
    let reloaded = 0;
    switchCourse("de-ch", storage, () => reloaded++);
    assert.equal(readChoice(storage).primary, "de-ch");
    assert.ok(map.has(CHOICE_KEY));
    assert.equal(hasChosen(storage), true);
    assert.match(cookies[0]!, /^heidi-course=de-ch;/);
    assert.equal(reloaded, 1);
  } finally {
    delete (globalThis as { document?: unknown }).document;
  }
});

test("the browser audits answer the course question under the key the page reads", async () => {
  const { readFileSync } = await import("node:fs");
  const visitor = readFileSync(new URL("../../scripts/audit/visitor.mjs", import.meta.url), "utf8");
  assert.ok(visitor.includes(`"${CHOICE_KEY}"`), "scripts/audit/visitor.mjs names another key than CHOICE_KEY");
  for (const audit of ["overlays", "responsive", "browsers"]) {
    assert.match(readFileSync(new URL(`../../scripts/audit/${audit}.mjs`, import.meta.url), "utf8"), /answeredCourse\(context\)/, audit);
  }
});
