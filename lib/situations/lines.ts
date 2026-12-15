import type { Phrase, Provenance, Register, Role, Situation } from "./pack.ts";

/**
 * What a scene's lines say about themselves, read rather than written.
 *
 * A guided run needs to know who speaks, to whom, in which register, which
 * line answers which, and where one stretch of the moment ends. Almost all of
 * that is already in the pack and in the reply questions; this module reads it
 * out. NOTHING HERE IS A NEW CLAIM ABOUT THE LANGUAGE: where the data does not
 * say, the answer is absent, and a screen shows nothing rather than a guess.
 *
 *   speaker, addressee — `direction`, which is defined as exactly this.
 *   register           — a polite «Sie» in the line, or a «du» in its German.
 *   turn pairs         — the reply questions: "to this line, that one fits".
 *   beats              — `Situation.beats`, where the scene's history has one.
 *   reviewed           — the pack's `Provenance`, per line.
 *
 * Pure, and it takes the reply questions as an argument, so a test can read
 * two invented scenes without the deployment's packs.
 */

/** Who says a line: the learner for a `say` line, the other person for a `hear` line. */
export function speakerOf(phrase: Pick<Phrase, "direction" | "speaker">): Role {
  return phrase.speaker ?? (phrase.direction === "say" ? "learner" : "other");
}

/** Who a line is said to: the other half of `speakerOf`. */
export function addresseeOf(phrase: Pick<Phrase, "direction" | "addressee">): Role {
  return phrase.addressee ?? (phrase.direction === "say" ? "other" : "learner");
}

/**
 * How a variety marks the register of a line: the polite address as the
 * variety writes it (`Orthography.polite`, read in the line) and the familiar
 * address in the bridge (`BridgeGrammar.familiar`, read in its translation,
 * where it is one word with one spelling). For Zurich: capitalised «Sie»,
 * «Ihne» … is the polite pronoun; "she" and "they" are «si», so the capital
 * alone tells them apart. A variety that declares neither has no register
 * read from its lines, only what a line says itself (`Phrase.register`).
 */
export type RegisterMarks = { polite?: RegExp; familiar?: RegExp };

/**
 * Whether a line says «Sie» or «du» to its listener — or neither, which is
 * most lines. A line that somehow says both has no single register.
 */
export function registerOf(phrase: Pick<Phrase, "target" | "bridge" | "register">, marks: RegisterMarks): Register | undefined {
  if (phrase.register) return phrase.register;
  const formal = marks.polite?.test(phrase.target) ?? false;
  const informal = marks.familiar?.test(phrase.bridge) ?? false;
  if (formal === informal) return undefined;
  return formal ? "formal" : "informal";
}

/** A heard line and the line of the same scene that is a fitting reply to it. */
export type TurnPair = { heard: number; reply: number };

/**
 * The shape of a reply question this module needs: the line that was heard
 * and the reply marked right. Structural, so `lib/situations` does not depend
 * on the practice templates.
 */
export type ReplyClaim = { heard: { scene: string; line: number }; right: object };

function lineIn(ref: object, scene: string): number | undefined {
  const { scene: id, line } = ref as { scene?: unknown; line?: unknown };
  return id === scene && typeof line === "number" ? line : undefined;
}

/**
 * The turn pairs of one scene.
 *
 * From two places, both of which state the pair outright: a reply question
 * whose heard line and right reply are both lines of this scene, and a line
 * that names the line it answers (`Phrase.answers`). Adjacency is NOT a
 * source: in «Tuet das weh?» · «Ich mag hüt nöd ufstah.» the second line does
 * not answer the first, and a pairing guessed from order would say it does.
 */
export function turnPairs(situation: Pick<Situation, "id" | "phrases">, replies: readonly ReplyClaim[]): TurnPair[] {
  const pairs: TurnPair[] = [];
  const add = (heard: number, reply: number) => {
    const inRange = (n: number) => Number.isInteger(n) && n >= 0 && n < situation.phrases.length;
    if (!inRange(heard) || !inRange(reply) || heard === reply) return;
    if (!pairs.some((p) => p.heard === heard && p.reply === reply)) pairs.push({ heard, reply });
  };
  for (const [index, phrase] of situation.phrases.entries()) {
    if (phrase.answers !== undefined) add(phrase.answers, index);
  }
  for (const claim of replies) {
    if (claim.heard.scene !== situation.id) continue;
    const reply = lineIn(claim.right, situation.id);
    if (reply !== undefined) add(claim.heard.line, reply);
  }
  return pairs.sort((a, b) => a.heard - b.heard || a.reply - b.reply);
}

/** One beat: a run of lines, both ends included. */
export type Beat = { from: number; to: number };

/** The beats of a scene, in order. A scene with no recorded boundary is one beat. */
export function beatsOf(situation: Pick<Situation, "phrases" | "beats">): Beat[] {
  const last = situation.phrases.length - 1;
  if (last < 0) return [];
  const starts = [0, ...(situation.beats ?? []).filter((at) => Number.isInteger(at) && at > 0 && at <= last)];
  const unique = [...new Set(starts)].sort((a, b) => a - b);
  return unique.map((from, i) => ({ from, to: (unique[i + 1] ?? last + 1) - 1 }));
}

/** Which beat a line is in, counted from 0. */
export function beatOf(beats: readonly Beat[], line: number): number {
  const at = beats.findIndex((beat) => line >= beat.from && line <= beat.to);
  return at === -1 ? 0 : at;
}

/** Whether a speaker of the variety has read this line: its own flag, or else the pack's. */
export function lineReviewed(phrase: Pick<Phrase, "reviewed">, provenance: Provenance): boolean {
  return phrase.reviewed ?? provenance.nativeReviewed;
}

/**
 * How much of a scene a speaker of the variety has read.
 *
 * `none` is the answer for every scene today, and a screen showing a scene
 * must say so: «noch nicht von einer Muttersprachlerin oder einem
 * Muttersprachler gelesen». `some` exists so that a review arriving line by
 * line is reported as far as it has got, never rounded up to `all`.
 */
export type SceneReviewState = { state: "none" | "some" | "all"; reviewed: number; total: number };

export function sceneReviewState(scene: { phrases: readonly { reviewed: boolean }[] }): SceneReviewState {
  const total = scene.phrases.length;
  const reviewed = scene.phrases.filter((phrase) => phrase.reviewed).length;
  return { state: reviewed === 0 ? "none" : reviewed === total ? "all" : "some", reviewed, total };
}
