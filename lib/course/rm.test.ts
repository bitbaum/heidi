import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { COURSES, DEFAULT_COURSE, courseById, courseFromEnv, offered } from "./registry.ts";
import { catalogueCourse, statusOf } from "./catalogue.ts";
import { packOf } from "../variety/active.ts";
import { ROMANSH } from "../variety/packs/rm.ts";
import { guidedFor } from "../variety/guided.ts";
import { RM_SITUATIONS } from "../situations/packs/rm-first-steps.ts";
import { phrasesOf } from "../situations/pack.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";

/**
 * Romansh (Rumantsch Grischun): a scaffold, buildable with
 * NEXT_PUBLIC_HEIDI_COURSE=rm and not offered. What these hold is the house
 * rule for a language nobody here speaks: every word names the dictionary
 * entry it was read in, every line names where each of its words was
 * checked, and nothing claims a review it has not had.
 */
const COURSE = courseById("rm")!;
const ENTRY = /entry [0-9a-f]{24}/;
const VOWEL = /^[aeiouàèéìòù]/i;

describe("the Romansh course", () => {
  test("is registered, building, never the default and never offered", () => {
    assert.ok(COURSE);
    assert.equal(COURSE.status, "building");
    assert.equal(offered(COURSE), false);
    assert.notEqual(DEFAULT_COURSE, COURSE);
    assert.equal(COURSES[0], DEFAULT_COURSE);
    assert.equal(courseFromEnv("rm"), COURSE, "an rm deployment can be built");
    assert.equal(packOf(COURSE), ROMANSH);
    assert.equal(statusOf(catalogueCourse("rm")!), "building");
    for (const locale of LOCALES) assert.ok(COURSE.names[locale]?.name, `no name in ${locale}`);
  });

  test("the catalogue records which Romansh it teaches, and that the idioms are still open", () => {
    const open = catalogueCourse("rm")!.open.join(" ");
    assert.match(open, /Rumantsch Grischun/);
    for (const idiom of ["Sursilvan", "Sutsilvan", "Surmiran", "Puter", "Vallader"]) assert.match(open, new RegExp(idiom));
  });

  test("its bridge is an English gloss", () => {
    assert.deepEqual(ROMANSH.bridges.map((b) => [b.tag, b.relation]), [["en", "gloss"]]);
  });
});

describe("its words", () => {
  const words = ROMANSH.vocabulary ?? [];

  test("about a hundred and fifty, each with the Pledari Grond entry it was read in", () => {
    assert.ok(words.length >= 140, `${words.length} words`);
    for (const word of words) {
      assert.equal(word.source, "pledari-grond", word.target);
      assert.match(word.locator ?? "", ENTRY, `${word.target} names no entry`);
      assert.notEqual(word.target.toLowerCase(), word.bridge.toLowerCase(), `${word.target} is the same in English`);
    }
    const targets = words.map((w) => w.target);
    assert.equal(new Set(targets).size, targets.length, "a word is listed twice");
  });

  test("an article agrees with how the word begins: l' before a vowel, il or la before a consonant", () => {
    for (const word of words) {
      if (!word.article) continue;
      assert.equal(word.article === "l'", VOWEL.test(word.target), `${word.article} ${word.target}`);
    }
  });

  test("the numbers one to twenty and the seven days are all there", () => {
    assert.equal(words.filter((w) => w.wordClass === "number").length, 21, "1–20, with both forms of two");
    for (const day of ["glindesdi", "mardi", "mesemna", "gievgia", "venderdi", "sonda", "dumengia"]) {
      assert.ok(words.some((w) => w.target === day), day);
    }
  });
});

describe("its lines", () => {
  test("every line names where each of its words was checked, and none claims a reading by a speaker", () => {
    for (const pack of RM_SITUATIONS) {
      assert.equal(pack.variety, "rm");
      assert.equal(pack.provenance.nativeReviewed, false);
      for (const phrase of phrasesOf(pack)) {
        assert.ok(phrase.citations && phrase.citations.length > 0, `«${phrase.target}» cites nothing`);
        for (const c of phrase.citations) {
          if (c.source === "pledari-grond") assert.match(c.locator, ENTRY, `«${phrase.target}»: a dictionary citation without an entry`);
        }
        assert.equal(phrase.reviewed, false, `«${phrase.target}» claims a review`);
      }
    }
  });

  test("four to six scenes of eight to twelve lines", () => {
    const scenes = RM_SITUATIONS.flatMap((p) => p.situations);
    assert.ok(scenes.length >= 4 && scenes.length <= 6);
    for (const scene of scenes) assert.ok(scene.phrases.length >= 8 && scene.phrases.length <= 12, `${scene.id}: ${scene.phrases.length}`);
  });

  test("every scene and its domain have their words in every interface language", () => {
    for (const locale of LOCALES) {
      const t = getDictionary(locale).situations;
      for (const pack of RM_SITUATIONS) {
        const domain = t.domains[pack.id as keyof typeof t.domains];
        assert.ok(domain?.title.trim() && domain.lead.trim(), `${locale}: no words for the ${pack.id} domain`);
        for (const scene of pack.situations) {
          const words = t.scenes[scene.id as keyof typeof t.scenes];
          assert.ok(words?.title.trim() && words.scene.trim(), `${locale}: no words for ${scene.id}`);
        }
      }
    }
  });
});

describe("the guided path «Bainvegni»", () => {
  const guided = guidedFor(ROMANSH);

  test("is the course's one path, through every first-steps scene, each with a goal", () => {
    assert.deepEqual(guided.paths.map((p) => [p.id, p.course]), [["bainvegni", "rm"]]);
    const scenes = RM_SITUATIONS.flatMap((p) => p.situations.map((s) => s.id));
    assert.deepEqual([...guided.paths[0]!.lessons].sort(), [...scenes].sort());
    for (const id of guided.paths[0]!.lessons) {
      const lesson = guided.lessons[id];
      assert.ok(lesson?.de.trim() && lesson.en.trim(), `${id} has no goal`);
    }
  });
});

describe("its runs", () => {
  test("keep their word questions: a course this small is below the balancer's floor (`BALANCE_FLOOR`)", async () => {
    const { courseData } = await import("./data.ts");
    const { runAsks } = await import("../domain/situations/scene.ts");
    const asks = courseData("rm").runScenes.flatMap((scene) => runAsks(scene));
    // Measured 2026-12-17: five word questions and four «which line» questions before the balance, none and three after it.
    assert.ok(asks.filter((a) => a.kind === "word").length >= 5, "the word questions stay");
    assert.ok(asks.filter((a) => a.kind === "pick").length >= 4, "the line questions stay");
  });
});


test("Romansh preview has first-steps grammar in Romansh, German and English", () => {
  const topics = ROMANSH.grammar ?? [];
  assert.equal(topics.length, 3);
  for (const locale of ["en", "rm", "de"] as const) {
    const words: Partial<Record<string, { rule: string }>> = getDictionary(locale, courseById("rm")!).grammar.topics;
    for (const topic of topics) {
      assert.ok(words[topic.id]?.rule, `${locale}: ${topic.id}`);
      assert.ok(topic.drills?.length, topic.id);
    }
  }
});
