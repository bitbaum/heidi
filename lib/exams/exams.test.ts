import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { COURSES, courseById } from "../course/registry.ts";
import { LOCALES } from "../i18n/locales.ts";
import { MOMENTS } from "../situations/moments/index.ts";
import { CANTON_TESTS } from "./citizenship/cantons.ts";
import { TOPICS } from "./citizenship/question.ts";
import { QUESTIONS } from "./citizenship/questions.ts";
import { decodeKnown, nextQuestions, recordAnswer, type QuizQuestion } from "./citizenship/round.ts";
import { EXAM_LEVELS, TASKS } from "./exam.ts";
import { EXAMS } from "./exams.ts";
import { EXAM_PATHS, TASK_MOMENTS } from "./moments.ts";
import { RECOGNISED, REQUIREMENTS } from "./recognition.ts";
import { countsLine, examWords, partRows, resultLines } from "./view.ts";

const WRITTEN = ["de", "en", "fr", "it", "rm", "ru"] as const;
const secure = (url: string) => assert.match(url, /^https:\/\//, url);

describe("the exams", () => {
  test("each has a source, a course that exists and parts only for levels it has", () => {
    assert.equal(new Set(EXAMS.map((exam) => exam.id)).size, EXAMS.length);
    for (const exam of EXAMS) {
      secure(exam.source.url);
      assert.ok(exam.courses.length > 0 && exam.courses.every((id) => courseById(id)), exam.id);
      for (const level of Object.keys(exam.parts ?? {})) assert.ok((exam.levels as readonly string[]).includes(level), `${exam.id} ${level}`);
    }
    for (const id of Object.keys(RECOGNISED)) assert.ok(EXAMS.some((exam) => exam.id === id), `${id} is recognised and not listed`);
    for (const need of REQUIREMENTS) secure(need.url);
  });

  test("every row a page prints is whole, in every site language", () => {
    for (const locale of LOCALES) {
      const t = examWords(locale);
      for (const exam of EXAMS) {
        const said = [countsLine(exam, t).text, ...EXAM_LEVELS.flatMap((level) => [...partRows(exam.parts?.[level] ?? [], t).flatMap((row) => [row.skills, row.minutes ?? "-", ...row.tasks]), ...resultLines(exam, level, t)])];
        for (const text of said) assert.ok(text && !/undefined|NaN|\{\w+\}/.test(text), `${exam.id} ${locale}: ${text}`);
      }
    }
  });

  test("every task of a speaking part is practised in a moment, and every path's lessons are moments", () => {
    const ids = new Set(MOMENTS.map((moment) => moment.id));
    for (const task of TASKS) assert.ok(ids.has(TASK_MOMENTS[task]), task);
    for (const path of EXAM_PATHS) for (const id of path.lessons) assert.ok(ids.has(id), `${path.id}: ${id}`);
  });

  test("every open course from zero has an exam to prepare for", () => {
    for (const course of COURSES.filter((c) => c.status !== "building" && c.entry === "zero")) assert.ok(EXAMS.some((exam) => exam.courses.includes(course.id)), course.id);
  });
});

describe("the questions about Switzerland", () => {
  test("each has four different answers in every written language and an official source", () => {
    assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, QUESTIONS.length);
    for (const q of QUESTIONS) {
      assert.ok((TOPICS as readonly string[]).includes(q.topic), q.id);
      secure(q.source.url);
      assert.match(new URL(q.source.url).hostname, /(^|\.)(ch|swiss)$|admin\.ch$/, `${q.id}: ${q.source.url} is not a Swiss page`);
      for (const locale of WRITTEN) {
        const answers = [q.right, ...q.wrong].map((a) => a[locale]);
        assert.equal(answers.length, 4, q.id);
        assert.equal(new Set(answers.map((a) => a.trim().toLowerCase())).size, 4, `${q.id} ${locale}`);
        for (const text of [q.ask[locale], q.why[locale], ...answers]) assert.ok(text?.trim() && !text.includes("ß"), `${q.id} ${locale}`);
      }
    }
  });

  test("the right answer does not give itself away by being the longest", () => {
    for (const locale of WRITTEN) {
      const longest = QUESTIONS.filter((q) => q.wrong.every((w) => w[locale].length < q.right[locale].length)).length;
      assert.ok(longest <= QUESTIONS.length * 0.45, `${locale}: the right answer is the longest in ${longest} of ${QUESTIONS.length}`);
    }
  });

  test("a round begins with what was missed, then what is new, then what was right the fewest times", () => {
    const q = (id: string): QuizQuestion => ({ id, topic: "state", source: { name: "", url: "" }, ask: id, right: "", wrong: [], why: "" }) as QuizQuestion;
    const round = nextQuestions([q("often"), q("new"), q("missed"), q("once")], { often: 5, missed: 0, once: 1 }, 3, () => 0.5);
    assert.deepEqual(round.map((x) => x.id), ["missed", "new", "once"]);
    const kept = new Map<string, string>();
    const store = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) };
    recordAnswer(store, "a", true);
    recordAnswer(store, "a", true);
    recordAnswer(store, "b", false);
    assert.deepEqual(decodeKnown([...kept.values()][0]!), { a: 2, b: 0 });
    assert.deepEqual(decodeKnown("nonsense"), {});
  });

  test("a canton's row has its rules' page", () => {
    for (const canton of CANTON_TESTS) {
      secure(canton.source);
      for (const locale of WRITTEN) assert.ok(canton.name[locale], canton.id);
    }
  });
});
