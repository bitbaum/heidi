import { courseData } from "../course/data.ts";
import { COURSES, courseById, offered, type CourseId } from "../course/registry.ts";
import { fill } from "../i18n/fill.ts";
import type { Locale } from "../i18n/locales.ts";
import { EXAM_PATHS, TASK_MOMENTS } from "./moments.ts";
import { TASKS, type Exam, type ExamLevel, type Part, type Result, type Task } from "./exam.ts";
import { EXAMS } from "./exams.ts";
import { RECOGNISED } from "./recognition.ts";
import { EXAM_WORDS, type ExamWords } from "./words.ts";

/** What the exam pages say, worked out once from the records (`exams.ts`) in the reader's words (`words.ts`). */

export const isExamPath = (id: string): boolean => EXAM_PATHS.some((path) => path.id === id);

/** Which exams a reader is offered: those with an open course to prepare for them. */
export const offeredExams = (): Exam[] => EXAMS.filter((exam) => exam.courses.some((id) => { const c = courseById(id); return c && offered(c); }));

/** An exam's levels as one reads them: «A1 – B1», or the ones there are. */
export function levelRange(levels: readonly ExamLevel[]): string {
  return levels.length > 1 ? `${levels[0]} – ${levels.at(-1)}` : (levels[0] ?? "");
}

/** Whether it counts for a permit and the passport, in one line; `ok` draws the mark. */
export function countsLine(exam: Exam, t: ExamWords): { ok: boolean; text: string } {
  const levels = RECOGNISED[exam.id] ?? [];
  if (levels.length === 0) return { ok: false, text: t.countsNot };
  const all = exam.levels.every((level) => levels.includes(level));
  return { ok: true, text: all ? t.counts : fill(t.countsSome, { levels: levels.join(", ") }) };
}

const minutesOf = (n: Part["minutes"]): string => (typeof n === "number" ? String(n) : n ? `${n[0]}–${n[1]}` : "");

export type PartRow = { skills: string; minutes?: string; tasks: string[]; partner: boolean };

export function partRows(parts: readonly Part[], t: ExamWords): PartRow[] {
  return parts.map((part) => ({
    skills: part.skills.map((skill) => t.skills[skill]).join(" + "),
    ...(part.minutes ? { minutes: fill(t.minutes, { n: minutesOf(part.minutes) }) } : {}),
    tasks: (part.tasks ?? []).map((task) => t.tasks[task]),
    partner: part.partner === true,
  }));
}

const isResult = (value: Exam["result"]): value is Result => Boolean(value && "kind" in value);

export function resultLines(exam: Exam, level: ExamLevel | undefined, t: ExamWords): string[] {
  const result = isResult(exam.result) ? exam.result : level ? exam.result?.[level] : undefined;
  if (!result) return [];
  if (result.kind === "level") return [t.level];
  if (result.kind === "percent") return [fill(t.percent, { need: String(result.need) })];
  const n = { need: String(result.need), of: String(result.of) };
  const each = result.each && { need: String(result.each.need), of: String(result.each.of) };
  // Where every part is marked on its own, «18 of 30» once says it all.
  if (each && each.need === n.need && each.of === n.of) return [fill(t.pointsEach, each)];
  return [fill(t.points, n), ...(each ? [fill(t.pointsEach, each)] : [])];
}

/** The conversations of a course that do what this exam's speaking part asks for, in the order of the tasks; every exam conversation where the tasks are not known. */
export function examScenes(exam: Exam, course: CourseId): string[] {
  const asked = Object.values(exam.parts ?? {}).flatMap((parts) => (parts ?? []).flatMap((part) => part.tasks ?? []));
  const tasks: readonly Task[] = asked.length > 0 ? TASKS.filter((task) => asked.includes(task)) : TASKS;
  const has = new Set(courseData(course).situations.flatMap((pack) => pack.situations).map((scene) => scene.id));
  return [...new Set(tasks.map((task) => TASK_MOMENTS[task]))].filter((id) => has.has(id));
}

/** The exam paths a course has, for the levels this exam has. */
export function examPaths(exam: Exam, course: CourseId) {
  const levels = new Set<string>(exam.levels);
  const has = new Set(courseData(course).guided.paths.map((path) => path.id));
  return EXAM_PATHS.filter((path) => has.has(path.id) && path.id !== "citizenship" && (levels.has(path.id.replace("exam-", "").toUpperCase()) || (path.id === "exam-b2" && levels.has("C1"))));
}

/** The open courses with exams, the reader's own first. */
export function examCourses(own: CourseId): CourseId[] {
  const ids = COURSES.filter((course) => offered(course) && EXAMS.some((exam) => exam.courses.includes(course.id))).map((course) => course.id);
  return ids.includes(own) ? [own, ...ids.filter((id) => id !== own)] : ids;
}

export const examWords = (locale: Locale): ExamWords => EXAM_WORDS[locale];
