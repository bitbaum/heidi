import { INTERESTS, type Interest } from "../../listening/interests.ts";
import type { Comprehension } from "./comprehension.ts";
import type { ReadingSentence } from "./text.ts";

/**
 * The texts Heidi wrote for this learner on request, kept in this browser so
 * the feed can offer them again and each can be read with its questions
 * (`/reading/mine`). The newest `MINE_LIMIT`, newest first.
 *
 * What is kept is what the route answered (`/api/reading/write`): the text,
 * the meanings of its words the vocabulary knows, its questions, its label
 * and, for a retold report, the headline and link. Nothing the learner typed.
 *
 * The decoder drops anything that is not that shape, so a hand-edited or old
 * value never reaches the page.
 */
export const MINE_LIMIT = 12;

export type MineText = {
  id: string;
  title?: string;
  sentences: ReadingSentence[];
  level: 1 | 2 | 3;
  words: number;
  minutes: number;
  /** Lowercased word → meaning in the bridge language. */
  meanings: Record<string, string>;
  questions: Comprehension[];
  /** «von Heidi geschrieben, nicht von Menschen gelesen», in the reader's language at the time. */
  label: string;
  interest?: Interest;
  source?: { headline: string; link: string };
  /** ISO 8601. */
  at: string;
};

export type Mine = readonly MineText[];

const str = (v: unknown, max = 400): string | undefined => (typeof v === "string" && v.trim() ? v.slice(0, max) : undefined);
const record = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === "object" && !Array.isArray(v);

function strings(v: unknown): Record<string, string> {
  if (!record(v)) return {};
  return Object.fromEntries(Object.entries(v).filter((e): e is [string, string] => typeof e[1] === "string").map(([k, m]) => [k.slice(0, 40), m.slice(0, 240)]));
}

function sentence(v: unknown): ReadingSentence | null {
  if (!record(v)) return null;
  const target = str(v.target, 240);
  if (!target) return null;
  const bridge = str(v.bridge, 240);
  const meanings = strings(v.meanings);
  return { target, ...(bridge ? { bridge } : {}), ...(Object.keys(meanings).length ? { meanings } : {}) };
}

function question(v: unknown): Comprehension | null {
  if (!record(v)) return null;
  const id = str(v.id, 200);
  const said = str(v.said, 240);
  const options = Array.isArray(v.options) ? v.options.filter((o): o is string => typeof o === "string").map((o) => o.slice(0, 240)) : [];
  const answer = typeof v.answer === "number" && Number.isInteger(v.answer) ? v.answer : -1;
  if (!id || !said || (v.kind !== "word" && v.kind !== "sentence") || options.length < 2 || answer < 0 || answer >= options.length) return null;
  const focus = str(v.focus, 80);
  const keep = record(v.keep) && str(v.keep.target, 80) && str(v.keep.bridge, 240) ? { target: str(v.keep.target, 80)!, bridge: str(v.keep.bridge, 240)! } : undefined;
  return { id, kind: v.kind, said, options, answer, ...(focus ? { focus } : {}), ...(keep ? { keep } : {}) };
}

/** One text as the route answered it, or null when it is not one. */
export function mineText(v: unknown, at: string): MineText | null {
  if (!record(v)) return null;
  const text = record(v.text) ? v.text : null;
  const id = text && str(text.id, 120);
  const label = str(v.label, 200);
  if (!text || !id || !label || !/^[\w-]+$/.test(id)) return null;
  const sentences = Array.isArray(text.sentences) ? text.sentences.map(sentence).filter((s): s is ReadingSentence => s !== null) : [];
  if (sentences.length === 0) return null;
  const level = text.level === 2 || text.level === 3 ? text.level : 1;
  const num = (n: unknown) => (typeof n === "number" && Number.isFinite(n) && n >= 0 ? Math.round(n) : 0);
  const title = str(text.title, 80);
  const interest = (INTERESTS as readonly unknown[]).includes(v.interest) ? (v.interest as Interest) : undefined;
  const source =
    record(v.source) && str(v.source.headline, 200) && typeof v.source.link === "string" && /^https:\/\//.test(v.source.link)
      ? { headline: str(v.source.headline, 200)!, link: v.source.link.slice(0, 500) }
      : undefined;
  return {
    id,
    ...(title ? { title } : {}),
    sentences,
    level,
    words: num(text.words),
    minutes: Math.max(1, num(text.minutes)),
    meanings: strings(v.meanings),
    questions: Array.isArray(v.questions) ? v.questions.map(question).filter((q): q is Comprehension => q !== null) : [],
    label,
    ...(interest ? { interest } : {}),
    ...(source ? { source } : {}),
    at: !Number.isNaN(Date.parse(at)) ? at : new Date(0).toISOString(),
  };
}

/** The list with this text first; an older copy of the same id is replaced, and the oldest past `MINE_LIMIT` goes. */
export function withMine(mine: Mine | null, text: MineText): MineText[] {
  return [text, ...(mine ?? []).filter((t) => t.id !== text.id)].slice(0, MINE_LIMIT);
}

export function decodeMine(raw: string): Mine | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(value)) return null;
  return value
    .map((v) => (record(v) ? mineText({ text: v, ...v }, typeof v.at === "string" ? v.at : "") : null))
    .filter((t): t is MineText => t !== null)
    .slice(0, MINE_LIMIT);
}
