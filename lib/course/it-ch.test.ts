import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_COURSE, courseById, courseFromEnv, offered } from "./registry.ts";
import { catalogueCourse, statusOf } from "./catalogue.ts";
import { getDictionary } from "../i18n/index.ts";
import { packOf } from "../variety/active.ts";
import { SWISS_ITALIAN } from "../variety/packs/it-ch.ts";
import { SWISS_ITALIAN_CONTENT } from "../variety/packs/it-ch-content.ts";
import { IT_CH_WORDS, IT_CH_SOURCES, IT_CH_CONVENTIONS } from "../variety/packs/it-ch-conventions.ts";
import { bridgeGrammar } from "../variety/pack.ts";
import { check } from "../variety/check.ts";
import { IT_CH_SITUATIONS } from "../situations/packs/it-ch.ts";
import { ALL_SITUATION_PACKS } from "../situations/active.ts";
import { registerOf } from "../situations/lines.ts";
import { registerMarks } from "../variety/pack.ts";
import { buildPracticeBank } from "../domain/practice/published.ts";
import { conventionQuestions } from "../domain/practice/kinds/convention.ts";

/**
 * The Swiss Italian course (`it-ch`): Standard Italian as used in Ticino and
 * Italian-speaking Graubünden, the Swiss words marked, no dialect lines.
 * Buildable with NEXT_PUBLIC_HEIDI_COURSE=it-ch, and not offered.
 */
const COURSE = courseById("it-ch")!;
const LINES = IT_CH_SITUATIONS.flatMap((p) => p.situations.flatMap((s) => s.phrases));

describe("the course", () => {
  test("is registered, building, never the default and never offered", () => {
    assert.ok(COURSE);
    assert.equal(COURSE.status, "building");
    assert.equal(offered(COURSE), false);
    assert.notEqual(DEFAULT_COURSE, COURSE);
    assert.equal(courseFromEnv("it-ch"), COURSE, "an it-ch deployment can be built");
    assert.equal(packOf(COURSE), SWISS_ITALIAN);
    assert.equal(statusOf(catalogueCourse("it-ch")!), "building");
    for (const locale of ["en", "de", "gsw", "fr", "it", "rm", "ru"]) assert.ok(COURSE.names[locale]?.name, `no name in ${locale}`);
  });

  test("its bridge is an English gloss, with the English the question engine reads and nothing of German", () => {
    assert.deepEqual(SWISS_ITALIAN.bridges.map((b) => [b.tag, b.relation]), [["en", "gloss"]]);
    // Near misses of a line's English meaning (`english-gloss.ts`); no German table.
    assert.ok(bridgeGrammar(SWISS_ITALIAN)?.nearMiss?.days.includes("Thursday"));
    assert.equal(bridgeGrammar(SWISS_ITALIAN)?.saidToo, undefined);
  });
});

describe("its Swiss words and written conventions", () => {
  test("every Swiss word and every convention names a source the course lists, with where in it", () => {
    for (const w of IT_CH_WORDS) {
      assert.ok(IT_CH_SOURCES[w.source], `${w.swiss}: unknown source ${w.source}`);
      assert.ok(w.at.trim(), `${w.swiss}: no place in the source`);
      assert.notEqual(w.swiss.toLowerCase(), w.italy.toLowerCase());
    }
    for (const c of IT_CH_CONVENTIONS) {
      assert.ok(IT_CH_SOURCES[c.source as keyof typeof IT_CH_SOURCES], c.id);
      assert.ok(c.quote.trim() && c.at.trim(), c.id);
    }
  });

  test("the Swiss forms pass the course's own checker, and the Italy forms it names are only tips", () => {
    for (const c of IT_CH_CONVENTIONS) for (const right of c.right) assert.ok(check(right, SWISS_ITALIAN, "dispreferred").ok, `${c.id}: «${right}» is flagged`);
    for (const rule of SWISS_ITALIAN.rules) assert.equal(rule.severity, "dispreferred", `${String(rule.match)} is more than a tip`);
    assert.equal(check("alle ore 14:30", SWISS_ITALIAN, "dispreferred").ok, false);
    assert.equal(check("alle ore 14:30", SWISS_ITALIAN, "foreign").ok, true, "an Italy time never blocks");
    assert.equal(check("la patente di guida", SWISS_ITALIAN, "dispreferred").findings[0]?.suggest, "licenza di condurre");
  });

  test("they become questions: «which is written the Swiss way?»", () => {
    const items = conventionQuestions(SWISS_ITALIAN);
    assert.ok(items.some((i) => i.id.startsWith("convention:it-clock")));
    assert.ok(items.some((i) => i.id === "convention:word:natel"));
  });
});

