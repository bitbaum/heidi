import { UKRAINIAN } from "../variety/packs/uk.ts";
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { ACTIVE_COURSE, COURSES, DEFAULT_COURSE, courseById, courseFromEnv, courseOfStored, parseScopedId, scopedId } from "./registry.ts";
import { COURSE, SHIPPED_PACKS, VARIETY, packOf } from "../variety/active.ts";
import { SITUATIONS } from "../situations/active.ts";
import { inCourse, packItems } from "../domain/practice/generate.ts";
import { askedAlone, createQuestionStandard } from "../domain/questions/bank.ts";
import { ASKED_ITEMS, buildPracticeBank, PACK_ITEMS } from "../domain/practice/published.ts";

describe("the course registry", () => {
  test("ids are unique, well-formed and never contain the scope separator", () => {
    const ids = COURSES.map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  test("every course names a pack this build ships, and the active one resolves", () => {
    for (const course of COURSES) assert.equal(packOf(course).tag, course.pack);
    assert.equal(COURSE, ACTIVE_COURSE);
    assert.equal(VARIETY, packOf(ACTIVE_COURSE));
    assert.throws(() => packOf({ id: "x", pack: "not-shipped", entry: "zero", bridge: "en", names: { en: { name: "X", in: "in X" } } }), /does not ship/);
    assert.ok(SHIPPED_PACKS.length >= 1);
  });

  test("the course that existed before courses is the default and keeps its id", () => {
    // Written into every learner's browser and into three database columns.
    assert.equal(DEFAULT_COURSE.id, "gsw-zh");
    assert.equal(courseById("gsw-zh"), DEFAULT_COURSE);
    assert.equal(courseById("nope"), undefined);
    assert.equal(courseById(7), undefined);
  });
});

describe("ids that are unique across courses", () => {
  const other = { id: "fr-ch" };

  test("the default course's ids are exactly what they always were", () => {
    assert.equal(scopedId(DEFAULT_COURSE, "article:tram"), "article:tram");
    assert.deepEqual(parseScopedId("article:tram"), { course: DEFAULT_COURSE.id, id: "article:tram" });
  });

  test("another course's ids are prefixed, so the same content never collides", () => {
    assert.equal(scopedId(other, "article:tram"), "fr-ch/article:tram");
    assert.notEqual(scopedId(other, "article:tram"), scopedId(DEFAULT_COURSE, "article:tram"));
  });

  test("an id with a slash that names no course is still the default course's", () => {
    assert.deepEqual(parseScopedId("unknown/thing"), { course: DEFAULT_COURSE.id, id: "unknown/thing" });
  });

  test("no published item id contains the separator, and none changed by being placed in its course", () => {
    const bare = packItems(VARIETY, SITUATIONS);
    assert.deepEqual(
      PACK_ITEMS.map((i) => i.id),
      bare.map((i) => i.id),
      "the default course's item ids must stay as they were stored",
    );
    for (const item of bare) assert.ok(!item.id.includes("/"), `${item.id} contains the scope separator`);
    assert.equal(new Set(bare.map((i) => i.id)).size, bare.length, "item ids are unique within the course");
  });

  test("the same items in a second course share no id with the first", () => {
    const bare = packItems(VARIETY, SITUATIONS).slice(0, 50);
    const second = inCourse({ id: "fr-ch", pack: "x", entry: "zero", bridge: "en", names: { en: { name: "Swiss French", in: "in Swiss French" } } }, bare);
    const first = new Set(inCourse(DEFAULT_COURSE, bare).map((i) => i.id));
    for (const item of second) assert.ok(!first.has(item.id));
    assert.equal(second[0]!.kind, bare[0]!.kind);
  });

  test("a stored record's course: nothing is the default, a pack tag is its course, an unknown name is nobody's", () => {
    assert.equal(courseOfStored(undefined), DEFAULT_COURSE.id);
    assert.equal(courseOfStored(""), DEFAULT_COURSE.id);
    for (const course of COURSES) {
      assert.equal(courseOfStored(course.id), course.id);
      assert.equal(courseOfStored(course.pack), course.id, "what the listening records named until 2026-11-25");
    }
    assert.equal(courseOfStored("xx"), null);
    assert.equal(courseOfStored(7), null);
  });

  test("the Ukrainian fixture builds through the production practice pipeline without Zurich situations", () => {
    const course = { id: "uk", pack: UKRAINIAN.tag, entry: "zero", bridge: "en", names: { en: { name: "Ukrainian", in: "in Ukrainian" } } } as const;
    const zurichClaims = ASKED_ITEMS.filter((item) => item.kind === "verify");
    const before = zurichClaims.filter(askedAlone);
    const bank = buildPracticeBank(course, UKRAINIAN, SITUATIONS);
    assert.deepEqual(bank, buildPracticeBank(course, UKRAINIAN, []));
    assert.ok(bank.items.length > 0);
    assert.ok(bank.asked.length > 0);
    assert.deepEqual(zurichClaims.filter(askedAlone), before);
    const spot = { words: ["testen", "слово", "Test"], answer: 0 };
    const zurich = createQuestionStandard(VARIETY, SITUATIONS);
    const ukrainian = createQuestionStandard(UKRAINIAN, []);
    assert.deepEqual(zurich.scoredSpot(spot).scores.at(-1), [1, 0, 0]);
    assert.deepEqual(ukrainian.scoredSpot(spot).scores.at(-1), [0, 0, 0]);
    assert.ok(bank.items.every((item) => item.id.startsWith("uk/")));
    assert.throws(() => buildPracticeBank(course, VARIETY, SITUATIONS), /expects uk/);
  });
});

test("a deployment picks its course by id; unset is the default, and a wrong id stops the build", () => {
  assert.equal(courseFromEnv(undefined), DEFAULT_COURSE);
  assert.equal(courseFromEnv("  "), DEFAULT_COURSE);
  for (const course of COURSES) assert.equal(courseFromEnv(course.id), course);
  assert.throws(() => courseFromEnv("fr-ch-typo"), /NEXT_PUBLIC_HEIDI_COURSE/);
});
