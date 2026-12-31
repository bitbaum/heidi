import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { courseData } from "./data.ts";
import { COURSES, DEFAULT_COURSE, courseById, courseFromEnv, offered, parseScopedId } from "./registry.ts";
import { catalogueCourse, statusOf } from "./catalogue.ts";
import { scorecard } from "./scorecard.ts";
import { packOf } from "../variety/active.ts";
import { SWISS_STANDARD_GERMAN } from "../variety/packs/de-ch.ts";
import { ENGLISH_GLOSS } from "../variety/packs/english-gloss.ts";
import { SWISS_STANDARD_CONTENT } from "../variety/packs/de-ch-content.ts";
import { bridgeGrammar, type DeclaredLevel } from "../variety/pack.ts";
import { check } from "../variety/check.ts";
import { DE_CH_SITUATIONS } from "../situations/packs/de-ch.ts";
import { ALL_SITUATION_PACKS } from "../situations/active.ts";
import { SOURCES } from "../research/sources.ts";
import { OWN_LINES } from "../situations/pack.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
import { buildPracticeBank } from "../domain/practice/published.ts";
import { articleItems, formItems } from "../domain/practice/kinds/vocabulary.ts";
import { recommendPath } from "../domain/paths/path.ts";
import { isSkill } from "../situations/skills.ts";

/**
 * A09: Swiss Standard German, a course for learners with no German. Buildable
 * with NEXT_PUBLIC_HEIDI_COURSE=de-ch and not offered until it is reviewed.
 *
 * These hold the course's own content to the contract the Zurich packs keep
 * (`situations/contract.test.ts`), with this course's gate and its English
 * gloss in place of a German bridge.
 */
const COURSE = courseById("de-ch")!;
const SCENES = DE_CH_SITUATIONS.flatMap((p) => p.situations.map((s) => ({ ...s, domain: p.id })));
const LINES = SCENES.flatMap((s) => s.phrases.map((p, i) => ({ scene: s.id, i, ...p })));
const LEVELS: readonly DeclaredLevel[] = ["A1", "A2", "B1"];
const guided = SWISS_STANDARD_CONTENT.guided!;

describe("the course", () => {
  test("is registered and offered (since 2026-12-24), and never the default", () => {
    assert.ok(COURSE);
    assert.equal(COURSE.status, undefined);
    assert.equal(offered(COURSE), true);
    assert.notEqual(DEFAULT_COURSE, COURSE);
    assert.equal(COURSES[0], DEFAULT_COURSE);
    assert.equal(courseFromEnv("de-ch"), COURSE, "a de-ch deployment can be built");
    assert.equal(packOf(COURSE), SWISS_STANDARD_GERMAN);
    assert.equal(statusOf(catalogueCourse("de-ch")!), "live");
    assert.equal(parseScopedId("de-ch/verify:tram:0").course, "de-ch");
    for (const locale of ["en", "de", "gsw", "fr", "it", "rm", "ru"]) assert.ok(COURSE.names[locale]?.name, `no name in ${locale}`);
  });

  test("its bridge is the English gloss of every course from zero, with no German grammar", () => {
    assert.deepEqual(SWISS_STANDARD_GERMAN.bridges.map((b) => [b.tag, b.relation]), [["en", "gloss"]]);
    // English's near misses and word classes, so its heard lines can be asked (`english-gloss.ts`); nothing of German's.
    assert.equal(bridgeGrammar(SWISS_STANDARD_GERMAN), ENGLISH_GLOSS.grammar);
  });
});

