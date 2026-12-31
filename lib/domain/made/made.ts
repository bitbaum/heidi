import type { DeclaredLevel } from "../../variety/pack.ts";

/**
 * A CONVERSATION WRITTEN FOR ONE LEARNER, out of what they said about their
 * own work: a job advertisement, a laboratory's web page, a few sentences.
 *
 * THE SAME SHAPE AS A WRITTEN ONE. A course's own conversation is a script
 * (`lib/situations/scripts/script.ts`): who speaks, at which level, the line,
 * its meaning, and which answer fits which line. This is that, and nothing
 * else, so the guided run, the questions, the voices, the review and the
 * progress work on it without knowing that a model wrote it (`run.ts`).
 *
 * PLANNED FIRST, WRITTEN WHEN WANTED. A path names all its conversations at
 * once; the lines of each are written when the learner opens it. So the plan
 * is one short request, nobody waits for eight conversations, and what a free
 * account sees of the idea is the whole path.
 *
 * WHAT IS KEPT is the learner's: in their own profile record, which travels
 * with their account, is in their export and goes with their deletion. The
 * text they pasted is NOT kept, only the short brief the plan was made from.
 *
 * Pure.
 */
export type MadeLine = {
  by: "hear" | "say";
  level: DeclaredLevel;
  /** What is said, in the language learned. */
  target: string;
  /** Its meaning in the course's bridge language. */
  bridge: string;
  /** Its meaning in the reader's language, where that is another one. */
  meaning?: string;
};

/** «Which reply fits?»: the heard line, the reply, and three the learner says elsewhere. */
export type MadeReply = { heard: number; right: number; wrong: readonly [number, number, number] };

export type MadeWord = { word: string; means: string };

export type MadeScene = {
  /** `made-` and a stamp: never the id of a conversation a course has. */
  id: string;
  title: string;
  /** What happens in it, one sentence, in the reader's language. */
  about: string;
  /** What the workplace is and does: what the lines are written from. */
  brief: string;
  /** The interface language its title and meanings are in. */
  locale: string;
  at: string;
  /** Absent while it is only planned. */
  written?: {
    lines: readonly MadeLine[];
    replies: readonly MadeReply[];
    words: readonly MadeWord[];
    /** The model that wrote it, as it names itself. Always shown with the conversation. */
    model: string;
  };
};

/** Switzerland writes no ß, and no language a line is explained in has another use for it. A model writes it anyway («Größe», seen live). */
export const swissSpelled = (text: string): string => text.replace(/ß/g, "ss");

export const MADE_MAX = 24;
export const MADE_LINES = { min: 8, max: 16 } as const;
export const MADE_REPLIES_MAX = 4;
export const MADE_WORDS_MAX = 12;
const TITLE_MAX = 80;
const ABOUT_MAX = 240;
export const BRIEF_MAX = 700;
const LINE_MAX = 220;

const ID = /^made-[a-z0-9]{1,24}$/;
const LEVELS: readonly DeclaredLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export const isMadeId = (id: string | undefined | null): boolean => typeof id === "string" && ID.test(id);

export function newMadeId(n: number, now: Date = new Date()): string {
  return `made-${now.getTime().toString(36)}${n.toString(36)}`;
}

const one = (value: unknown, max: number): string => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max).trim() : "");

function linesOf(value: unknown): MadeLine[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, MADE_LINES.max).flatMap((row): MadeLine[] => {
    const v = (row ?? {}) as Record<string, unknown>;
    const target = one(v.target, LINE_MAX);
    const bridge = one(v.bridge, LINE_MAX);
    const meaning = one(v.meaning, LINE_MAX);
    if (!target || !bridge || (v.by !== "hear" && v.by !== "say")) return [];
    const level = LEVELS.includes(v.level as DeclaredLevel) ? (v.level as DeclaredLevel) : "A2";
    return [{ by: v.by, level, target, bridge, ...(meaning ? { meaning } : {}) }];
  });
}

