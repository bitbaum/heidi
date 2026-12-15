/**
 * «Practise this»: a correspondence turned into a CLEAN exercise (C07).
 *
 * After a landlord's reply or an appointment change the learner has used a
 * skill — asking back what was meant — on a real, private message. The
 * exercise keeps the skill and drops the message: nothing of it is copied,
 * not a name, a street, a time or a number. Not «scrubbed» after a model
 * rewrote it: never put in. The source is read only to choose WHICH course
 * situation the skill lives in (a time → the telephone appointment, a flat →
 * the repair visit), and every line of the exercise is the course's own,
 * printed in a situation and checked by the variety gate already, rather than
 * dialect a model invents (`lib/situations`).
 *
 * The exercise is an ordinary answer in the learner's own chat: private, like
 * the rest of it, unless they choose to share it. It costs no model call.
 *
 * Pure.
 */
import { SCENES, type DisplayScene } from "../../situations/display.ts";
import { HEIDI_ID, type ChatMessage } from "./types.ts";
import { isReceivedLetter, letterParties } from "./everyday.ts";
import { isScheduling } from "./schedule.ts";

/** Which situation a skill is practised in, by what the source is about. First match wins; the last is the default. */
const SKILL_SCENES: [RegExp, string][] = [
  [/termin|appointment|rendez-vous|appuntamento|встреч|при[её]м|praxis|doctor|arzt|médecin|medico|врач/iu, "appointment"],
  [/vermiet|verwaltung|wohnung|heizung|reparatur|wasserhahn|landlord|apartment|\bflat\b|repair|heating|régie|appartement|chauffage|padrone di casa|appartamento|riscaldamento|арендод|квартир|отоплен|ремонт/iu, "repair"],
  [/schule|lehrer|school|teacher|école|enseignant|scuola|insegnant|школ|учител/iu, "school-parents"],
  [/gemeinde|amt|ausweis|bewilligung|formular|office|permit|form|commune|permis|comune|permesso|ведомств|разрешени|бланк/iu, "municipality"],
];

/** A line that names a person or carries a number is not offered, even from the course. */
const NAMED = /(?:\b(?:Herr|Frau|Dokter|Doktor|Dr\.|Praxis)\s+\p{Lu})|\d/u;
/** A learner line that asks back: the skill being practised. */
const CLARIFY = /\?|verstande|widerhole|langsamer|ufschriibe/iu;

function hash(text: string): number {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619) >>> 0;
  return h;
}

/** The thread's correspondence the learner wants to practise from: the latest received message, else the request behind the latest draft. */
export function practiseSource(messages: readonly ChatMessage[]): string | null {
  const humans = messages.filter((m) => m.authorId !== HEIDI_ID);
  const letter = [...humans].reverse().find((m) => isReceivedLetter(m.body));
  if (letter) return letter.body;
  for (let i = messages.length - 1; i > 0; i--) {
    const task = messages[i]!.answer?.task;
    if (messages[i]!.authorId === HEIDI_ID && (task === "received" || task === "reply" || task === "draft")) {
      const before = messages.slice(0, i).findLast((m) => m.authorId !== HEIDI_ID);
      if (before) return before.body;
    }
  }
  return null;
}

/** The course situation a source's skill belongs to. */
export function sceneFor(source: string, scenes: readonly DisplayScene[] = SCENES): DisplayScene | undefined {
  const id = isScheduling(source) ? "appointment" : (SKILL_SCENES.find(([re]) => re.test(source))?.[1] ?? "appointment");
  return scenes.find((s) => s.id === id) ?? scenes.find((s) => s.id === "appointment") ?? scenes[0];
}

export type Exercise = {
  scene: string;
  /** What the other person says, from the course: the line to ask back about. */
  prompt: { target: string; bridge: string };
  /** Course lines that ask back, offered to say. */
  asks: string[];
};

/**
 * The exercise: a line the other person says in that situation, and lines
 * that ask back. Which line is picked varies with the source (a stable hash,
 * nothing of it shown); none names a person or carries a number.
 */
export function exerciseFrom(source: string, scenes: readonly DisplayScene[] = SCENES): Exercise | null {
  const scene = sceneFor(source, scenes);
  if (!scene) return null;
  const others = scene.phrases.filter((p) => p.speaker === "other" && !NAMED.test(p.target) && !p.target.trim().endsWith("?"));
  const own = scene.phrases.filter((p) => p.speaker === "learner" && CLARIFY.test(p.target) && !NAMED.test(p.target));
  const anywhere = scenes.flatMap((s) => s.phrases).filter((p) => p.speaker === "learner" && CLARIFY.test(p.target) && !NAMED.test(p.target));
  const asks = [...new Set([...own, ...anywhere].map((p) => p.target))].slice(0, 2);
  if (others.length === 0 || asks.length === 0) return null;
  const pick = others[hash(source) % others.length]!;
  return { scene: scene.id, prompt: { target: pick.target, bridge: pick.bridge }, asks };
}

/**
 * Anything of the source that would identify it: names from its greeting and
 * signature or after a title, streets, links, addresses and every number.
 * What `leaked` looks for; the exercise is built so there is never any.
 */
export function privateDetails(source: string): string[] {
  const parties = letterParties(source);
  const titled = [...source.matchAll(/(?<![\p{L}])(?:Herrn?|Frau|Mr|Mrs|Ms|Mme|M\.|Monsieur|Madame|Sig\.|Signora|Signor|господин|госпожа)\s+(\p{Lu}[\p{L}-]+)/gu)].map((m) => m[1]!);
  const streets = source.match(/\p{Lu}[\p{L}-]*(?:strasse|gasse|weg|platz|rain|halde)\b/gu) ?? [];
  const links = source.match(/https?:\/\/\S+|[\w.+-]+@[\w.-]+\.\w+/g) ?? [];
  const numbers = source.match(/\d+/g) ?? [];
  // Each capitalised word of a name counts on its own: «Baumann» is as private as «Roman Baumann».
  const names = (parties ? [parties.sender, parties.recipient] : []).flatMap((n) => [n, ...(n.match(/\p{Lu}[\p{L}-]{2,}/gu) ?? [])]).filter((n) => !/^(?:Herrn?|Frau|Praxis|Team)$/u.test(n));
  return [...new Set([...names, ...titled, ...streets, ...links, ...numbers])].filter((d) => d.trim().length > 0);
}

/** The private details of `source` that appear in `text`. Empty for every exercise this module builds. */
export function leaked(text: string, source: string): string[] {
  return privateDetails(source).filter((d) => (/^\d+$/.test(d) ? new RegExp(`(?<!\\d)${d}(?!\\d)`).test(text) : text.includes(d)));
}
