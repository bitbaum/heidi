import type { VarietyPack } from "./pack.ts";

/**
 * What Heidi's own checked material already says about a message, handed to
 * the model before it explains one.
 *
 * WHY. On 2026-11-29, asked what ordinary lines mean, the chat answered
 * «Ab zähni isch Nachtrueh» with "a person named Zähni is a night owl",
 * «Chönd Sie ächli ufrucke?» with "come a little earlier" and «verbiluege»
 * with "look at a contract". Every one of those lines is in Heidi's own
 * situations, with its meaning beside it. The model was guessing at what the
 * product already knew.
 *
 * Two kinds of fact, both from the pack and nothing else:
 *   lines  a line of the material the message contains, or nearly is
 *   words  a word of the vocabulary (or one of its forms) the message uses
 *
 * Pure: the material is passed in, so a test can hand it two lines.
 */
export type Line = { target: string; bridge: string };

const MAX_LINES = 4;
const MAX_WORDS = 12;
/** Share of a line's words the message must contain for the line to count. */
const OVERLAP = 0.75;

const wordsOf = (text: string) => text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

export function grounding(message: string, pack: Pick<VarietyPack, "vocabulary">, lines: readonly Line[]): { lines: Line[]; words: Line[] } {
  const said = wordsOf(message);
  if (said.length === 0) return { lines: [], words: [] };
  const present = new Set(said);

  const scored: { line: Line; score: number }[] = [];
  const seen = new Set<string>();
  for (const line of lines) {
    const key = wordsOf(line.target).join(" ");
    if (!key || seen.has(key)) continue;
    const own = wordsOf(line.target);
    // A one- or two-word line («Merci.», «Grüezi mitenand») is not evidence of anything.
    if (own.length < 3) continue;
    const share = own.filter((w) => present.has(w)).length / own.length;
    if (share >= OVERLAP) {
      seen.add(key);
      scored.push({ line, score: share * own.length });
    }
  }
  scored.sort((a, b) => b.score - a.score);

  const words: Line[] = [];
  const named = new Set<string>();
  for (const entry of pack.vocabulary ?? []) {
    const forms = [entry.target, ...(entry.forms ?? []).map((f) => f.target)];
    const hit = forms.find((form) => wordsOf(form).length === 1 && present.has(form.toLowerCase()));
    if (!hit || named.has(entry.target)) continue;
    named.add(entry.target);
    words.push({ target: hit === entry.target ? entry.target : `${hit} (${entry.target})`, bridge: entry.bridge });
    if (words.length >= MAX_WORDS) break;
  }

  return { lines: scored.slice(0, MAX_LINES).map((s) => s.line), words };
}

/** The same, as the paragraph the model reads. Empty when the material says nothing. */
export function groundingNote(found: { lines: Line[]; words: Line[] }, bridgeName: string): string {
  if (found.lines.length === 0 && found.words.length === 0) return "";
  return [
    `KNOWN FROM HEIDI'S CHECKED MATERIAL — these meanings are established; use them instead of guessing, and do not contradict them. Meanings are given in ${bridgeName}.`,
    ...found.lines.map((l) => `- line «${l.target}» means «${l.bridge}»`),
    ...found.words.map((w) => `- word «${w.target}» means «${w.bridge}»`),
  ].join("\n");
}