describe("its scenes, written for a learner from zero", () => {
  test("at least fourteen scenes from the fide fields, each of 12 to 20 lines", () => {
    assert.ok(SCENES.length >= 14, `${SCENES.length} scenes`);
    for (const s of SCENES) assert.ok(s.phrases.length >= 12 && s.phrases.length <= 20, `${s.id}: ${s.phrases.length} lines`);
    for (const id of ["registration-office", "flat-viewing", "landlord-letter", "doctor-by-phone", "pharmacy-counter", "insurer-letter", "job-interview", "first-workday", "email-to-manager", "parent-teacher-talk", "parcel-pickup", "bank-account", "train-counter", "supermarket", "new-neighbours"])
      assert.ok(SCENES.some((s) => s.id === id), id);
  });

  test("are the course's own, in its tag, and say nobody has reviewed them", () => {
    for (const pack of DE_CH_SITUATIONS) {
      assert.equal(pack.variety, "de-CH");
      assert.equal(pack.derivedFrom, undefined, "written for the course, not reorganised");
      assert.equal(pack.provenance.nativeReviewed, false);
    }
  });

  test("every line passes Switzerland's conventions at the strictest threshold, and has no ß", () => {
    const failing = LINES.filter((l) => /ß/.test(l.target) || check(l.target, SWISS_STANDARD_GERMAN, "dispreferred").findings.length > 0);
    assert.deepEqual(failing.map((l) => `${l.scene}:${l.i} «${l.target}»`), []);
  });

  test("every line has an English meaning, a level from A1 to B1 and a source that exists", () => {
    for (const l of LINES) {
      assert.ok(l.bridge.trim() && l.bridge !== l.target, `${l.scene}:${l.i}`);
      assert.ok(l.level && LEVELS.includes(l.level), `${l.scene}:${l.i} has level ${l.level}`);
      assert.ok(l.source === OWN_LINES || l.source in SOURCES, `${l.scene}:${l.i} cites «${l.source}»`);
      assert.equal(l.grammar, undefined, "the course has no grammar topics yet");
      if (l.skill) {
        assert.ok(isSkill(l.skill));
        assert.equal(l.direction, "say");
      }
    }
  });

  test("the language rises: the first domain is mostly A1, the work scenes mostly B1", () => {
    const share = (domain: string, level: DeclaredLevel) => {
      const lines = SCENES.filter((s) => s.domain === domain).flatMap((s) => s.phrases);
      return lines.filter((p) => p.level === level).length / lines.length;
    };
    assert.ok(share("settling-in", "A1") > 0.6, "settling in is A1");
    assert.ok(share("employers", "B1") > 0.4, "work reaches B1");
    assert.equal(SCENES.find((s) => s.id === "registration-office")!.phrases.every((p) => p.level === "A1"), true);
  });

  test("every domain is mostly heard, and every scene has something to say", () => {
    for (const pack of DE_CH_SITUATIONS) {
      const lines = pack.situations.flatMap((s) => s.phrases);
      assert.ok(lines.filter((p) => p.direction === "hear").length >= lines.length / 3, pack.id);
    }
    for (const s of SCENES) assert.ok(s.phrases.some((p) => p.direction === "say"), s.id);
  });

  test("a beat boundary is a line of the scene, ascending", () => {
    for (const s of SCENES) {
      const beats = s.beats ?? [];
      assert.deepEqual([...beats].sort((a, b) => a - b), [...beats], s.id);
      for (const b of beats) assert.ok(b > 0 && b < s.phrases.length, `${s.id}: beat at ${b}`);
    }
  });

  test("an id this course shares with another brings its own words; every other id is its own", () => {
    // A shared id is the same moment of the same sector (the care home's
    // shift), so an organisation finds its sector in every course. What the
    // shared dictionary says of it was written for Zurich, so it must not be read here.
    for (const pack of DE_CH_SITUATIONS.filter((p) => p.words)) {
      for (const locale of LOCALES) assert.ok(pack.words![locale]?.title.trim() && pack.words![locale]?.lead?.trim(), `${pack.id}: ${locale}`);
      for (const s of pack.situations.filter((scene) => scene.words)) for (const locale of LOCALES) assert.ok(s.words?.[locale]?.title.trim() && s.words[locale]?.scene?.trim(), `${s.id}: ${locale}`);
    }
    const mine = new Set(SCENES.filter((s) => !s.words).map((s) => s.id));
    const others = ALL_SITUATION_PACKS.filter((p) => p.variety !== "de-CH");
    assert.deepEqual(others.flatMap((p) => p.situations.filter((s) => !s.words).map((s) => s.id)).filter((id) => mine.has(id)), []);
    const myDomains = new Set(DE_CH_SITUATIONS.filter((p) => !p.words).map((p) => p.id));
    assert.deepEqual(others.filter((p) => !p.words).map((p) => p.id).filter((id) => myDomains.has(id)), []);
  });

  test("every scene and domain has its words in every interface language", () => {
    for (const locale of LOCALES) {
      const t = getDictionary(locale).situations;
      for (const s of SCENES) {
        const words = t.scenes[s.id as keyof typeof t.scenes];
        assert.ok(words?.title.trim() && words.scene.trim(), `${locale}: ${s.id}`);
      }
      for (const pack of DE_CH_SITUATIONS) {
        const words = t.domains[pack.id as keyof typeof t.domains];
        assert.ok(words?.title.trim() && words.lead.trim(), `${locale}: ${pack.id}`);
      }
    }
  });

  test("build into a practice bank of their own course, none of it Zurich's", () => {
    const bank = buildPracticeBank(COURSE, SWISS_STANDARD_GERMAN, ALL_SITUATION_PACKS);
    assert.ok(bank.items.length > 100, `${bank.items.length} items`);
    assert.ok(bank.items.every((item) => item.id.startsWith("de-ch/")));
  });
});