/** The replies that point at lines that exist: a heard one, and four different ones the learner says. */
function repliesOf(value: unknown, lines: readonly MadeLine[]): MadeReply[] {
  if (!Array.isArray(value)) return [];
  const say = (n: unknown): n is number => typeof n === "number" && lines[n]?.by === "say";
  const heardBefore = new Set<number>();
  return value.flatMap((row): MadeReply[] => {
    const v = (row ?? {}) as Record<string, unknown>;
    const wrong = Array.isArray(v.wrong) ? v.wrong : [];
    if (typeof v.heard !== "number" || lines[v.heard]?.by !== "hear" || heardBefore.has(v.heard)) return [];
    if (!say(v.right) || v.right < v.heard || wrong.length !== 3 || !wrong.every(say)) return [];
    const options = [v.right, ...wrong];
    if (new Set(options.map((n) => lines[n]!.target)).size !== 4) return [];
    heardBefore.add(v.heard);
    return [{ heard: v.heard, right: v.right, wrong: wrong as unknown as MadeReply["wrong"] }];
  }).slice(0, MADE_REPLIES_MAX);
}

function wordsOf(value: unknown): MadeWord[] {
  if (!Array.isArray(value)) return [];
  const out: MadeWord[] = [];
  for (const row of value) {
    const v = (row ?? {}) as Record<string, unknown>;
    const word = one(v.word, 60);
    const means = one(v.means, 80);
    if (word && means && !out.some((w) => w.word.toLocaleLowerCase() === word.toLocaleLowerCase())) out.push({ word, means });
  }
  return out.slice(0, MADE_WORDS_MAX);
}

/** What makes a conversation: enough lines, both people speaking. Null for anything else. */
export function decodeWritten(value: unknown): NonNullable<MadeScene["written"]> | null {
  const v = (value ?? {}) as Record<string, unknown>;
  const lines = linesOf(v.lines);
  const model = one(v.model, 120);
  if (!model || lines.length < MADE_LINES.min) return null;
  if (lines.filter((l) => l.by === "hear").length < 3 || lines.filter((l) => l.by === "say").length < 3) return null;
  return { lines, replies: repliesOf(v.replies, lines), words: wordsOf(v.words), model };
}

export function decodeMadeScene(value: unknown): MadeScene | null {
  const v = (value ?? {}) as Record<string, unknown>;
  const title = one(v.title, TITLE_MAX);
  const locale = one(v.locale, 8);
  if (typeof v.id !== "string" || !ID.test(v.id) || !title || !/^[a-z]{2,3}$/.test(locale)) return null;
  if (typeof v.at !== "string" || Number.isNaN(Date.parse(v.at))) return null;
  const written = v.written ? decodeWritten(v.written) : null;
  return { id: v.id, title, about: one(v.about, ABOUT_MAX), brief: one(v.brief, BRIEF_MAX), locale, at: v.at, ...(written ? { written } : {}) };
}

/** The learner's made conversations, newest kept past the limit; undefined when there are none. */
export function decodeMade(value: unknown): MadeScene[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const out: MadeScene[] = [];
  for (const row of value) {
    const scene = decodeMadeScene(row);
    if (scene && !out.some((s) => s.id === scene.id)) out.push(scene);
  }
  return out.length > 0 ? out.slice(0, MADE_MAX) : undefined;
}

type WithMade = { made?: MadeScene[] | undefined; ownPaths?: readonly { lessons: readonly string[] }[] | undefined; at: string };

/** The record with these conversations in it, each replacing the one of its id; those on no path go first when there is no room. */
export function withMade<R extends WithMade>(record: R, scenes: readonly MadeScene[], now: Date = new Date()): R {
  const fresh = new Set(scenes.map((s) => s.id));
  const used = new Set((record.ownPaths ?? []).flatMap((p) => p.lessons));
  const rest = (record.made ?? []).filter((s) => !fresh.has(s.id));
  const kept = [...scenes, ...rest.filter((s) => used.has(s.id)), ...rest.filter((s) => !used.has(s.id))].slice(0, MADE_MAX);
  return { ...record, made: kept, at: now.toISOString() };
}

/** The record without the conversations no path names any more. */
export function withoutUnused<R extends WithMade>(record: R): R {
  const used = new Set((record.ownPaths ?? []).flatMap((p) => p.lessons));
  const made = (record.made ?? []).filter((s) => used.has(s.id));
  const next = { ...record };
  if (made.length > 0) next.made = made;
  else delete next.made;
  return next;
}
