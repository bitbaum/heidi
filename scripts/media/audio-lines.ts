/**
 * Which texts a course's audio files are rendered from, and what each file is
 * named: the pure half of `build-audio.ts`, shared with the test that holds
 * the generated files to it (`lib/media/audio.test.ts`).
 *
 * EVERY TEXT GOES THROUGH `readAloud`, the one function every «Listen»
 * control asks (`lib/voice/read-aloud.ts`). So a file exists only for words a
 * control would hand a voice, rewritten as the pack says they are spoken
 * (`speech.readAs`), and a course whose line no voice can say has only its
 * meanings rendered. Zurich German's dialect lines therefore never reach a
 * German voice here, by construction rather than by a list.
 */
import { createHash } from "node:crypto";
import { readAloud, type CourseVoice } from "../../lib/voice/read-aloud.ts";
import { audioKey } from "../../lib/voice/audio-files.ts";

/** The lines a course plays: its situations' lines, and its reading texts (read whole). */
export type CourseLines = {
  phrases: readonly { target: string; bridge: string }[];
  texts: readonly { sentences: readonly { target: string }[] }[];
};

/**
 * Every distinct text the course's voice is handed, as keyed (`audioKey`),
 * sorted so two runs write the same index.
 *
 * The situation line is trimmed as the speaking task trims its model
 * (`speaking/tasks.ts`); a reading text is joined as the text view joins it
 * for its one «Listen» (`reading/text-view.tsx`).
 */
export function spokenTexts(lines: CourseLines, voice: CourseVoice): string[] {
  const readings = [
    ...lines.phrases.map((p) => readAloud({ target: p.target.trim(), bridge: p.bridge.trim() }, voice)),
    ...lines.texts.map((t) => readAloud({ target: t.sentences.map((s) => s.target).join(" ") }, voice)),
  ];
  const keys = readings.flatMap((r) => (r ? [audioKey(r.text)] : []));
  return [...new Set(keys)].filter(Boolean).sort();
}

/**
 * A file's name: the first 16 hex digits of SHA-256 over course, voice and
 * text. The same words in the same voice keep their file across runs; a new
 * voice or a changed line is a new file, so a browser that cached the old
 * one (served immutable) can never play it for the new text.
 */
export function audioHash(course: string, voice: string, key: string): string {
  return createHash("sha256").update(`${course}\n${voice}\n${key}`).digest("hex").slice(0, 16);
}