describe("its lines", () => {
  test("are written for this course in Swiss Italian, unreviewed, and say so", () => {
    for (const pack of IT_CH_SITUATIONS) {
      assert.equal(pack.variety, "it-CH");
      assert.equal(pack.provenance.nativeReviewed, false);
      assert.equal(pack.derivedFrom, undefined, "written new, not reorganised from another course");
    }
    assert.ok(IT_CH_SITUATIONS.flatMap((p) => p.situations).length >= 12);
    for (const scene of IT_CH_SITUATIONS.flatMap((p) => p.situations)) {
      assert.ok(scene.phrases.length >= 12 && scene.phrases.length <= 20, `${scene.id} has ${scene.phrases.length} lines`);
    }
  });

  test("every scene is a blueprint another course has, so its page and words exist", () => {
    const elsewhere = new Set(ALL_SITUATION_PACKS.filter((p) => p.variety !== "it-CH").flatMap((p) => p.situations.map((s) => `${p.id}/${s.id}`)));
    for (const pack of IT_CH_SITUATIONS) for (const s of pack.situations) assert.ok(elsewhere.has(`${pack.id}/${s.id}`), `${pack.id}/${s.id}`);
  });

  test("strangers and offices are addressed with «Lei»: the course reads it from the line", () => {
    const marks = registerMarks(SWISS_ITALIAN);
    const formal = LINES.filter((l) => registerOf(l, marks) === "formal");
    // Most «Lei» lines say it only in the verb («Desidera altro?»); these are the ones whose pronoun says it.
    assert.ok(formal.length >= 10, `only ${formal.length} lines read as «Lei»`);
    assert.ok(!formal.some((l) => /\b(tu|ti|tuo|tua)\b/u.test(l.target)), "a «tu» line read as «Lei»");
  });

  test("build into a practice bank of their own course", () => {
    const bank = buildPracticeBank(COURSE, SWISS_ITALIAN, ALL_SITUATION_PACKS);
    assert.ok(bank.items.length > 0);
    assert.ok(bank.items.every((item) => item.id.startsWith("it-ch/")));
  });
});

test("four guided paths, every lesson a scene the course has, with a goal, a role play and a checkpoint per path", () => {
  const guided = SWISS_ITALIAN_CONTENT.guided!;
  const scenes = new Set(IT_CH_SITUATIONS.flatMap((p) => p.situations.map((s) => s.id)));
  assert.deepEqual(guided.paths.map((p) => p.id), ["arrivare", "lavoro", "salute", "comune-casa"]);
  for (const path of guided.paths) {
    assert.equal(path.course, "it-ch");
    assert.ok(path.lessons.length >= 3, path.id);
    for (const lesson of path.lessons) {
      assert.ok(scenes.has(lesson), `${path.id}: ${lesson}`);
      assert.ok(guided.lessons[lesson], `${path.id}: ${lesson} has no goal`);
      assert.ok(guided.rolePlays[lesson], `${path.id}: ${lesson} has no role play`);
      const after = guided.lessons[lesson]!.after;
      if (after) assert.ok(scenes.has(after), `${lesson} builds on ${after}, which is no scene`);
    }
    assert.ok(guided.checkpoints[path.id], `${path.id} has no checkpoint`);
    assert.match(guided.conversationPrompt(undefined, path.id, "en") ?? "", /Ticino/);
  }
  assert.match(guided.conversationPrompt("bakery", undefined, "de") ?? "", /Tessin/);
});


test("Swiss Italian preview has localized grammar topics with practice questions", () => {
  const topics = SWISS_ITALIAN.grammar ?? [];
  assert.equal(topics.length, 7);
  for (const locale of ["en", "it", "de"] as const) {
    const words: Partial<Record<string, { rule: string }>> = getDictionary(locale, COURSE).grammar.topics;
    for (const topic of topics) {
      assert.ok(words[topic.id]?.rule, `${locale}: ${topic.id}`);
      assert.ok(topic.drills?.length, topic.id);
    }
  }
});
