
/**
 * What a table talks about.
 *
 * A SITUATION of the course (`scene`), because that is what makes the slogan
 * true: what somebody has learned alone is what they can then talk about with
 * a person. Its title is in the seven dictionaries already, and its lines are
 * the checked Zurich German the table offers to tap (`starters`) and the
 * harmless lines a flagged message is replaced by (`replacement`). Or a
 * topic of the person's OWN, a few words, shown to the table as text.
 *
 * Pure. The scenes are passed in (`TopicScene`), so the browser can pick a
 * topic from the few fields a page sends it and a test can use two invented
 * scenes.
 */

import { OWN_TOPIC_MAX } from "./limits.ts";
export type Topic = { kind: "scene"; id: string } | { kind: "own"; text: string };

/** What this module needs of a situation: its id and its lines in the variety, with who says each. */
export type TopicScene = { id: string; lines: readonly { text: string; say: boolean }[] };

/** C0/C1 controls and the zero-width and bidirectional formatting characters: a topic is shown on strangers' phones (`play/nickname.ts`). */
const INVISIBLE = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g;

export { OWN_TOPIC_MAX };

/** A topic as a request names it, or null: a scene this build has, or a few clean words. */
export function parseTopic(raw: unknown, scenes: readonly TopicScene[]): Topic | null {
  if (!raw || typeof raw !== "object") return null;
  const { kind, id, text } = raw as Record<string, unknown>;
  if (kind === "scene") return typeof id === "string" && scenes.some((s) => s.id === id) ? { kind: "scene", id } : null;
  if (kind !== "own") return null;
  if (typeof text !== "string") return null;
  const clean = text.replace(INVISIBLE, "").replace(/\s+/g, " ").trim();
  if (!clean) return null;
  const chars = Array.from(clean);
  return { kind: "own", text: chars.length > OWN_TOPIC_MAX ? chars.slice(0, OWN_TOPIC_MAX).join("").trimEnd() : clean };
}

/** A stored topic, read back. A scene that has since left the build reads as null. */
export function storedTopic(raw: unknown, scenes: readonly TopicScene[]): Topic | null {
  return parseTopic(raw, scenes);
}

/** A whole number in [0, n) from a seed: the same seed, the same pick. */
export function pick(seed: number, n: number): number {
  // xorshift32, one round: enough to spread consecutive seeds.
  let x = (seed | 0) || 0x9e3779b9;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  return n <= 0 ? 0 : (x >>> 0) % n;
}

/** A topic drawn from the scenes somebody may talk about. Null when there is none. */
export function randomTopic(allowed: readonly string[], seed: number): Topic | null {
  return allowed.length ? { kind: "scene", id: allowed[pick(seed, allowed.length)]! } : null;
}

/** The scene a topic's lines come from: its own, or (for an own topic) the fallback's. */
function sceneOf(topic: Topic, scenes: readonly TopicScene[], fallback: string): TopicScene | undefined {
  return scenes.find((s) => s.id === (topic.kind === "scene" ? topic.id : fallback)) ?? scenes[0];
}

/** How many lines a table offers to tap. */
export const STARTERS = 6;

/**
 * Lines of the topic's situation to tap instead of typing: nobody at a table
 * has to compose a first sentence. The learner's own lines (`say`) first.
 */
export function starters(topic: Topic, scenes: readonly TopicScene[], fallback: string, seed: number): string[] {
  const scene = sceneOf(topic, scenes, fallback);
  if (!scene) return [];
  const lines = [...scene.lines.filter((l) => l.say), ...scene.lines.filter((l) => !l.say)].map((l) => l.text);
  const unique = [...new Set(lines)];
  if (unique.length <= STARTERS) return unique;
  const start = pick(seed, unique.length);
  return Array.from({ length: STARTERS }, (_, i) => unique[(start + i) % unique.length]!);
}

/**
 * The line a reader gets in place of a flagged message: any line of the
 * topic's situation, chosen by the message's place in the table, so the same
 * message is replaced by the same line for every reader and on every poll.
 */
export function replacement(topic: Topic, scenes: readonly TopicScene[], fallback: string, seed: number): string | null {
  const scene = sceneOf(topic, scenes, fallback);
  return scene?.lines.length ? scene.lines[pick(seed, scene.lines.length)]!.text : null;
}

/** A line of the topic's situation that somebody is SPOKEN TO with: what Heidi says when no model can. */
export function heardLine(topic: Topic, scenes: readonly TopicScene[], fallback: string, seed: number): string | null {
  const scene = sceneOf(topic, scenes, fallback);
  const heard = scene?.lines.filter((l) => !l.say) ?? [];
  const from = heard.length ? heard : (scene?.lines ?? []);
  return from.length ? from[pick(seed, from.length)]!.text : null;
}
