import { answerOf, isOption, isPlayable, laidOut, type PlayItem } from "../play/questions.ts";
import type { PracticeItem } from "../practice/types.ts";
import { subjectOf } from "../practice/subject.ts";

/**
 * THE CHECK: ten questions at the start of a pilot, ten others at the end,
 * the same for everybody in the sector. What an organisation is promised
 * («ein kurzer Check vorher und nachher», `lib/config/sectors.ts`) and the
 * only number in the end report that says whether people LEARNED, rather
 * than how much they clicked.
 *
 * WHAT MAKES THE TWO NUMBERS COMPARABLE.
 *   - Two PARALLEL forms. Dealt in pairs from the same kind, so form B has
 *     as many «what is meant?» and «true or false?» questions as form A, in
 *     the same order: a harder second form would hide learning, an easier
 *     one would invent it.
 *   - HELD OUT of practice and play (`published.ts` takes them out of
 *     `ASKED_ITEMS`). A question practised is a question remembered, and the
 *     check would measure the answer key, not the language. The LINES the
 *     questions are about are practised as usual; that is the point: the
 *     check asks about the situations in a way the learner has not seen.
 *   - ONE LINE, ONE QUESTION across both forms, so form B is never form A's
 *     line asked again.
 *   - The same layout for everybody (`laidOut` with a fixed seed), so two
 *     people's «7 of 10» are the same ten taps.
 *   - Tap only, marked by the answer key (`isPlayable`): no typing, no
 *     self-marking, nothing a model decides.
 *
 * Deterministic from the bank: the same content gives the same forms, and a
 * change of content that changes a form shows in a test.
 */

/**
 * The kinds a check asks, and how many of each one form may hold at most:
 * the word in a sentence (pick), the German word planted in a Zurich line
 * (spot), and the fitting reply to a heard question (reply). All tap, all
 * marked by the key, all meeting the standard alone.
 *
 * NEVER «Stimmt das?» (owner, 2026-12-05: no claim in a sitting, a test or a
 * game, `practice/pool.ts`): two options, and a false claim differs from its
 * line in one word.
 *
 * THE CAPS follow what holding a question out costs practice. «Find the
 * German word» has hundreds that meet the standard and that practice never
 * asks (the balance keeps 50 of 825), so it may fill most of a form at no
 * cost. «Which reply fits» has eleven in the whole course: one pair per
 * check. «What is meant?» and the clock are not asked at all: 22 and 30 in
 * the course, and holding ten gist questions out left too few to meet the
 * standard as a kind (2026-12-13); a clock question is its line's only
 * question in the guided run.
 *
 * None of the three is how a guided run asks a heard line (gist, clock or a
 * claim, `situations/scene.ts`), so holding them out leaves every run as it
 * was.
 */
export const KIND_CAP: Readonly<Record<string, number>> = { pick: 5, spot: 6, reply: 1 };

/**
 * The caps of a course that has no «find the German word»: a course taught
 * from zero plants no other language in its lines, so its check asks what is
 * meant instead. Its readings are written for the check (`care-gist.ts`),
 * which is why they may fill it. A course that has the kind keeps `KIND_CAP`,
 * so a check already taken still compares with its second form.
 */
export const MEANING_CAP: Readonly<Record<string, number>> = { gist: 10, pick: 5, reply: 1 };

export const capsFor = (bank: readonly PracticeItem[]): Readonly<Record<string, number>> => (bank.some((item) => item.kind === "spot") ? KIND_CAP : MEANING_CAP);

export const CHECK_SIZE = 10;
export const FORMS = ["before", "after"] as const;
export type CheckForm = (typeof FORMS)[number];

/** The layout seed per form: fixed, so a form looks the same to everybody and every time. */
const SEED: Record<CheckForm, number> = { before: 0x2026_1213, after: 0x2026_0110 };

export type CheckForms = Record<CheckForm, PlayItem[]>;

/** A stable, well-mixed number per id, so a form does not take the first scene's lines first. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  // A final mix: FNV alone kept ids that differ only in their last digits
  // close together, and one form took four questions of one scene.
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

const sceneOf = (item: PracticeItem): string | undefined => (item.source.kind === "situation" ? item.source.scene : "scene" in item ? (item as { scene?: string }).scene : undefined);

/**
 * The two forms for the situations of one sector, or null when its bank
 * cannot fill two parallel forms of `CHECK_SIZE`.
 */
