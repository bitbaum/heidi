import type { Profile } from "../profile/profile.ts";
import type { Portrait } from "../warmup/run.ts";
import type { SituationProgress, SituationState } from "./progress.ts";

/**
 * Which situation comes next, and the order of the list.
 *
 * ONE recommendation, with its reason as a closed id the dictionaries render
 * (`situationRun.why`). The end of a sitting used to offer "another round" of
 * the same thing; the end of a run names the next situation and says why it
 * is that one, and the list of situations marks the same one.
 *
 * WHAT IT READS, and nothing else: what the learner said they need it for
 * (`Profile.reasons`, `Profile.situations`), where the warm-up found the going
 * hard (`Portrait.startAt`) and easy (`Portrait.followed`), and how far each
 * situation is (`SituationProgress`). No popularity, no guess about the
 * person.
 *
 * Pure. The order of `progress` is the order of the packs, and is the
 * tie-break everywhere, so the same learner sees the same answer twice.
 */

export type NextReason =
  /** You began this one and have lines left in it. */
  | "started"
  /** You followed all of it, and it is time to hear it again. */
  | "due"
  /** The warm-up showed this is where the going gets hard for you. */
  | "warmup"
  /** You picked this situation yourself. */
  | "chosen"
  /** It serves what you said you are learning for. */
  | "reason"
  /** It is next to the situations you are in: the same place, the same people. */
  | "domain"
  /** The next one you have not opened. */
  | "any";

export const NEXT_REASONS: readonly NextReason[] = ["started", "due", "warmup", "chosen", "reason", "domain", "any"];

export type NextSituation = { scene: string; why: NextReason; state: SituationState };

/** `start`: where they said they start (`startLevelOf`); a new situation under it is offered after the others. */
export type NextProfile = Pick<Profile, "reasons" | "situations"> & { start?: 1 | 2 | 3 };

/** What the warm-up found: the whole portrait, or the two fields of it this reads. */
export type WarmupResult = Pick<Portrait, "followed" | "startAt">;

type Yours = { ids: string[]; by: "chosen" | "reason" | null };

/**
 * The learner's own situations: the ones they picked, in the order they
 * picked them; or, when they picked none, every one that serves a reason
 * they gave.
 */
export function yoursOf(profile: NextProfile | null, progress: readonly SituationProgress[]): Yours {
  const known = new Set(progress.map((p) => p.scene));
  const chosen = [...new Set(profile?.situations ?? [])].filter((id) => known.has(id));
  if (chosen.length > 0) return { ids: chosen, by: "chosen" };
  const reasons = profile?.reasons ?? [];
  if (reasons.length === 0) return { ids: [], by: null };
  return { ids: progress.filter((p) => p.reasons.some((reason) => reasons.includes(reason))).map((p) => p.scene), by: "reason" };
}

/**
 * The one situation to do next, or null when every situation is followed and
 * none is due — which is a real answer, and the screen says so.
 *
 * `after` is the situation just finished: never recommended back, so the end
 * of a run always hands on.
 *
 * The order: finish what you began before opening something new; hear again
 * what is due before that fades; then the new situation the warm-up pointed
 * at, then your own, then the ones beside them, then any.
 */
