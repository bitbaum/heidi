import { pressure, weakest, type LearnerModel, type Trace } from "../practice/model.ts";
import type { Difficulty } from "../practice/difficulty.ts";
import { isDrillSkill } from "../practice/scope.ts";

/**
 * «Heidis Rückblick» — a look at what a learner has been doing, with a few
 * things to do about it. ASKED FOR, never run by itself.
 *
 * WHO STARTS IT. The learner: by answering the offer on their own page, or by
 * pressing the button there. Nothing on a timer, nothing on a page load,
 * nothing after a sitting. A model call costs money somebody has to find, and
 * a product that reads its learners' records unasked five times an hour is
 * one nobody can afford to run (George, 2026-12-03).
 *
 * HOW OFTEN. Once a week at most with Heidi Max, once in 30 days otherwise
 * (`REVIEW_EVERY_DAYS_BY_TIER`), counted where
 * the answer is kept: in the learner's own record, and for an account on the
 * server too (`app/api/coach/route.ts`).
 *
 * WHAT THE MODEL IS FOR, and it is little. The facts are counted here, by
 * plain code, from the learner model: which grammar topics and situations
 * are missed most, what is due, how hard the questions have been. The things
 * that can be proposed are a CLOSED LIST built from those facts
 * (`proposalsFor`). The model is handed the facts and that list and returns
 * two or three sentences and an order. It cannot propose anything that is
 * not on the list, and it never sees a sentence the learner wrote or was
 * asked: only counts and the names of topics and situations.
 *
 * IT WORKS WITHOUT A MODEL. When none answers, the allowance is spent or the
 * sentences fail the check, the review is the same proposals in the order
 * the rules put them, with a sentence the dictionaries hold. The learner is
 * never told a review is unavailable.
 *
 * ABOUT THE MATERIAL, NEVER THE PERSON (HEIDI.md §8). A topic is missed four
 * times out of six; nobody is a level, and nothing here is a score.
 *
 * Pure. The page gathers the facts on the device; the route calls the model.
 */

/**
 * Days between two reviews, BY TIER: the one table (`lib/pay/tier.ts` says
 * who is which). George's number was once a week for everybody; on
 * 2026-12-03 the owner made the weekly Rückblick part of Heidi Max, and
 * every 30 days the rhythm for Plus and free.
 */
export const REVIEW_EVERY_DAYS_BY_TIER = { free: 30, plus: 30, max: 7 } as const satisfies Record<"free" | "plus" | "max", number>;
/** The shortest rhythm any tier has: the bound for a caller nobody knows. */
export const REVIEW_EVERY_DAYS = Math.min(...Object.values(REVIEW_EVERY_DAYS_BY_TIER));

export function reviewEveryDays(tier: keyof typeof REVIEW_EVERY_DAYS_BY_TIER): number {
  return REVIEW_EVERY_DAYS_BY_TIER[tier];
}
/** Answers before there is anything to review. Ours: under this the rates are about an afternoon, not the material. */
export const REVIEW_MIN_ANSWERS = 30;
/** Answers a topic or a situation needs before it may be named. */
export const NAMED_MIN_ASKED = 4;
/** Reviews waiting that are worth saying first. */
export const REVIEW_PILE = 10;
/** Share of answers missed above which the questions are called too hard, and below which too easy. */
export const TOO_HARD = 0.4;
export const TOO_EASY = 0.08;
/** Share of a drillable skill's answers missed above which a drill on it is proposed. Ours. */
export const DRILL_FROM = 0.3;
/** Answers a skill needs before a drill on it may be proposed. */
export const DRILL_MIN_ASKED = 8;
/** Proposals a review shows. More than three is a list to feel behind on. */
export const SHOWN = 3;
/** The longest reading a model may return, in characters. */
export const SAY_MAX = 420;

type Counted = { id: string; asked: number; missed: number };

/** What is counted about a learner's practice. Numbers and ids only: no sentence, no word they typed. */
export type ReviewFacts = {
  answers: number;
  missed: number;
  /** By what a question tests (verb forms, articles, understanding …). */
  skills: Counted[];
  /** The grammar topics missed most, worst first. */
  topics: Counted[];
  /** The situations missed most, worst first. */
  scenes: Counted[];
  /** Questions due again now. */
  due: number;
  difficulty: Difficulty;
};

export type Proposal =
  /** A drill: every question that tests one thing (`Scope` kind `skill`). */
  | { id: string; kind: "skill"; skill: string; asked: number; missed: number }
  | { id: string; kind: "topic"; topic: string; asked: number; missed: number }
  | { id: string; kind: "scene"; scene: string; asked: number; missed: number }
  | { id: "review"; kind: "review"; due: number }
  | { id: "easier"; kind: "easier" }
  | { id: "harder"; kind: "harder" };

const counted = (rows: { id: string; trace: Trace }[]): Counted[] => rows.map(({ id, trace }) => ({ id, asked: trace.asked, missed: trace.missed }));