describe("its words", () => {
  const words = SWISS_STANDARD_GERMAN.vocabulary ?? [];

  test("every word passes the course's gate, and the Swiss words are the course's", () => {
    for (const w of words) assert.equal(check(w.target, SWISS_STANDARD_GERMAN, "dispreferred").findings.length, 0, w.target);
    for (const swiss of ["Velo", "Billett", "Abwart", "Pult", "Offerte", "Arztzeugnis", "Einstellhalle", "parkieren", "innert", "Ferien"])
      assert.ok(words.some((w) => w.target === swiss), swiss);
    assert.equal(words.find((w) => w.target === "E-Mail")?.article, "das", "das E-Mail, the Swiss gender");
    assert.equal(words.find((w) => w.target === "Tram")?.article, "das");
  });

  test("every word has an English meaning, and every claim names a source that exists", () => {
    for (const w of words) {
      assert.ok(w.bridge.trim(), w.target);
      if (w.article || w.forms || w.example) assert.ok(w.source && w.source in SOURCES, w.target);
    }
    for (const id of SWISS_STANDARD_GERMAN.vocabularySources ?? []) assert.ok(id in SOURCES, id);
    assert.equal(new Set(words.map((w) => w.target)).size, words.length, "a word is listed twice");
  });

  test("every noun's article is asked, since English gives no head start", () => {
    const nouns = words.filter((w) => w.article);
    assert.ok(nouns.length >= 50);
    assert.equal(articleItems(SWISS_STANDARD_GERMAN).length, nouns.length);
  });

  test("the first verbs are drilled person by person", () => {
    const items = formItems(SWISS_STANDARD_GERMAN);
    assert.ok(items.some((i) => i.word === "sein" && i.label === "du" && i.options[i.answer] === "bist"));
    assert.ok(items.some((i) => i.word === "können" && i.label === "er" && i.options[i.answer] === "kann"));
  });

  test("the nouns of the list are the nouns of the scenes", () => {
    const text = LINES.map((l) => l.target).join(" ");
    for (const w of words.filter((w) => w.article)) assert.ok(text.includes(w.target), `${w.target} is in no scene`);
  });

  test("every person label has a word in every interface language", () => {
    for (const locale of LOCALES) {
      const persons: Record<string, string> = getDictionary(locale).practice.persons;
      for (const label of SWISS_STANDARD_GERMAN.persons ?? []) assert.ok(persons[label]?.trim(), `${locale}: ${label}`);
    }
  });
});

