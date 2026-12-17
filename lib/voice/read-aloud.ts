/**
 * WHAT A MACHINE VOICE MAY READ ALOUD for one line of a course: the line
 * itself, its meaning, or nothing. One function for every control that
 * speaks, so no screen can decide it differently.
 *
 * WHY THIS EXISTS. Four controls handed the voice the line's bridge — its
 * meaning — because in the first course the bridge was Standard German and
 * the line was dialect no voice can say (`variety.ts`). In a course taught
 * from zero the bridge is an English gloss: a French voice would have read
 * English to a learner of French, and a learner of Romansh would have heard
 * the gloss in whatever voice the device has. And where a voice CAN speak the
 * course's language, no screen played the line at all.
 *
 * THE RULE, from the pack and nothing else:
 *
 *   target    the pack says the variety may be synthesised (`capabilities.tts`)
 *             and lists a device voice whose claim is the variety itself
 *             (`speech.voices`, claim `target`). The line is read.
 *   meaning   no voice for the line, but the meanings are written in a
 *             standard of the language (a `sibling` or `roof` bridge) that a
 *             listed voice speaks: the meaning is read, and the screen says it
 *             is the meaning (Zurich German: its Standard German).
 *   none      anything else. Never a `gloss` bridge: a gloss only explains,
 *             and reading it aloud teaches nothing of the course.
 */

import type { SpokenForm, VarietyPack } from "../variety/pack.ts";

export type VoiceReads = "target" | "meaning" | "none";

/** What a course's voice reads, and how it must be told to say written forms. */
export type CourseVoice = { reads: VoiceReads; readAs: readonly SpokenForm[] };

/** The base language of a BCP-47 tag: `de-CH` → `de`. */
const base = (tag: string) => tag.toLowerCase().split(/[-_]/)[0] ?? "";

/** What a course's voice may read, decided once per pack. */
export function courseVoice(pack: Pick<VarietyPack, "speech" | "capabilities" | "bridges">): CourseVoice {
  const readAs = pack.speech.readAs ?? [];
  if (pack.capabilities.tts && pack.speech.voices.some((v) => v.claim === "target")) return { reads: "target", readAs };
  // The bridge the meanings are written in: the sibling, else the first.
  const meanings = pack.bridges.find((b) => b.relation === "sibling") ?? pack.bridges[0];
  const spoken = meanings && meanings.relation !== "gloss" && pack.speech.voices.some((v) => base(v.lang) === base(meanings.tag));
  return { reads: spoken ? "meaning" : "none", readAs };
}

/** What one control reads: the text handed to the voice, and which of the two it is. */
export type Reading = { text: string; reads: "target" | "meaning" };

/**
 * What may be read aloud for one line, or null for nothing.
 *
 * `bridge` is optional because not every caller has the meaning: a question
 * that would be answered by hearing it does not send it (`play/service.ts`).
 */
export function readAloud(line: { target: string; bridge?: string }, voice: CourseVoice): Reading | null {
  if (voice.reads === "target") return line.target.trim() ? { text: sayable(line.target, voice.readAs), reads: "target" } : null;
  if (voice.reads === "meaning" && line.bridge?.trim()) return { text: sayable(line.bridge, voice.readAs), reads: "meaning" };
  return null;
}

/** The text with each written form the pack names replaced by how it is said (`SpokenForm`), in the pack's order. */
export function sayable(text: string, forms: readonly SpokenForm[]): string {
  return forms.reduce((out, form) => out.replace(form.written, form.said), text);
}