/** The facts of a review, from the learner's own record. */
export function factsOf(model: LearnerModel, due: number, difficulty: Difficulty): ReviewFacts {
  const skills = Object.entries(model.skills)
    .filter(([, trace]) => trace.asked > 0)
    .sort((a, b) => pressure(b[1]) - pressure(a[1]) || a[0].localeCompare(b[0]))
    .map(([id, trace]) => ({ id, asked: trace.asked, missed: trace.missed }));
  return {
    answers: skills.reduce((n, s) => n + s.asked, 0),
    missed: skills.reduce((n, s) => n + s.missed, 0),
    skills,
    topics: counted(weakest(model, "topics", { limit: 3, minimum: NAMED_MIN_ASKED })),
    scenes: counted(weakest(model, "scenes", { limit: 2, minimum: NAMED_MIN_ASKED })),
    due,
    difficulty,
  };
}

/** Whether there is enough practice to say anything about. */
export function reviewable(facts: Pick<ReviewFacts, "answers">): boolean {
  return facts.answers >= REVIEW_MIN_ANSWERS;
}

/**
 * Everything this learner could be proposed, in the order the rules put it:
 * what is slipping away first (reviews waiting), then a drill where one kind
 * of knowing is missed across the board (verb forms, articles, the sound
 * rules: it sits under every topic and situation, so it comes before them),
 * then what is missed most (topics before situations: a topic recurs in
 * every situation), then how hard the questions are.
 */
export function proposalsFor(facts: ReviewFacts): Proposal[] {
  const out: Proposal[] = [];
  if (facts.due >= REVIEW_PILE) out.push({ id: "review", kind: "review", due: facts.due });
  const drill = facts.skills.find((s) => isDrillSkill(s.id) && s.asked >= DRILL_MIN_ASKED && s.missed / s.asked >= DRILL_FROM);
  if (drill) out.push({ id: `skill:${drill.id}`, kind: "skill", skill: drill.id, asked: drill.asked, missed: drill.missed });
  for (const t of facts.topics) out.push({ id: `topic:${t.id}`, kind: "topic", topic: t.id, asked: t.asked, missed: t.missed });
  for (const s of facts.scenes) out.push({ id: `scene:${s.id}`, kind: "scene", scene: s.id, asked: s.asked, missed: s.missed });
  const rate = facts.answers > 0 ? facts.missed / facts.answers : 0;
  if (rate >= TOO_HARD && facts.difficulty !== "easier") out.push({ id: "easier", kind: "easier" });
  if (rate <= TOO_EASY && facts.difficulty !== "harder") out.push({ id: "harder", kind: "harder" });
  return out;
}

/**
 * The proposals a review shows: the model's order where it gave one, the
 * rules' order behind it. An id the model made up is dropped, so nothing
 * reaches the learner that was not on the list.
 */
export function ordered(proposals: readonly Proposal[], picks: readonly unknown[] = []): Proposal[] {
  const byId = new Map(proposals.map((p) => [p.id, p]));
  const first = [...new Set(picks.filter((id): id is string => typeof id === "string" && byId.has(id)))].map((id) => byId.get(id)!);
  return [...first, ...proposals.filter((p) => !first.includes(p))].slice(0, SHOWN);
}

/** What a learner's record keeps of their last review. */
export type ReviewRecord = {
  /** When it was made, ISO 8601: the next one is the tier's rhythm later. */
  at: string;
  /** The proposals it showed, by id, in order. */
  picks: string[];
  /** The model's reading; absent when the dictionaries' sentence was shown. */
  say?: string;
};

export function decodeReview(value: unknown): ReviewRecord | undefined {
  if (!value || typeof value !== "object") return undefined;
  const { at, picks, say } = value as Record<string, unknown>;
  if (typeof at !== "string" || Number.isNaN(Date.parse(at)) || !Array.isArray(picks)) return undefined;
  const clean = cleanSay(say);
  return { at, picks: picks.filter((p): p is string => typeof p === "string").slice(0, SHOWN), ...(clean ? { say: clean } : {}) };
}

/**
 * A reading fit to show: one paragraph, bounded. Anything else is no reading.
 *
 * WRITTEN THE SWISS WAY. The first live reading said «größte»: a model asked
 * for German writes Germany's spelling, and nothing on this site has an ß.
 * The letter is replaced, which is the whole of the Swiss rule for it.
 */
export function cleanSay(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.replace(/\s+/g, " ").replace(/ß/g, "ss").trim();
  return text.length > 0 && text.length <= SAY_MAX ? text : null;
}

/** When the next review may be made, `days` after the last (the tier's rhythm); null when one may be made now. */
export function nextReviewAt(last: Pick<ReviewRecord, "at"> | null | undefined, now: Date = new Date(), days: number = REVIEW_EVERY_DAYS): Date | null {
  if (!last) return null;
  const next = new Date(Date.parse(last.at) + days * 24 * 60 * 60_000);
  return next.getTime() > now.getTime() ? next : null;
}