describe("its guided paths", () => {
  const scenes = new Set(SCENES.map((s) => s.id));

  test("the paths, each of this course, each lesson a scene with a goal and a role play in both languages", () => {
    assert.deepEqual(guided.paths.map((p) => p.id), ["ankommen", "arbeit", "familie", "gesundheit", "amt-wohnen", "schreiben", "fide", "pflege", "spital"]);
    for (const path of guided.paths) {
      assert.equal(path.course, "de-ch");
      assert.ok(path.lessons.length >= 2, path.id);
      assert.ok(path.title.de.trim() && path.title.en.trim());
      for (const id of path.lessons) {
        assert.ok(scenes.has(id), `${path.id}: ${id} is no scene`);
        assert.ok(guided.lessons[id]?.de.trim() && guided.lessons[id]?.en.trim(), `${id} has no goal`);
        assert.ok(guided.rolePlays[id]?.de.trim() && guided.rolePlays[id]?.en.trim(), `${id} has no role play`);
      }
      assert.ok(guided.checkpoints[path.id]?.de.trim() && guided.checkpoints[path.id]?.en.trim(), `${path.id} has no checkpoint`);
    }
    assert.deepEqual(Object.keys(guided.rolePlays).sort(), [...scenes].sort(), "every scene can be played");
  });

  test("each path says why one of its lessons follows another, and a prerequisite is always on a path with it", () => {
    for (const path of guided.paths) {
      assert.ok(path.lessons.some((id) => guided.lessons[id]?.after && path.lessons.includes(guided.lessons[id]!.after!)), `${path.id} has no prerequisite`);
    }
    for (const [id, lesson] of Object.entries(guided.lessons)) {
      if (!lesson.after) continue;
      assert.ok(guided.paths.some((p) => p.lessons.includes(id) && p.lessons.includes(lesson.after!)), `${id} after ${lesson.after}`);
      assert.ok(lesson.why?.de.trim() && lesson.why.en.trim(), id);
    }
  });

  test("writing is its own path, and fide preparation spans every domain of daily life", () => {
    const writing = guided.paths.find((p) => p.id === "schreiben")!;
    for (const id of ["landlord-letter", "email-to-manager", "appointment-email", "insurer-letter"]) assert.ok(writing.lessons.includes(id), id);
    const fide = guided.paths.find((p) => p.id === "fide")!;
    const domainOf = new Map(SCENES.map((s) => [s.id, s.domain]));
    assert.deepEqual(new Set(fide.lessons.map((id) => domainOf.get(id))), new Set(DE_CH_SITUATIONS.map((p) => p.id).filter((id) => id !== "care" && id !== "hospitals")), "a sector's scenes are no field of the test");
  });

  test("a learner's reason chooses the path, and something coming up chooses it for now", () => {
    assert.equal(recommendPath(guided.paths, "de-ch", ["work"])?.id, "arbeit");
    assert.equal(recommendPath(guided.paths, "de-ch", ["moving"])?.id, "ankommen");
    assert.equal(recommendPath(guided.paths, "de-ch", ["family"])?.id, "familie");
    assert.equal(recommendPath(guided.paths, "de-ch", ["care"])?.id, "pflege");
    assert.equal(recommendPath(guided.paths, "de-ch", ["everyday"], [], "appointment")?.id, "gesundheit");
    assert.equal(recommendPath(guided.paths, "de-ch", ["moving"], [], "letter")?.id, "schreiben");
    assert.equal(recommendPath(guided.paths, "de-ch", ["everyday"], [], "school")?.id, "familie");
    assert.equal(recommendPath(guided.paths, "gsw-zh", ["work"]), undefined, "never another course's");
  });

  test("the chat plays the lesson in Swiss Standard German, never in dialect", () => {
    for (const language of ["de", "en"] as const) {
      const lesson = guided.conversationPrompt("doctor-by-phone", undefined, language)!;
      const checkpoint = guided.conversationPrompt(undefined, "fide", language)!;
      assert.ok(/Schweizer Hochdeutsch|Swiss Standard German/.test(lesson) && /Schweizer Hochdeutsch|Swiss Standard German/.test(checkpoint));
      assert.ok(!/Züri|Zürich German|Dialekt/.test(lesson + checkpoint));
    }
    assert.equal(guided.conversationPrompt("neighbours", undefined, "en"), undefined, "a Zurich lesson is not this course's");
  });
});

test("the scorecard says served, and counts the written lines as the course's", () => {
  const row = scorecard().find((r) => r.subject.id === "de-ch")!;
  assert.equal(row.gates.find((g) => g.id === "A-served")?.passed, true);
  assert.equal(row.gates.find((g) => g.id === "L10-path")?.passed, false, "no level bands with exit forms yet");
  // Its own scenes and the shared conversations it says.
  const said = courseData("de-ch").situations.flatMap((pack) => pack.situations);
  assert.ok(said.length > SCENES.length);
  assert.equal(row.parts.find((p) => p.id === "lines")?.have, said.flatMap((scene) => scene.phrases).length);
  assert.equal(row.parts.find((p) => p.id === "scenes")?.have, said.length);
  assert.ok(!row.groundwork.some((g) => g.includes("not offered")));
});
