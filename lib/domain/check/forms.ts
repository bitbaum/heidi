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

/** The kinds a guided run asks a heard line with (`AUTHORED_FOLLOW` and claims in `situations/scene.ts`). */
const FOLLOW_KINDS = new Set<string>(["gist", "clock", "verify"]);

/**
 * The kinds a check asks: the word in a sentence (pick), the German word in
 * a Zurich line (spot), and «Stimmt das?» about what a line means (verify).
 * Words, forms and meaning; all three have more questions that meet the
 * standard than one check needs.
 *
 * NOT «what is meant?», «which reply fits?» or the clock: the whole course
 * has 17, 10 and 30 of them that meet the standard (2026-12-13). Holding ten
 * gist questions out left seven in practice, and those no longer met the
 * standard as a kind (the "least like the line" reader at 43% against 25%).
 * The clock questions are each a line's only question in its guided run.
 */
const CHECK_KINDS = new Set<string>(["pick", "spot", "verify"]);

export const CHECK_SIZE = 10;
/**
 * At most this many questions of one kind per form, half of it. Without a
 * cap the kinds that run out first left the end of the form to whichever had
 * most (three near-identical clock questions in care, all ten «true or
 * false?» in hospitals, 2026-12-13), and ten true-or-false questions measure
 * guessing. Five, not four: «everyday» has one claim pair it may hold out
 * (the rest are a line's last question or carry «mir»/«si»), and fills ten
 * only with five «which word fits?».
 * A sector whose bank cannot fill a form this way has no check yet.
 */
export const MAX_PER_KIND = 5;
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
    maxPerKind = MAX_PER_KIND,
    practised,
    keep,
  }: { size?: number; maxPerKind?: number; practised?: ReadonlySet<string>; keep?: (item: PracticeItem) => boolean } = {},
): CheckForms | null {
  // A line stays asked in its guided run only if another question still
  // asks it once the check's is held out (2026-12-13: taking the only
  // question of a restaurant line left that line read-only). The run asks a
  // heard line with its gist/clock question or its «Stimmt das?» claim
  // (`situations/scene.ts`), so those are counted apart: a claim is held out
  // only beside another claim, any of them only beside another of them.
  const follow = new Map<string, number>();
  const claims = new Map<string, number>();
  for (const item of bank) {
    if (!FOLLOW_KINDS.has(item.kind)) continue;
    const line = subjectOf(item);
    follow.set(line, (follow.get(line) ?? 0) + 1);
    if (item.kind === "verify") claims.set(line, (claims.get(line) ?? 0) + 1);
  }
  const spare = (item: PracticeItem): boolean => {
    if (!FOLLOW_KINDS.has(item.kind)) return true;
    const line = subjectOf(item);
    return (follow.get(line) ?? 0) >= 2;
  };
  const byKind = new Map<string, PlayItem[]>();
  for (const item of bank) {
    const scene = sceneOf(item);
    if (!scene || !scenes.has(scene) || !CHECK_KINDS.has(item.kind) || !isPlayable(item)) continue;
    if (!spare(item) || keep?.(item)) continue;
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
      if ((perKind.get(kind) ?? 0) >= maxPerKind) continue;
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
