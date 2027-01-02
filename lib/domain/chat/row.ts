/**
 * The ONE row of one-tap buttons under an answer.
 *
 * Three sources used to render three rows: the model's suggested replies
 * (chatkit), "What now?" (`moves.ts`) and "Learn from this" (`learn.ts`). On
 * the latest answer that was up to ten buttons under three captions — a
 * toolbar, and a toolbar is the thing `moves.ts` removed the mode switch to
 * avoid. The decision was one row per answer, replies first.
 *
 *   1. REPLIES FIRST. They are the conversation continuing, written by the
 *      thing that knows what it just asked; the moves and the learn chips are
 *      things to do with the answer, and come after.
 *   2. NO SAME THING TWICE. A reply "Wie antworte ich darauf?" and the reply
 *      move that sends exactly that are one button. Compared case- and
 *      accent-insensitively on what the button SAYS and on what it SENDS.
 *   3. AT MOST `MAX_ROW`, so it stays one tidy wrap on a phone.
 *   4. AN ACTION KEEPS ITS PLACE. A button that does something other than
 *      send a message — the grammar link, which opens the explanation page —
 *      is not interchangeable with a sentence, so when the row is full a
 *      sentence gives way rather than it. Everything else keeps its order.
 *
 * Pure and free of the dictionary: the caller words the items, this decides
 * which survive.
 */
import type { LearnMove } from "./learn.ts";
import { moveKey, type NextMove } from "./moves.ts";
import { ACTION_KEY, type TaskAction } from "./action-ids.ts";

export type RowItem =
  /**
   * Sends `say` as the reader's own visible message, like the composer.
   * `keep`: this sentence holds its place in a full row the way an action
   * does (rule 4). Set on ONE button, the first language chip: «How is it in
   * French?» is offered under every line of the variety, and behind three
   * suggested replies and two moves it would never be seen.
   */
  | { kind: "send"; label: string; say: string; keep?: true }
  /** Navigates instead of sending. */
  | { kind: "link"; label: string; href: string };

/** Three. It was five, two or three lines of buttons on a phone under every answer, more than the answer (2027-01-02). */
export const MAX_ROW = 3;

function fold(s: string): string {
  return s.normalize("NFD").replace(/\p{M}/gu, "").trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

export function answerRow(replies: readonly string[], own: readonly RowItem[], max: number = MAX_ROW): RowItem[] {
  const seen = new Set<string>();
  const unique: RowItem[] = [];
  const candidates: RowItem[] = [
    ...replies.map((r): RowItem => ({ kind: "send", label: r, say: r })),
    ...own,
  ];
  for (const item of candidates) {
    const label = fold(item.label);
    if (!label) continue;
    const keys = item.kind === "send" ? [label, fold(item.say)] : [label, `link:${item.href}`];
    if (keys.some((k) => seen.has(k))) continue;
    keys.forEach((k) => seen.add(k));
    unique.push(item);
  }
  if (unique.length <= max) return unique;

  // Actions first claim their slots; sentences fill what is left, in order.
  const actions = unique.filter((i) => i.kind !== "send" || i.keep).slice(0, max);
  let room = max - actions.length;
  const keep = new Set<RowItem>(actions);
  for (const item of unique) {
    if (room === 0) break;
    if (item.kind === "send" && !keep.has(item)) {
      keep.add(item);
      room--;
    }
  }
  return unique.filter((i) => keep.has(i));
}

/** The words the row's own buttons carry: the reader's language, looked up by id. */
export type RowWords = {
  /** `chat.moves`: a label and the sentence it sends, per move id or rephrase axis. */
  moves: Readonly<Record<string, unknown>>;
  /** `chat.learn`: the "learn from this" labels and their sentences. */
  learn: Readonly<Record<string, string>>;
  /** `chat.tasks`: the harness's own actions (`actions.ts`), a label and the sentence it sends. */
  tasks?: Readonly<Record<string, unknown>>;
};

/**
 * The buttons this answer brings itself: what to DO with it (the model's
 * `next` moves), then what to LEARN from it (`learn.ts`). Replies are not
 * here; `answerRow` puts them first.
 *
 * The move and learn wording is ours, looked up by id. The model chooses
 * WHICH to offer and never what they say: a label it wrote itself would
 * arrive in whatever language it felt like and could promise something
 * pressing it does not do.
 *
 * GRAMMAR is the one move that navigates rather than asks: the explanation
 * exists, written once and translated, and it is better than what the model
 * would improvise for the fourth time this week. `grammarHref` answers for a
 * topic that really has a page and returns null otherwise: `decodeMoves`
 * checked the id's shape, and a chip pointing at a page nothing renders would
 * look broken. Null for every topic where the surface has no grammar pages.
 */
export function ownRowItems(
  next: readonly NextMove[],
  learn: readonly LearnMove[],
  words: RowWords,
  grammarHref: (topic: string) => string | null,
  fill: (template: string, values: Record<string, string>) => string,
  /** `Answer.languages`: the language chips, as keys of `chat.moves`. After the moves, before the learn chips. */
  languages: readonly string[] = [],
  /**
   * `Answer.actions`: what the harness recognised this answer needs (confirm
   * the proposed time, a role-play's hint…). FIRST, and each holds its place
   * in a full row (rule 4): they are the specific next step, the rest is
   * general.
   */
  actions: readonly TaskAction[] = [],
): RowItem[] {
  const own: RowItem[] = [];
  for (const action of actions) {
    const wording = words.tasks?.[ACTION_KEY[action]];
    if (!wording || typeof wording !== "object") continue;
    const { label, say } = wording as { label?: unknown; say?: unknown };
    if (typeof label === "string" && typeof say === "string") own.push({ kind: "send", label, say, keep: true });
  }
  for (const move of next) {
    const wording = words.moves[moveKey(move)];
    // A move with no wording cannot be a button: it would be blank.
    if (!wording || typeof wording !== "object") continue;
    const { label, say } = wording as { label?: unknown; say?: unknown };
    if (typeof label !== "string") continue;
    if (move.id === "grammar") {
      const to = grammarHref(move.topic);
      if (to) own.push({ kind: "link", label, href: to });
      continue;
    }
    if (typeof say === "string") own.push({ kind: "send", label, say });
  }
  let first = true;
  for (const key of languages) {
    const wording = words.moves[key];
    if (!wording || typeof wording !== "object") continue;
    const { label, say } = wording as { label?: unknown; say?: unknown };
    if (typeof label !== "string" || typeof say !== "string") continue;
    own.push(first ? { kind: "send", label, say, keep: true } : { kind: "send", label, say });
    first = false;
  }
  for (const m of learn) {
    const label = words.learn[`${m.id}Label`];
    const template = words.learn[m.id];
    if (!label || !template) continue;
    own.push({ kind: "send", label, say: fill(template, m.id === "breakdown" ? { text: m.text } : { word: m.word }) });
  }
  return own;
}
