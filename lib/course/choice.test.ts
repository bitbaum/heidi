import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { ACTIVE_COURSE, COURSES, DEFAULT_COURSE, courseById } from "./registry.ts";
import { closedCourse } from "./closed-course.fixture.ts";
import {
  CHOICE_KEY,
  activeCourses,
  courseCookieOf,
  courseOptions,
  decodeChoice,
  initialChoice,
  multiCourse,
  nextActivity,
  pairFor,
  readChoice,
  resolveCourse,
  selectableCourses,
  shortName,
  previewCourses,
  withPaired,
  withPrimary,
  writeChoice,
} from "./choice.ts";
import { createCourseStore, type KeyValue } from "../browser/course-store.ts";
import { LOCALES } from "../i18n/locales.ts";
import { decodeHistory } from "../domain/practice/history.ts";
import { COURSE_HEADER, courseOfRequest } from "../domain/progress/sync.ts";

/**
 * A06 + A13: the course of a request, the course selector's rules, and the
 * optional paired path, with `HEIDI_MULTI_COURSE` off (nothing changes) and on.
 */
const STANDARD = courseById("de-ch")!;
const T0 = new Date("2026-12-15T08:00:00.000Z");
const later = (minutes: number) => new Date(T0.getTime() + minutes * 60_000);

function memory(): KeyValue & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
}

describe("the switch", () => {
  test("is on unless the environment says no", () => {
    assert.equal(multiCourse({}), true);
    assert.equal(multiCourse({ HEIDI_MULTI_COURSE: "0" }), false);
    assert.equal(multiCourse({ HEIDI_MULTI_COURSE: " Off " }), false);
    assert.equal(multiCourse({ HEIDI_MULTI_COURSE: "1" }), true);
    assert.equal(multiCourse({ HEIDI_MULTI_COURSE: " true " }), true);
  });

  test("off: one course, whatever was stored, and no other course's progress is accepted", () => {
    assert.deepEqual(selectableCourses(false), [ACTIVE_COURSE]);
    for (const stored of ["de-ch", "nope", undefined, 7]) assert.equal(resolveCourse(stored, false), ACTIVE_COURSE);
    const asking = (course: string) => new Request("https://x", { headers: { [COURSE_HEADER]: course } });
    assert.equal(courseOfRequest(asking(ACTIVE_COURSE.id), false), ACTIVE_COURSE);
    assert.equal(courseOfRequest(asking(STANDARD.id), false), null, "a building course wrote progress on a one-course site");
    assert.equal(courseOfRequest(new Request("https://x"), false), DEFAULT_COURSE);
  });

  test("on: the stored choice, when it names a shipped course, else the deployment's own", () => {
    closedCourse("rm");
    assert.deepEqual(selectableCourses(true, COURSES, new Set(COURSES.map((c) => c.id))), COURSES);
    assert.deepEqual(selectableCourses(true, COURSES, new Set(["de-ch"])).map((c) => c.id).sort(), COURSES.filter((c) => !c.status || c.id === "de-ch").map((c) => c.id).sort());
    assert.deepEqual(selectableCourses(true, COURSES, new Set()).map((c) => c.id), COURSES.filter((c) => !c.status).map((c) => c.id), "a building course is offered only when previewed");
    assert.deepEqual([...previewCourses({ HEIDI_COURSES_PREVIEW: " de-ch, fr-ch ,," })], ["de-ch", "fr-ch"]);
    assert.equal(previewCourses({}).size, 0);
    assert.equal(resolveCourse("de-ch", true), STANDARD);
    assert.equal(resolveCourse(" de-ch ", true), STANDARD);
    for (const stored of ["xx-yy", "", null, {}, "../gsw-zh"]) assert.equal(resolveCourse(stored, true), ACTIVE_COURSE, String(stored));
    const syncing = (course: string) => new Request("https://x", { headers: { [COURSE_HEADER]: course } });
    assert.equal(courseOfRequest(syncing(STANDARD.id), true, selectableCourses(true, COURSES, new Set(["de-ch"]))), STANDARD);
    assert.equal(courseOfRequest(syncing(STANDARD.id), true, selectableCourses(true, COURSES, new Set())), STANDARD, "an offered course takes progress without a preview");
    assert.equal(courseOfRequest(syncing("rm"), true, selectableCourses(true, COURSES, new Set())), null, "a building course nobody previews takes no progress");
    assert.equal(courseCookieOf("a=1; heidi-course=de-ch; b=2"), "de-ch");
    assert.equal(courseCookieOf(null), null);
  });
});

