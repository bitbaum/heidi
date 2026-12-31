import { test } from "node:test";
import assert from "node:assert/strict";
import { COURSES, DEFAULT_COURSE, offered } from "./registry.ts";
import { packOf } from "../variety/active.ts";
import { COURSE_TOPICS } from "../i18n/dictionaries/course-topics.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
import { askable } from "../domain/practice/kinds/drill.ts";
import { authoredFor } from "../variety/authored.ts";
import { templateProblems } from "../domain/practice/templates/validate.ts";
import { courseData } from "./data.ts";

/**
 * EVERY COURSE'S GRAMMAR, HELD TO ONE SHAPE.
 *
 * A course's grammar is content in three places that must agree: the pack's
 * topics, each topic's drill set, and the topics' words. The Zurich course
 * keeps its words in the seven dictionaries and has its own test
 * (`variety/grammar.test.ts`); every other course is held here, so the next
 * language is checked the day its files are added, with no line of this test
 * naming it.
 */
const others = COURSES.filter((course) => course.id !== DEFAULT_COURSE.id);
const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const wordsOf = (sentence: string) => sentence.split(/[^\p{L}\p{M}\p{N}'’-]+/u).filter(Boolean);

test("an offered course teaches grammar: at least eight topics", () => {
  for (const course of others.filter(offered)) {
    assert.ok((packOf(course).grammar ?? []).length >= 8, `${course.id} is offered with ${(packOf(course).grammar ?? []).length} grammar topics`);
  }
});

test("a course's topics and its topics' words are the same list, and English says all of it", () => {
  for (const course of others) {
    const ids = (packOf(course).grammar ?? []).map((topic) => topic.id);
    const words = COURSE_TOPICS[course.id];
    if (ids.length === 0) {
      assert.equal(words, undefined, `${course.id} has words for topics its pack does not have`);
      continue;
    }
    assert.ok(words, `${course.id} has grammar topics and no words for them (i18n/dictionaries/topics/)`);
    assert.equal(new Set(ids).size, ids.length, `${course.id} repeats a topic id`);
    assert.deepEqual(Object.keys(words.en).sort(), [...ids].sort(), `${course.id}: English words and pack topics differ`);
    for (const [locale, own] of Object.entries(words)) {
      for (const [id, topic] of Object.entries(own ?? {})) {
        assert.ok(ids.includes(id), `${course.id}.${locale} describes "${id}", which is not a topic`);
        for (const part of ["title", "rule", "watch"] as const) assert.ok(topic[part]?.trim(), `${course.id}.${locale}.${id} has no ${part}`);
      }
    }
    // And a page reads them where it reads Zurich's.
    for (const locale of LOCALES) {
      const read = getDictionary(locale, course).grammar.topics as unknown as Record<string, { title: string }>;
      for (const id of ids) assert.ok(read[id]?.title.trim(), `${locale} reads no title for ${course.id}'s "${id}"`);
    }
  }
});

test("every topic shows two or three examples, says which band it is in, and has a drill set worth a sitting", () => {
  for (const course of others) {
    for (const topic of packOf(course).grammar ?? []) {
      const at = `${course.id}.${topic.id}`;
      assert.match(topic.id, KEBAB, at);
      assert.ok(topic.examples.length >= 2 && topic.examples.length <= 3, `${at}: ${topic.examples.length} examples`);
      assert.ok(topic.band === "blocks" || topic.band === "marks", at);
      assert.ok(topic.level, `${at} declares no level: a course from zero orders its topics by level`);
      const drills = topic.drills ?? [];
      assert.ok(drills.length >= 10, `${at}: ${drills.length} drills; three examples make the same six questions every time`);
      assert.equal(new Set(drills.map((d) => d.id)).size, drills.length, `${at} repeats a drill id`);
      assert.equal(new Set(drills.map((d) => d.target)).size, drills.length, `${at} repeats a sentence`);
      assert.ok(new Set(drills.map((d) => d.ask)).size >= 2, `${at} asks every drill the same way`);
      for (const drill of drills) {
        const where = `${at}/${drill.id}`;
        assert.match(drill.id, KEBAB, where);
        assert.ok(drill.target.trim() && drill.bridge.trim(), where);
        assert.ok(askable(drill), `${where}: the practice engine cannot ask it as written`);
        if (drill.ask === "choose") {
          assert.ok(drill.gap, `${where}: nothing is cut out`);
          assert.equal(wordsOf(drill.target).filter((word) => word === drill.gap).length, 1, `${where}: «${drill.gap}» must stand in the sentence exactly once, as a word`);
          assert.equal(drill.decoys?.length, 3, where);
          assert.equal(new Set([drill.gap, ...(drill.decoys ?? [])]).size, 4, `${where}: an option is repeated`);
        }
        if (drill.ask === "build") {
          assert.ok(wordsOf(drill.target).length >= 4, `${where}: too short to be about word order`);
          for (const decoy of drill.decoys ?? []) assert.ok(!wordsOf(drill.target).includes(decoy), `${where}: the extra tile «${decoy}» is in the sentence`);
        }
      }
    }
  }
});

test("a course's hand-written questions point at lines that exist and offer four different replies", () => {
  // Zurich's are held by `templates.test.ts`; every other course's by the same validator, here.
  for (const course of others) {
    const pack = packOf(course);
    const authored = authoredFor(pack);
    const total = authored.reply.length + authored.gist.length + authored.transform.length + authored.clock.length;
    if (offered(course)) assert.ok(authored.reply.length >= 12, `${course.id} is offered with ${authored.reply.length} «which reply fits» questions`);
    if (total === 0) continue;
    const data = courseData(course.id);
    assert.deepEqual(templateProblems({ pack, situations: data.situations }, authored), [], course.id);
    // Asked in practice, or held for a sector's check: either way somebody is asked it.
    const checked = [...data.bank.checks.values()].flatMap((forms) => [...forms.before, ...forms.after]);
    const asked = [...data.bank.asked, ...checked].filter((item) => item.kind === "reply");
    // A few may go so that no way of guessing beats chance over all of them (`balance`).
    assert.ok(asked.length >= authored.reply.length * 0.9, `${course.id}: ${asked.length} of ${authored.reply.length} reply questions are asked`);
  }
});
