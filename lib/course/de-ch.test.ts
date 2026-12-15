import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { COURSES, DEFAULT_COURSE, courseById, courseFromEnv, offered, parseScopedId } from "./registry.ts";
import { catalogueCourse, statusOf } from "./catalogue.ts";
import { scorecard } from "./scorecard.ts";
import { packOf } from "../variety/active.ts";
import { SWISS_STANDARD_GERMAN } from "../variety/packs/de-ch.ts";
import { SWISS_STANDARD_CONTENT } from "../variety/packs/de-ch-content.ts";
import { bridgeGrammar } from "../variety/pack.ts";
import { checkAgainst } from "../variety/check.ts";
import { DE_CH_MISSING_GLOSSES, DE_CH_SITUATIONS, reorganiseForTest } from "../situations/packs/de-ch.ts";
import { ALL_SITUATION_PACKS } from "../situations/active.ts";
import { GLOSSES } from "../variety/packs/glosses/gsw-zh.en.ts";
import { buildPracticeBank } from "../domain/practice/published.ts";

/**
 * A09: the Swiss Standard German scaffold. Built only from what the repo
 * already has, buildable with NEXT_PUBLIC_HEIDI_COURSE=de-ch, and not offered.
 */
const COURSE = courseById("de-ch")!;
const ZURICH_LINES = ALL_SITUATION_PACKS.filter((p) => p.variety === DEFAULT_COURSE.pack).flatMap((p) =>
  p.situations.flatMap((s) => s.phrases.map((ph, i) => [`${p.id}/${s.id}:${i}`, ph] as const)),
);
const ZURICH_BY_LINE = new Map(ZURICH_LINES);

describe("the course", () => {
  test("is registered, building, never the default and never offered", () => {
    assert.ok(COURSE);
    assert.equal(COURSE.status, "building");
    assert.equal(offered(COURSE), false);
    assert.notEqual(DEFAULT_COURSE, COURSE);
    assert.equal(COURSES[0], DEFAULT_COURSE);
    assert.equal(courseFromEnv("de-ch"), COURSE, "a de-ch deployment can be built");
    assert.equal(packOf(COURSE), SWISS_STANDARD_GERMAN);
    assert.equal(statusOf(catalogueCourse("de-ch")!), "building");
    assert.equal(parseScopedId("de-ch/verify:tram:0").course, "de-ch");
    for (const locale of ["en", "de", "gsw", "fr", "it", "rm", "ru"]) assert.ok(COURSE.names[locale]?.name, `no name in ${locale}`);
  });

  test("its bridge is an English gloss with no German grammar", () => {
    assert.deepEqual(SWISS_STANDARD_GERMAN.bridges.map((b) => [b.tag, b.relation]), [["en", "gloss"]]);
    assert.equal(bridgeGrammar(SWISS_STANDARD_GERMAN), undefined);
  });
});

describe("its lines", () => {
  test("are the Zurich lines' Standard German, with the English meaning the repo already had, line for line", () => {
    let n = 0;
    for (const pack of DE_CH_SITUATIONS) {
      assert.equal(pack.variety, "de-CH");
      assert.equal(pack.provenance.nativeReviewed, false);
      assert.equal(pack.derivedFrom, DEFAULT_COURSE.pack);
      for (const scene of pack.situations) {
        scene.phrases.forEach((phrase, i) => {
          const zurich = ZURICH_BY_LINE.get(`${pack.id}/${scene.id}:${i}`);
          assert.ok(zurich, `${scene.id}:${i} has no Zurich line`);
          assert.equal(phrase.target, zurich.bridge);
          assert.equal(phrase.bridge, GLOSSES.phrases[zurich.bridge]);
          assert.equal(phrase.direction, zurich.direction);
          assert.equal(phrase.reviewed, false);
          assert.equal(phrase.grammar, undefined, "a Zurich grammar topic came along");
          n += 1;
        });
      }
    }
    assert.equal(n + DE_CH_MISSING_GLOSSES.length, ZURICH_LINES.length, "a Zurich line was dropped without being listed as missing");
  });

  test("a line without an English meaning keeps its whole scene out, listed, never served with an empty meaning", () => {
    const [first] = ZURICH_LINES;
    const without = { ...GLOSSES.phrases };
    delete without[first![1].bridge];
    const { packs, missing } = reorganiseForTest(without);
    const [domain, rest] = first![0].split("/");
    const scene = rest!.split(":")[0]!;
    assert.ok(missing.some((m) => m.scene === scene && m.target === first![1].bridge));
    assert.ok(!packs.find((p) => p.id === domain)?.situations.some((s) => s.id === scene));
  });

  test("pass the Swiss Standard German gate the Zurich course already holds (no ß, the Swiss words)", () => {
    const failing = DE_CH_SITUATIONS.flatMap((p) => p.situations.flatMap((s) => s.phrases))
      .filter((ph) => !checkAgainst(ph.target, SWISS_STANDARD_GERMAN.rules).ok)
      .map((ph) => ph.target);
    assert.deepEqual(failing.slice(0, 5), []);
  });

  test("build into a practice bank of their own course, none of it Zurich's", () => {
    const bank = buildPracticeBank(COURSE, SWISS_STANDARD_GERMAN, ALL_SITUATION_PACKS);
    assert.ok(bank.items.length > 0);
    assert.ok(bank.items.every((item) => item.id.startsWith("de-ch/")));
  });
});

test("the beginner path is for work and daily life, and every lesson is a scene the course has", () => {
  const scenes = new Set(DE_CH_SITUATIONS.flatMap((p) => p.situations.map((s) => s.id)));
  const [path] = SWISS_STANDARD_CONTENT.guided!.paths;
  assert.equal(path!.course, "de-ch");
  assert.ok(path!.reasons.includes("work") && path!.reasons.includes("everyday"));
  assert.ok(path!.lessons.length > 0);
  for (const lesson of path!.lessons) {
    assert.ok(scenes.has(lesson), lesson);
    assert.ok(SWISS_STANDARD_CONTENT.guided!.lessons[lesson], lesson);
  }
});

test("the scorecard says building, not served, and counts reorganised lines as groundwork", () => {
  const row = scorecard().find((r) => r.subject.id === "de-ch")!;
  assert.equal(row.gates.find((g) => g.id === "A-served")?.passed, false);
  assert.equal(row.gates.find((g) => g.id === "L10-path")?.passed, false, "no checkpoints yet");
  assert.equal(row.parts.find((p) => p.id === "lines")?.have, 0, "reorganised lines counted as written for the course");
  assert.ok(row.groundwork.some((g) => g.includes("not offered")));
  assert.ok(row.groundwork.some((g) => /lines reorganised/.test(g)));
});
