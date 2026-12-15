import type { LearningPath } from "../paths/path.ts";
import { isImmediateGoal, type ImmediateGoal } from "../paths/placement.ts";

/**
 * PREPARE FOR SOMETHING (L09): the learner says what is coming up, in their
 * own words, and gets an activity made of scenes that already exist, with a
 * role-play to rehearse it. Afterwards they can say what they understood and
 * what they needed, and only if they ask is that turned into practice.
 *
 * WHAT IT REFUSES TO DO.
 *   - Call a model. The match is words against the scenes' own titles and
 *     descriptions, in the learner's language and in German, so it runs in
 *     the browser and the description never leaves it. A model is one tap
 *     away (the chat), and only on that tap.
 *   - Keep anything by default that the learner declined. «Don't keep this»
 *     gives the same help and stores nothing: `prepareEvent` returns no note.
 *   - Turn a reflection into goals behind the learner's back. `goalsFrom` is
 *     called by a button that says so, and nothing else.
 *
 * Pure: text in, activity and an optional note out. The browser keeps the
 * notes (`heidi.prepare.v1`), declared on the privacy page.
 */

/** What one scene is about, as the words a learner might use for it: its titles and descriptions. */
export type SceneWords = { id: string; words: string };

/** Longest description kept: a few sentences, not a document. */
export const TEXT_MAX = 600;
/** Notes kept at most; the oldest goes first. */
export const NOTES_MAX = 12;
/** Scenes an activity is built from at most: an evening's preparation, not a course. */
export const ACTIVITY_SCENES = 3;

const STOP = new Set([
  // Words too common to say what an event is about, in the languages people write here.
  "aber", "auch", "beim", "dann", "kann", "muss", "schon", "sehr", "sich", "soll", "dass", "dein", "diese", "einem", "einen", "einer", "eine", "habe", "haben", "heute", "mein", "meine", "meinem", "meinen", "mich", "mit", "morgen", "nach", "nicht", "noch", "oder", "sein", "sind", "über", "und", "unser", "wann", "warum", "weil", "wenn", "werde", "wird", "woche",
  "about", "after", "also", "been", "from", "just", "must", "only", "some", "than", "them", "then", "they", "very", "were", "have", "next", "that", "their", "there", "this", "week", "will", "with", "what", "when", "where", "which", "your",
  "avec", "dans", "pour", "mais", "nous", "vous", "cette", "semaine", "demain", "avoir",
  "anche", "della", "domani", "nella", "perché", "questa", "settimana", "sono",
]);

/** The words of a text that can say what it is about: lowercased letters, four or more, not a stop word. */
export function wordsOf(text: string): string[] {
  return [...new Set(text.toLowerCase().normalize("NFC").split(/[^\p{L}]+/u).filter((w) => w.length >= 4 && !STOP.has(w)))];
}

/** Two words match when one starts the other, from five letters on: «Termin» and «Termine», «appointment» and «appointments». */
function sameWord(a: string, b: string): boolean {
  if (a === b) return true;
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  return short.length >= 5 && long.startsWith(short);
}

/**
 * The scenes a description is about, best first, at most `limit`, and none
 * that shares no word with it. A shared word counts more the fewer scenes
 * use it (inverse document frequency): «deadline» says more than «phone».
 * A stated kind (`ImmediateGoal`) adds the lessons of the paths that prepare
 * for it, as much as one rare word.
 */
export function matchScenes(
  text: string,
  scenes: readonly SceneWords[],
  { kind, paths = [], limit = ACTIVITY_SCENES }: { kind?: ImmediateGoal | null; paths?: readonly LearningPath[]; limit?: number } = {},
): string[] {
  const wanted = wordsOf(text);
  const fromKind = kind ? paths.filter((path) => path.immediate?.includes(kind)).flatMap((path) => path.lessons) : [];
  const docs = scenes.map((scene) => wordsOf(scene.words));
  const rarity = (w: string) => {
    const df = docs.filter((doc) => doc.some((h) => sameWord(w, h))).length;
    return df === 0 ? 0 : Math.log(1 + scenes.length / df);
  };
  const weights = new Map(wanted.map((w) => [w, rarity(w)]));
  const kindWeight = Math.log(1 + scenes.length);
  const scored = scenes
    .map((scene, index) => {
      const have = docs[index]!;
      const score = wanted.reduce((sum, w) => sum + (have.some((h) => sameWord(w, h)) ? weights.get(w)! : 0), 0)
        + (fromKind.includes(scene.id) ? kindWeight / 2 : 0);
      return { id: scene.id, score, index, kindRank: fromKind.indexOf(scene.id) };
    })
    .filter((s) => s.score > 0);
  scored.sort((a, b) => b.score - a.score || rankOf(a.kindRank) - rankOf(b.kindRank) || a.index - b.index);
  // A scene far behind the best is a coincidence of one common word, not a match.
  const best = scored[0]?.score ?? 0;
  return scored.filter((s) => s.score >= best * 0.4).slice(0, limit).map((s) => s.id);
}

const rankOf = (rank: number) => (rank === -1 ? Number.MAX_SAFE_INTEGER : rank);

/** One step of the activity: look at the scene, practise it, then rehearse it out loud. */
export type ActivityStep = { scene: string; rolePlay: boolean };
export type Activity = { steps: ActivityStep[]; letter: boolean };