export function nextSituation(
  profile: NextProfile | null,
  progress: readonly SituationProgress[],
  warmup: WarmupResult | null,
  { after }: { after?: string } = {},
): NextSituation | null {
  const open = progress.filter((p) => p.scene !== after);
  const yours = yoursOf(profile, progress);
  const mine = yours.ids.map((id) => open.find((p) => p.scene === id)).filter((p): p is SituationProgress => p !== undefined);
  const pick = (from: readonly SituationProgress[], state: SituationState, why: NextReason): NextSituation | null => {
    const found = from.find((p) => p.state === state);
    return found ? { scene: found.scene, why, state } : null;
  };
  // Among new situations, one that neither the warm-up nor what they said has shown to be easy.
  const fresh = (from: readonly SituationProgress[]) => {
    const shown = new Set(warmup?.followed ?? []);
    const start = profile?.start ?? 1;
    const easy = (p: SituationProgress) => shown.has(p.scene) || (p.level !== undefined && p.level < start);
    const novel = from.filter((p) => p.state === "new");
    return novel.find((p) => !easy(p)) ?? novel[0];
  };

  const startAt = warmup?.startAt;
  const pointed =
    startAt && (yours.by !== "chosen" || yours.ids.includes(startAt))
      ? // Not yet followed — which is NOT the same as untouched: the warm-up's own
        // answers are in the ledger, so the scene it points at has always been
        // asked about once and reads "started", never "new".
        open.find((p) => p.scene === startAt && (p.state === "new" || p.state === "started"))
      : undefined;

  const ownNew = fresh(mine);
  const domains = new Set([...mine.map((p) => p.domain), ...progress.filter((p) => p.scene === after).map((p) => p.domain)]);
  const nearNew = fresh(open.filter((p) => domains.has(p.domain)));
  const anyNew = fresh(open);

  return (
    pick(mine, "started", "started") ??
    pick(mine, "due", "due") ??
    (pointed ? { scene: pointed.scene, why: "warmup" as const, state: pointed.state } : null) ??
    (ownNew && yours.by ? { scene: ownNew.scene, why: yours.by, state: ownNew.state } : null) ??
    pick(open, "started", "started") ??
    pick(open, "due", "due") ??
    (nearNew ? { scene: nearNew.scene, why: "domain" as const, state: nearNew.state } : null) ??
    (anyNew ? { scene: anyNew.scene, why: "any" as const, state: anyNew.state } : null)
  );
}

/**
 * Where a situation stands in the list.
 *
 * `yours` — picked by the learner, or serving their reason.
 * `near`  — not theirs, in a domain that holds one of theirs: the same
 *           workplace, the same corridor.
 * `rest`  — everything else. All of it stays open to everybody.
 */
export type SituationGroup = "yours" | "near" | "rest";

export const SITUATION_GROUPS: readonly SituationGroup[] = ["yours", "near", "rest"];

export type ListedSituation = SituationProgress & {
  group: SituationGroup;
  /** Why this is the one recommended next; set on at most one entry. */
  next?: NextReason;
};

/**
 * The list of situations: yours first, then the ones beside them, then the
 * rest — each with its state, and the recommended one marked.
 *
 * Within a group the order is the learner's own (for picked situations) or
 * the packs'. It is NOT re-sorted by state: a list that reshuffles every time
 * a line is answered cannot be learned, and the recommendation already says
 * where to go.
 */
export function orderSituations(
  profile: NextProfile | null,
  progress: readonly SituationProgress[],
  warmup: WarmupResult | null,
): ListedSituation[] {
  const yours = yoursOf(profile, progress);
  const own = new Set(yours.ids);
  const byId = new Map(progress.map((p) => [p.scene, p]));
  const domains = new Set(yours.ids.map((id) => byId.get(id)!.domain));
  const next = nextSituation(profile, progress, warmup);

  const listed = (p: SituationProgress, group: SituationGroup): ListedSituation => ({
    ...p,
    group,
    ...(next?.scene === p.scene ? { next: next.why } : {}),
  });
  const others = progress.filter((p) => !own.has(p.scene));
  return [
    ...yours.ids.map((id) => listed(byId.get(id)!, "yours")),
    ...others.filter((p) => domains.has(p.domain)).map((p) => listed(p, "near")),
    ...others.filter((p) => !domains.has(p.domain)).map((p) => listed(p, "rest")),
  ];
}

/**
 * The few of a learner's own situations a SHORT list shows (the practice page,
 * Mein Bereich): where they are in them, not all of them.
 *
 * With a reason given, "yours" is every situation that serves it — fourteen
 * for somebody in care — and the short list printed all fourteen above the
 * rest of the page. It shows `size` of them in the learner's order, starting
 * at the first one not yet followed, so finished ones drop off the front as
 * the learner moves on and the list is never reshuffled; the one recommended
 * next is always among them. The full list is one link away.
 */
export function previewOf(yours: readonly ListedSituation[], size: number): ListedSituation[] {
  if (yours.length <= size) return [...yours];
  const first = Math.max(0, yours.findIndex((s) => s.state !== "followed"));
  const start = Math.min(first, yours.length - size);
  const window = yours.slice(start, start + size);
  const next = yours.find((s) => s.next);
  if (!next || window.includes(next)) return window;
  return [...window.slice(0, size - 1), next].sort((a, b) => yours.indexOf(a) - yours.indexOf(b));
}

/** How many of a learner's own situations a short list shows. */
export const PREVIEW_SIZE = 5;
