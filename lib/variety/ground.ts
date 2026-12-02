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

/** Appended to a word the pack knows is spelled like a second word. */
const TWO_WORDS = " — but this spelling is also a different word; use this meaning only if the sentence fits it";

const MAX_LINES = 4;
const MAX_WORDS = 12;
/** Share of a line's words the message must contain for the line to count. */
const OVERLAP = 0.75;

const wordsOf = (text: string) => text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

export function grounding(message: string, pack: Pick<VarietyPack, "vocabulary"> & Partial<Pick<VarietyPack, "persons" | "personOf" | "orthography" | "homographs" | "showcase">>, lines: readonly Line[]): { lines: Line[]; words: Line[] } {
  const said = wordsOf(message);
  if (said.length === 0) return { lines: [], words: [] };
  const present = new Set(said);

  /**
   * The home page's own example is material too. «Chunnsch au no verbi?»
   * came back from `/en/chat` as "Do you also still verb?" (2026-12-02):
   * the showcase line is in no situation and «verbi» in no word list, so
   * nothing was known about it. Its meaning and its words, as the pack gives
   * them, count like a situation line and like vocabulary.
   */
  const showcase = pack.showcase?.bridge ? pack.showcase : undefined;
  const material = showcase ? [{ target: showcase.line, bridge: showcase.bridge! }, ...lines] : lines;
  // A stretch of the showcase line asked about on its own is known whole,
  // before the single words: the sentence keeps its «au».
  const fragments = (showcase?.fragments ?? []).filter((f) => wordsOf(f.target).every((w) => present.has(w)));

  const scored: { line: Line; score: number }[] = [];
  const seen = new Set<string>();
  for (const line of material) {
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
  // Spelled like a second word (`VarietyPack.homographs`): «znacht» is the
  // meal and also "at night". Said as settled, the meal turned «hät znacht nöd
  // guet gschlafe» into a sentence about dinner (2026-11-29).
  const twoWords = new Set(Object.keys(pack.homographs ?? {}).map((w) => w.toLowerCase()));
  // Vowel length is spelling, not a different word, where the variety has no
  // standard spelling: «Ziischtig» is «Zischtig», «Friitig» is «Fritig». The
  // chat read «am Ziischtig» as Thursday (2026-11-29) because only the exact
  // spelling counted as the word.
  const loose = pack.orthography?.standardised === false;
  const key = (word: string) => (loose ? word.toLowerCase().replace(/(\p{L})\1+/gu, "$1") : word.toLowerCase());
  const spelled = new Set([...present].map(key));
  const entries: readonly { target: string; bridge: string; forms?: readonly { label: string; target: string; bridge: string }[] }[] = [
    // The showcase's own glosses first: they say how a word is carried into the
    // reader's language («au» is «too»), which the plain entry does not.
    ...(showcase?.words ?? []),
    ...(pack.vocabulary ?? []),
  ];
  /** A word met once is named once: «Chunnsch» is a form of «cho» and a word of the showcase. */
  const hits = new Set<string>();
  for (const entry of entries) {
    const forms = [entry.target, ...(entry.forms ?? []).map((f) => f.target)];
    const hit = forms.find((form) => wordsOf(form).length === 1 && (present.has(form.toLowerCase()) || spelled.has(key(form))));
    if (!hit || named.has(entry.target) || hits.has(hit.toLowerCase())) continue;
    named.add(entry.target);
    hits.add(hit.toLowerCase());
    words.push({ target: hit === entry.target ? entry.target : `${hit} (${entry.target})`, bridge: entry.bridge + (hit === entry.target ? "" : personNote(pack, entry.forms ?? [], hit)) + (twoWords.has(hit.toLowerCase()) ? TWO_WORDS : "") });
    if (words.length >= MAX_WORDS) break;
  }

  const topLines = scored.slice(0, MAX_LINES).map((s) => s.line);
  const fresh = fragments.filter((f) => !topLines.some((l) => wordsOf(l.target).join(" ") === wordsOf(f.target).join(" ")));
  return { lines: [...fresh, ...topLines].slice(0, MAX_LINES), words };
}

/**
 * Whether the material holds exactly this phrase: a line (or a stretch of the
 * showcase) whose words are the phrase's words, no more and no fewer. Then the
 * meaning of the whole is established, not pieced together from its words.
 */
export function knownWhole(found: { lines: readonly Line[] }, phrase: string): boolean {
  const asked = wordsOf(phrase).join(" ");
  return asked !== "" && found.lines.some((line) => wordsOf(line.target).join(" ") === asked);
}

/** The same, as the paragraph the model reads. Empty when the material says nothing. */
export function groundingNote(found: { lines: Line[]; words: Line[] }, bridgeName: string, answerIn?: string): string {
  if (found.lines.length === 0 && found.words.length === 0) return "";
  return [
    // «Meanings are given in German», alone, turned an English reader's
    // translation into German (2026-11-29): say whose language the answer is in.
    `KNOWN FROM HEIDI'S CHECKED MATERIAL — these meanings are established; use them instead of guessing, and do not contradict them. Meanings are given in ${bridgeName}${answerIn && answerIn !== bridgeName ? `; they are for you, and your answer is still written in ${answerIn}` : ""}.`,
    ...found.lines.map((l) => `- line «${l.target}» means «${l.bridge}»`),
    ...found.words.map((w) => `- word «${w.target}» means «${w.bridge}»`),
  ].join("\n");
}

/**
 * Which persons a verb form is for, when the message uses a form rather than
 * the verb's own entry.
 *
 * WHY. «Chönd er bitte d Unterlage dürelese?» was explained on 2026-11-29 as
 * "can HE read the documents": «er» read as the pronoun for a man. The
 * pack's table says «chönd» is the plural form (we, you plural, they share
 * one ending) and the form for the third person singular is «cha», so the
 * sentence cannot be about him. Said from the table, nothing else: the
 * labels the form carries, every plural person when one of them is plural,
 * and the third-person form when it differs.
 */
function personNote(
  pack: Partial<Pick<VarietyPack, "persons" | "personOf">>,
  forms: readonly { label: string; target: string }[],
  hit: string,
): string {
  const of = pack.personOf ?? {};
  const same = (a: string) => a.toLowerCase() === hit.toLowerCase();
  const labels = forms.filter((f) => same(f.target)).map((f) => f.label);
  if (labels.length === 0) return "";
  const plural = labels.some((l) => of[l as keyof typeof of] === "plural");
  const persons = plural ? (pack.persons ?? []).filter((p) => of[p as keyof typeof of] === "plural") : labels;
  const third = forms.find((f) => of[f.label as keyof typeof of] === "third");
  const not = plural && third && !same(third.target) ? `; never ${third.label}, whose form is «${third.target}»` : "";
  return ` — «${hit}» is the form for ${(persons.length ? persons : labels).join("/")}${not}`;
}
