import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { answersIn, courseMap } from "./course-map.ts";
import { EMPTY_MODEL, type LearnerModel } from "../practice/model.ts";
import type { SituationStrength } from "../practice/situation-strength.ts";

const scene = (id: string, standing: SituationStrength["standing"]): SituationStrength => ({ scene: id, standing, askable: 10, held: 0, stuck: 0, remaining: [] });

describe("«Wo stehe ich?»: the course as a map", () => {
  test("a learner who has not started gets no rows: nothing is listed as not started", () => {
    assert.deepEqual(courseMap({ strengths: [scene("tram", "new"), scene("doctor", "new")], model: EMPTY_MODEL, lessons: [], takes: 0 }), []);
  });

  test("situations count started and holding out of all there are", () => {
    const strengths = [scene("tram", "sure"), scene("doctor", "steady"), scene("shop", "met"), scene("work", "new"), scene("apero", "new")];
    assert.deepEqual(courseMap({ strengths, model: EMPTY_MODEL, lessons: [], takes: 0 }), [{ id: "situations", started: 3, holding: 2, total: 5 }]);
  });

  test("words and grammar are counts of things met and of things that hold", () => {
    const model: LearnerModel = {
      ...EMPTY_MODEL,
      words: { nöd: { asked: 6, missed: 0 }, grad: { asked: 2, missed: 1 }, gsi: { asked: 0, missed: 0 } },
      topics: { "no-preterite": { asked: 5, missed: 1 }, articles: { asked: 4, missed: 3 } },
    };
    assert.deepEqual(courseMap({ strengths: [], model, lessons: [], takes: 0 }), [
      { id: "words", met: 2, holding: 1 },
      { id: "grammar", met: 2, holding: 1 },
    ]);
  });

  test("listening and speaking appear once there is one, from what the device holds", () => {
    const rows = courseMap({ strengths: [], model: EMPTY_MODEL, lessons: [{ done: true }, { done: false }, { done: true }], takes: 4 });
    assert.deepEqual(rows, [
      { id: "listening", done: 2, begun: 1 },
      { id: "speaking", takes: 4 },
    ]);
  });

  test("no row carries a percentage, a level or a score about the person", () => {
    const strengths = [scene("tram", "sure")];
    const model: LearnerModel = { ...EMPTY_MODEL, words: { nöd: { asked: 6, missed: 0 } }, topics: { t: { asked: 5, missed: 0 } } };
    for (const row of courseMap({ strengths, model, lessons: [{ done: true }], takes: 1 })) {
      assert.doesNotMatch(Object.keys(row).join(" "), /percent|level|score|grade/i);
      for (const value of Object.values(row)) if (typeof value === "number") assert.ok(Number.isInteger(value), "a count, never a ratio");
    }
  });

  test("answers are read by what they were about", () => {
    const model: LearnerModel = {
      ...EMPTY_MODEL,
      scenes: { tram: { asked: 7, missed: 2 }, doctor: { asked: 3, missed: 0 } },
      groups: { function: { asked: 12, missed: 4 } },
      topics: { "no-preterite": { asked: 5, missed: 1 } },
    };
    assert.deepEqual(answersIn(model), { situations: 10, words: 12, grammar: 5 });
    assert.deepEqual(answersIn(EMPTY_MODEL), { situations: 0, words: 0, grammar: 0 });
  });

  test("reading is offered from the start, as a way in", () => {
    assert.deepEqual(courseMap({ strengths: [], model: EMPTY_MODEL, lessons: [], takes: 0, reading: { read: 0, total: 44 } }), [{ id: "reading", read: 0, total: 44 }]);
    assert.deepEqual(courseMap({ strengths: [], model: EMPTY_MODEL, lessons: [], takes: 0, reading: { read: 0, total: 0 } }), []);
  });
});