export function checkForms(
  bank: readonly PracticeItem[],
  scenes: ReadonlySet<string>,
  {
    size = CHECK_SIZE,
    caps = KIND_CAP,
    practised,
  }: { size?: number; caps?: Readonly<Record<string, number>>; practised?: ReadonlySet<string> } = {},
): CheckForms | null {
  // The kinds asked are the kinds capped: a sector check asks `KIND_CAP`'s
  // three, a band's exit form (`lib/course/bands.ts`) the kinds of one skill.
  const checkKinds = new Set(Object.keys(caps));
  const byKind = new Map<string, PlayItem[]>();
  for (const item of bank) {
    const scene = sceneOf(item);
    if (!scene || !scenes.has(scene) || !checkKinds.has(item.kind) || !(caps[item.kind]! > 0) || !isPlayable(item)) continue;
    byKind.set(item.kind, [...(byKind.get(item.kind) ?? []), item]);
  }
  // Questions practice does not ask come first: holding one out costs
  // practice nothing and leaves its balance as it is.
  const spareFirst = (item: PracticeItem) => (practised?.has(item.id) ? 1 : 0);
  for (const list of byKind.values()) list.sort((a, b) => spareFirst(a) - spareFirst(b) || hash(a.id) - hash(b.id) || a.id.localeCompare(b.id));
  const kinds = [...byKind.keys()].sort();
  const cursor = new Map(kinds.map((k) => [k, 0]));
  const used = new Set<string>();
  const perKind = new Map<string, number>();
  const before: PlayItem[] = [];
  const after: PlayItem[] = [];

  /** The next item of a kind whose line neither form has asked yet. */
  const next = (kind: string): PlayItem | undefined => {
    const list = byKind.get(kind)!;
    for (let i = cursor.get(kind)!; i < list.length; i++) {
      const subject = subjectOf(list[i]!);
      if (used.has(subject)) continue;
      cursor.set(kind, i + 1);
      used.add(subject);
      return list[i];
    }
    cursor.set(kind, list.length);
    return undefined;
  };

  // Round robin over the kinds, one PAIR per kind per round: the kinds stay
  // spread, and the two forms stay matched question by question.
  let progress = true;
  while (before.length < size && progress) {
    progress = false;
    for (const kind of kinds) {
      if (before.length >= size) break;
      if ((perKind.get(kind) ?? 0) >= (caps[kind] ?? 0)) continue;
      const a = next(kind);
      if (!a) continue;
      const b = next(kind);
      if (!b) {
        used.delete(subjectOf(a)); // an unpaired question would unbalance the forms
        continue;
      }
      before.push(a);
      after.push(b);
      perKind.set(kind, (perKind.get(kind) ?? 0) + 1);
      progress = true;
    }
  }
  if (before.length < size) return null;
  return {
    before: before.map((item, i) => laidOut(item, SEED.before, i)),
    after: after.map((item, i) => laidOut(item, SEED.after, i)),
  };
}

/** Every id either form asks, for `published.ts` to hold out of practice. */
export function heldOut(forms: Iterable<CheckForms>): Set<string> {
  const ids = new Set<string>();
  for (const f of forms) for (const form of FORMS) for (const item of f[form]) ids.add(item.id);
  return ids;
}

export type CheckResult = { right: number; total: number; correct: boolean[] };

/**
 * Marks a form. `picks` are the indexes tapped, in the form's order; a
 * missing or impossible pick is wrong, never skipped, so a score is always
 * out of the whole form.
 */
export function markCheck(items: readonly PlayItem[], picks: readonly unknown[]): CheckResult {
  const correct = items.map((item, i) => isOption(item, picks[i]) && picks[i] === answerOf(item));
  return { right: correct.filter(Boolean).length, total: items.length, correct };
}

export function isCheckForm(value: unknown): value is CheckForm {
  return typeof value === "string" && (FORMS as readonly string[]).includes(value);
}