describe("the paired path", () => {
  test("is off by default and pairs Zurich German with Swiss Standard German", () => {
    const choice = initialChoice(DEFAULT_COURSE.id, T0);
    assert.equal(choice.paired, null);
    assert.deepEqual(activeCourses(choice), [DEFAULT_COURSE.id]);
    assert.equal(pairFor(DEFAULT_COURSE.id), STANDARD);
    assert.equal(pairFor(STANDARD.id)?.id, DEFAULT_COURSE.id);
    assert.equal(pairFor("nope"), undefined);
  });

  test("on, off, on across reloads: suggestions follow the switch, both progress records survive", () => {
    const storage = memory();
    const history = (course = DEFAULT_COURSE) => createCourseStore("history", decodeHistory, course, () => storage);

    // Practising Zurich German, then turning the paired path on and practising Standard German.
    history().write(["zh-1"]);
    writeChoice(storage, withPaired(readChoice(storage), true, later(1)));
    assert.deepEqual(activeCourses(readChoice(storage)), [DEFAULT_COURSE.id, STANDARD.id]);
    history(STANDARD).write(["de-ch/std-1"]);

    // Reload, then off: suggestions are the first course's at once, both records are kept.
    let choice = readChoice(storage);
    writeChoice(storage, withPaired(choice, false, later(2)));
    choice = readChoice(storage);
    assert.deepEqual(activeCourses(choice), [DEFAULT_COURSE.id]);
    assert.equal(choice.paired?.course, STANDARD.id, "off forgot which course it was");
    assert.deepEqual(history().getSnapshot(), ["zh-1"]);
    assert.deepEqual(history(STANDARD).getSnapshot(), ["de-ch/std-1"]);

    // Reload, then on again: the same second course, resumed where it was.
    writeChoice(storage, withPaired(readChoice(storage), true, later(3)));
    choice = readChoice(storage);
    assert.deepEqual(activeCourses(choice), [DEFAULT_COURSE.id, STANDARD.id]);
    assert.deepEqual(history(STANDARD).getSnapshot(), ["de-ch/std-1"]);
    assert.deepEqual(history().getSnapshot(), ["zh-1"]);
    assert.equal(storage.data.has(CHOICE_KEY), true);
  });

  test("Home has ONE next activity, labelled with its course, from the course least recently practised", () => {
    const off = initialChoice(DEFAULT_COURSE.id, T0);
    const on = withPaired(off, true, T0);
    const candidates = { [DEFAULT_COURSE.id]: "zurich: listen at the desk", [STANDARD.id]: "standard: read the confirmation" };
    assert.deepEqual(nextActivity(off, candidates), { course: DEFAULT_COURSE.id, activity: "zurich: listen at the desk" });
    assert.deepEqual(nextActivity(on, candidates, { [DEFAULT_COURSE.id]: later(5).toISOString() }), { course: STANDARD.id, activity: "standard: read the confirmation" });
    assert.deepEqual(nextActivity(on, candidates, { [DEFAULT_COURSE.id]: later(1).toISOString(), [STANDARD.id]: later(5).toISOString() })?.course, DEFAULT_COURSE.id);
    assert.equal(nextActivity(on, {}), null);
  });

  test("a stored choice is read back checked, and changing the first course drops a pair that became it", () => {
    assert.equal(decodeChoice("{"), null);
    assert.equal(decodeChoice(JSON.stringify({ primary: "xx-yy", paired: null, at: "x" })), null);
    const odd = decodeChoice(JSON.stringify({ primary: "gsw-zh", paired: { course: "gsw-zh", on: true }, at: "x" }));
    assert.equal(odd?.paired, null);
    const switched = withPrimary(withPaired(initialChoice(DEFAULT_COURSE.id, T0), true, T0), STANDARD.id, T0);
    assert.deepEqual([switched.primary, switched.paired], [STANDARD.id, null]);
    const broken = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
    assert.equal(readChoice(broken).primary, ACTIVE_COURSE.id);
    assert.doesNotThrow(() => writeChoice(broken, initialChoice()));
  });
});

describe("the header's name for a course", () => {
  // «Français de Suisse romande» beside the menu, the globe and the account ran
  // the header 94px past the edge at 1280 on every /fr page (2026-12-17).
  const LONGEST = 17;
  test(`every course has a name of at most ${LONGEST} characters for the switcher, in every locale`, () => {
    for (const course of COURSES) {
      for (const locale of LOCALES) {
        const short = shortName(course, locale);
        assert.ok(short.length <= LONGEST, `${course.id} in ${locale}: «${short}»`);
        assert.equal(short.charAt(0), short.charAt(0).toLocaleUpperCase(locale), `${course.id} in ${locale}: capitalised`);
      }
    }
  });

  test("a menu option carries the full name for the list and the label, the short one for the bar", () => {
    const options = courseOptions("fr", true, COURSES);
    const french = options.find((o) => o.id === "fr-ch")!;
    assert.equal(french.name, "Français de Suisse romande");
    assert.equal(french.short, "Français");
    assert.equal(options.find((o) => o.id === DEFAULT_COURSE.id)!.short, options.find((o) => o.id === DEFAULT_COURSE.id)!.name, "a short name stays as it is");
  });
});