export function activityFor(scenes: readonly string[], rolePlays: ReadonlySet<string>, kind?: ImmediateGoal | null): Activity {
  return { steps: scenes.map((scene) => ({ scene, rolePlay: rolePlays.has(scene) })), letter: kind === "letter" };
}

export type Reflection = { understood: string; needed: string; at: string };

export type PrepareNote = {
  id: string;
  text: string;
  /** The day of the event, `YYYY-MM-DD`, when given. */
  date?: string;
  kind?: ImmediateGoal;
  scenes: string[];
  at: string;
  reflection?: Reflection;
  /** Scenes the learner CHOSE to practise from what they needed. Absent until they ask. */
  goals?: string[];
};

export type PrepareInput = { text: string; date?: string | null; kind?: ImmediateGoal | null };

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const clip = (text: string) => text.trim().slice(0, TEXT_MAX);

/**
 * The help, and the note to keep when the learner keeps it.
 *
 * `keep: false` is the «don't keep this» choice: the activity is the same,
 * and there is no note, so there is nothing for the caller to write.
 */
export function prepareEvent(
  input: PrepareInput,
  index: { scenes: readonly SceneWords[]; paths?: readonly LearningPath[]; rolePlays: ReadonlySet<string> },
  { keep, now = new Date(), id }: { keep: boolean; now?: Date; id?: string },
): { activity: Activity; note: PrepareNote | null } {
  const kind = isImmediateGoal(input.kind) ? input.kind : null;
  const scenes = matchScenes(input.text, index.scenes, { kind, paths: index.paths });
  const activity = activityFor(scenes, index.rolePlays, kind);
  if (!keep) return { activity, note: null };
  const date = input.date && DAY.test(input.date) ? input.date : undefined;
  return {
    activity,
    note: {
      id: id ?? now.getTime().toString(36),
      text: clip(input.text),
      ...(date ? { date } : {}),
      ...(kind ? { kind } : {}),
      scenes,
      at: now.toISOString(),
    },
  };
}

/** The local day of a moment, `YYYY-MM-DD`. */
export function dayOf(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/**
 * Whether to ask how it went: once the event's day is over (or, without a
 * day, from the day after the note was written), until it is answered.
 */
export function reflectionDue(note: PrepareNote, now: Date): boolean {
  if (note.reflection) return false;
  const today = dayOf(now);
  return note.date ? note.date < today : dayOf(new Date(note.at)) < today;
}

export function withReflection(note: PrepareNote, understood: string, needed: string, now: Date = new Date()): PrepareNote {
  return { ...note, reflection: { understood: clip(understood), needed: clip(needed), at: now.toISOString() } };
}

/**
 * Practice goals from what they needed: the scenes it names. Called only when
 * the learner asks for it; the note records the answer so it is not asked twice.
 */
export function goalsFrom(note: PrepareNote, scenes: readonly SceneWords[], paths: readonly LearningPath[] = []): { note: PrepareNote; goals: string[] } {
  const needed = note.reflection?.needed ?? "";
  const goals = matchScenes(needed, scenes, { kind: note.kind ?? null, paths });
  return { note: { ...note, goals }, goals };
}

export type PrepareRecord = { notes: PrepareNote[] };

/** A note added first; past `NOTES_MAX` the oldest go. */
export function withNote(record: PrepareRecord | null, note: PrepareNote): PrepareRecord {
  return { notes: [note, ...(record?.notes ?? []).filter((n) => n.id !== note.id)].slice(0, NOTES_MAX) };
}

export function withoutNote(record: PrepareRecord | null, id: string): PrepareRecord {
  return { notes: (record?.notes ?? []).filter((n) => n.id !== id) };
}

export function replaceNote(record: PrepareRecord | null, note: PrepareNote): PrepareRecord {
  return { notes: (record?.notes ?? []).map((n) => (n.id === note.id ? note : n)) };
}

const ISO = (value: unknown): value is string => typeof value === "string" && !Number.isNaN(Date.parse(value));
const strings = (value: unknown): string[] | undefined =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === "string" && /^[a-z][a-z0-9-]{0,63}$/.test(v)) : undefined;

/** Read the record back, dropping anything a browser should not have kept. */
export function decodePrepare(raw: string): PrepareRecord | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object" || !Array.isArray((value as { notes?: unknown }).notes)) return null;
  const notes: PrepareNote[] = [];
  for (const n of (value as { notes: unknown[] }).notes.slice(0, NOTES_MAX)) {
    if (!n || typeof n !== "object") continue;
    const { id, text, date, kind, scenes, at, reflection, goals } = n as Record<string, unknown>;
    if (typeof id !== "string" || !/^[a-z0-9]{1,24}$/.test(id) || typeof text !== "string" || !ISO(at)) continue;
    const r = reflection && typeof reflection === "object" ? (reflection as Record<string, unknown>) : null;
    notes.push({
      id,
      text: clip(text),
      ...(typeof date === "string" && DAY.test(date) ? { date } : {}),
      ...(isImmediateGoal(kind) ? { kind } : {}),
      scenes: strings(scenes) ?? [],
      at,
      ...(r && typeof r.understood === "string" && typeof r.needed === "string" && ISO(r.at)
        ? { reflection: { understood: clip(r.understood), needed: clip(r.needed), at: r.at } }
        : {}),
      ...(strings(goals) ? { goals: strings(goals)! } : {}),
    });
  }
  return { notes };
}