/** A Monday, from which the server's periods are counted: so a 7-day period is a calendar week. */
const PERIOD_EPOCH = Date.UTC(1970, 0, 5);
const DAY = 24 * 60 * 60_000;

/**
 * The period a review is counted in on the server, as the `YYYY-MM-DD` it
 * began (UTC): `days` long, counted from a Monday, so with 7 it is the
 * Monday of the week, as it always was.
 */
export function reviewPeriod(now: Date = new Date(), days: number = REVIEW_EVERY_DAYS): string {
  const today = Math.floor((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - PERIOD_EPOCH) / DAY);
  const start = today - (((today % days) + days) % days);
  return new Date(PERIOD_EPOCH + start * DAY).toISOString().slice(0, 10);
}

const MAX_COUNT = 1_000_000;
const count = (value: unknown): number | null => (typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= MAX_COUNT ? value : null);

function readCounted(value: unknown, known: (id: string) => boolean, max: number): Counted[] | null {
  if (!Array.isArray(value) || value.length > max) return null;
  const out: Counted[] = [];
  for (const row of value) {
    const { id, asked, missed } = (row ?? {}) as Record<string, unknown>;
    const a = count(asked);
    const m = count(missed);
    if (typeof id !== "string" || !known(id) || a === null || m === null || m > a) return null;
    out.push({ id, asked: a, missed: m });
  }
  return out;
}

/**
 * The facts as a request carries them, or null when they are not facts.
 *
 * Read strictly, because this is what a model is handed: an id that names no
 * topic, situation or skill of the course refuses the whole request, so no
 * text a caller wrote can travel to a model inside an "id".
 */
export function readFacts(body: unknown, known: { topic: (id: string) => boolean; scene: (id: string) => boolean; skill: (id: string) => boolean }): ReviewFacts | null {
  const b = (body ?? {}) as Record<string, unknown>;
  const answers = count(b.answers);
  const missed = count(b.missed);
  const due = count(b.due);
  const skills = readCounted(b.skills, known.skill, 12);
  const topics = readCounted(b.topics, known.topic, 3);
  const scenes = readCounted(b.scenes, known.scene, 2);
  const difficulty = b.difficulty;
  if (answers === null || missed === null || due === null || !skills || !topics || !scenes || missed > answers) return null;
  if (difficulty !== "easier" && difficulty !== "fit" && difficulty !== "harder") return null;
  return { answers, missed, skills, topics, scenes, due, difficulty };
}

/**
 * What the model is asked. Counts, the names of topics and situations, and
 * the closed list. `language` is the name of the language the reading is
 * written in, `course` the name of the variety the course teaches: the
 * pack's, never written here (`lib/variety/leak.test.ts`).
 */
export function reviewPrompt(
  facts: ReviewFacts,
  proposals: readonly Proposal[],
  names: { topic: (id: string) => string; scene: (id: string) => string; skill: (id: string) => string },
  language: string,
  course: string,
): string {
  const line = (label: string, c: { asked: number; missed: number }) => `${label}: missed ${c.missed} of ${c.asked}`;
  const describe = (p: Proposal): string => {
    switch (p.kind) {
      case "skill":
        return `${p.id} = a drill on "${names.skill(p.skill)}" alone: every question of that kind, one after another (${line("so far", p)})`;
      case "topic":
        return `${p.id} = practise the grammar topic "${names.topic(p.topic)}" by itself (${line("so far", p)})`;
      case "scene":
        return `${p.id} = practise the situation "${names.scene(p.scene)}" again (${line("so far", p)})`;
      case "review":
        return `${p.id} = answer the ${p.due} questions that are due again before anything new`;
      case "easier":
        return `${p.id} = make the questions one step easier`;
      case "harder":
        return `${p.id} = make the questions one step harder`;
    }
  };
  return [
    `You are looking at one learner's practice record in a course for understanding ${course}. The learner asked for this review.`,
    "",
    `Answers so far: ${facts.answers}, of which missed: ${facts.missed}. Questions due again now: ${facts.due}.`,
    "By what the questions test:",
    ...facts.skills.map((s) => `- ${line(names.skill(s.id), s)}`),
    "",
    "The only things that can be proposed, each with its id:",
    ...proposals.map((p) => `- ${describe(p)}`),
    "",
    `Write in ${language}, addressing the learner informally and directly. Two or three short sentences, at most 60 words: what the record shows and what to do first, and why that first.`,
    "Say only what the numbers above show. No level, no grade, no percentage, no praise, no greeting. Do not quote or invent any word or sentence of the language being learned. Name a topic or situation exactly as it is written above.",
    'Answer with JSON only: {"say": "<the sentences>", "order": ["<id>", …]} with the ids above in the order to do them, the most useful first.',
  ].join("\n");
}
