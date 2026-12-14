import type { LearnerModel } from "../practice/model.ts";
import { strengthOf, type Standing } from "../practice/situation-strength.ts";
import { sumModels } from "../progress/sync.ts";

/**
 * What a team lead sees — and, as importantly, what they do not.
 *
 * A TEAM is a study group whose members may each choose to show the lead how
 * far they are in each situation of the team's focus (the care situations, for
 * a care home). The choice is per member and per team, off until they make it,
 * and revocable; see `group_members.shares_progress`.
 *
 * WHAT IS SHOWN: per situation, the same standing the member sees on their own
 * page (new / met / steady / sure) and how many lines hold. WHAT IS NOT: which
 * lines, which answers, anything they got wrong. A lead needs to know who is
 * ready for the night shift's handover, not what somebody misheard on Tuesday.
 *
 * A member who shares but has not switched sync on has nothing on the server
 * to show, and is listed as such rather than as "new" everywhere — "we cannot
 * see it" and "they have not started" are different facts.
 */

export type MemberInput = {
  actorId: string;
  displayName: string;
  shares: boolean;
  /** Every synced device's model; empty when sync is off. */
  models: readonly LearnerModel[];
  certificates: number;
  /** The check's first sitting of each form, per sector; empty for a member who does not share. */
  checks?: readonly { domain: string; form: "before" | "after"; score: number; total: number }[];
};

/** A member's two check scores in the team's focus; null where that form was not sat. */
export type CheckPair = { before: number | null; after: number | null; total: number | null };

export type MemberRow =
  | { actorId: string; displayName: string; state: "private" }
  | { actorId: string; displayName: string; state: "no-sync" }
  | {
      actorId: string;
      displayName: string;
      state: "shared";
      scenes: { scene: string; standing: Standing; held: number; askable: number }[];
      /** Situations at "sure" in the focus. */
      ready: number;
      certificates: number;
      check: CheckPair;
    };

export function teamOverview(
  members: readonly MemberInput[],
  focus: readonly string[],
  askable: ReadonlyMap<string, ReadonlySet<number>>,
  /** The focus's sector, whose check is shown. */
  domain?: string,
): MemberRow[] {
  return members.map((m): MemberRow => {
    if (!m.shares) return { actorId: m.actorId, displayName: m.displayName, state: "private" };
    if (m.models.length === 0) return { actorId: m.actorId, displayName: m.displayName, state: "no-sync" };
    const model = sumModels(m.models);
    const scenes = focus.map((scene) => {
      const s = strengthOf(scene, model, askable.get(scene) ?? new Set());
      return { scene, standing: s.standing, held: s.held, askable: s.askable };
    });
    return {
      actorId: m.actorId,
      displayName: m.displayName,
      state: "shared",
      scenes,
      ready: scenes.filter((s) => s.standing === "sure").length,
      certificates: m.certificates,
      check: pairOf(m.checks ?? [], domain),
    };
  });
}

function pairOf(checks: NonNullable<MemberInput["checks"]>, domain: string | undefined): CheckPair {
  const of = (form: "before" | "after") => checks.find((c) => c.domain === domain && c.form === form);
  const before = of("before");
  const after = of("after");
  return { before: before?.score ?? null, after: after?.score ?? null, total: (before ?? after)?.total ?? null };
}

/**
 * The team's check, for the lead and the end report: the average before,
 * the average after, and, the number that says something, the average
 * CHANGE of those who sat both. Every figure carries the count it is made of,
 * and none is given for fewer than `MIN_FOR_AVERAGE` people: with two, an
 * average is just two people's scores, readable by anybody who knows who sat.
 */
export const MIN_FOR_AVERAGE = 3;

export type TeamCheck = {
  before: { mean: number; n: number } | null;
  after: { mean: number; n: number } | null;
  change: { mean: number; n: number } | null;
  total: number | null;
};

export function teamCheck(rows: readonly MemberRow[]): TeamCheck {
  const pairs = rows.flatMap((r) => (r.state === "shared" ? [r.check] : []));
  const mean = (xs: number[]) => (xs.length >= MIN_FOR_AVERAGE ? { mean: Math.round((10 * xs.reduce((a, b) => a + b, 0)) / xs.length) / 10, n: xs.length } : null);
  const both = pairs.filter((p) => p.before !== null && p.after !== null);
  return {
    before: mean(pairs.flatMap((p) => (p.before === null ? [] : [p.before]))),
    after: mean(pairs.flatMap((p) => (p.after === null ? [] : [p.after]))),
    change: mean(both.map((p) => p.after! - p.before!)),
    total: pairs.find((p) => p.total !== null)?.total ?? null,
  };
}

/**
 * Per situation of the focus, how many sharing members stand where: the
 * report's table. Counts only, and none below `MIN_FOR_AVERAGE` sharing
 * members (null): the report is a document that travels, and in a team of two
 * a count is a person.
 */
export function teamScenes(rows: readonly MemberRow[]): { scene: string; counts: Record<Standing, number> }[] | null {
  const shared = rows.flatMap((r) => (r.state === "shared" ? [r] : []));
  if (shared.length < MIN_FOR_AVERAGE) return null;
  const scenes = shared[0]!.scenes.map((s) => s.scene);
  return scenes.map((scene) => {
    const counts: Record<Standing, number> = { new: 0, met: 0, steady: 0, sure: 0 };
    for (const r of shared) {
      const s = r.scenes.find((x) => x.scene === scene);
      if (s) counts[s.standing] += 1;
    }
    return { scene, counts };
  });
}
