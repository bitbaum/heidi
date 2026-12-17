import { test } from "node:test";
import assert from "node:assert/strict";
import { COURSE_TEXT } from "./dictionaries/course-text.ts";
import { getDictionary } from "./index.ts";
import { LOCALES, type Locale } from "./locales.ts";
import { courseWords, overlay, withCourse } from "./course-words.ts";
import { COURSES, courseById } from "../course/registry.ts";
import { de } from "./dictionaries/de.ts";

/**
 * A course's own words over the shared ones (`dictionaries/course-text.ts`).
 * The shared sentence is what every other course reads, so it may not name
 * the course whose words replace it; the course's own sentence must replace
 * one that exists, or it is a typo nobody sees.
 */

function leaves(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (!value || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
}

function at(dict: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((v, k) => (v as Record<string, unknown> | undefined)?.[k], dict);
}

test("every course text replaces a string the shared dictionaries have", () => {
  for (const [course, byLocale] of Object.entries(COURSE_TEXT)) {
    assert.ok(courseById(course), `${course} is not a course`);
    for (const [locale, own] of Object.entries(byLocale)) {
      for (const [path] of leaves(own)) {
        assert.equal(typeof at(de, path), "string", `${course} ${locale}: ${path} is not a string of the shared dictionary`);
      }
    }
  }
});

test("a course that writes its own sentence writes it in every locale", () => {
  for (const [course, byLocale] of Object.entries(COURSE_TEXT)) {
    const paths = new Set(Object.values(byLocale).flatMap((own) => leaves(own).map(([p]) => p)));
    for (const locale of LOCALES) {
      const mine = new Set(leaves(byLocale[locale]).map(([p]) => p));
      for (const path of paths) assert.ok(mine.has(path), `${course} has ${path} in some locales but not in ${locale}`);
    }
  }
});

test("the shared sentence a course replaces names no course: the others read it", () => {
  const named = /z[uü]ri(ch|g)|züri|zurigo|turitg|цюрих/i;
  for (const byLocale of Object.values(COURSE_TEXT)) {
    for (const [locale, own] of Object.entries(byLocale)) {
      for (const [path] of leaves(own)) {
        const shared = at(getDictionaryRaw(locale as Locale), path) as string;
        assert.doesNotMatch(shared, named, `${locale} ${path} still names Zurich in the shared dictionary`);
      }
    }
  }
});

test("each course reads its own words, and the others the shared ones filled with their name", () => {
  for (const course of COURSES) {
    for (const locale of LOCALES) {
      const dict = getDictionary(locale, course);
      const own = COURSE_TEXT[course.id]?.[locale];
      // A course's own sentence may name it with `{variety}`, filled like the shared ones.
      for (const [path, value] of leaves(own)) assert.equal(at(dict, path), withCourse(value, courseWords(course, locale)), `${course.id} ${locale} ${path}`);
      if (!own) assert.doesNotMatch(dict.reading.title, /\{/, `${course.id} ${locale}: an unfilled token`);
    }
  }
});

test("overlay replaces strings and shares what it does not touch", () => {
  const base = { a: { x: "1", y: "2" }, b: { z: "3" } };
  const out = overlay(base, { a: { y: "two" } });
  assert.deepEqual(out, { a: { x: "1", y: "two" }, b: { z: "3" } });
  assert.equal(out.b, base.b);
  assert.equal(overlay(base, undefined), base);
});

test("overlay lays a list over element by element, and `{}` keeps an element", () => {
  const base = { list: [{ kind: "a", text: "1" }, { kind: "b", text: "2" }, { kind: "a", text: "3" }] };
  const out = overlay(base, { list: [{ text: "one" }, {}, { text: "three" }] });
  assert.deepEqual(out.list, [{ kind: "a", text: "one" }, { kind: "b", text: "2" }, { kind: "a", text: "three" }]);
  assert.equal(out.list[1], base.list[1]);
});

/** The shared dictionary of a locale before any course fills it: a course with no own words and no names to fill. */
function getDictionaryRaw(locale: Locale): unknown {
  return getDictionary(locale, { id: "-", names: { en: { name: "{variety}", in: "{varietyIn}" } } });
}

test("a regional word is set against the course's other country, never Germany for a Romance course", () => {
  const sentence = (locale: Locale, id: string) => getDictionary(locale, courseById(id)!).practice.lessons["convention-word"];
  assert.match(sentence("fr", "fr-ch"), /en France/);
  assert.match(sentence("en", "fr-ch"), /in France/);
  assert.match(sentence("it", "it-ch"), /in Italia/);
  assert.match(sentence("en", "it-ch"), /in Italy/);
  assert.match(sentence("de", "gsw-zh"), /in Deutschland/);
  for (const locale of LOCALES) for (const id of ["fr-ch", "it-ch"]) {
    assert.doesNotMatch(sentence(locale, id), /Allemagne|Germania|Germany|Deutschland|Dütschland|Германии/, `${id} ${locale}`);
  }
});
