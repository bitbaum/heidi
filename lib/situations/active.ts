import { VARIETY } from "../variety/active.ts";
import type { DomainId, SituationPack } from "./pack.ts";
import { CARE } from "./packs/gsw-zh-care.ts";
import { EVERYDAY } from "./packs/gsw-zh-everyday.ts";
import { HOSPITAL } from "./packs/gsw-zh-hospital.ts";
import { MOVING } from "./packs/gsw-zh-moving.ts";
import { SCHOOL } from "./packs/gsw-zh-school.ts";
import { WORK } from "./packs/gsw-zh-work.ts";
import { DE_CH_SITUATIONS } from "./packs/de-ch.ts";
import { IT_CH_SITUATIONS } from "./packs/it-ch.ts";
import { FR_CH_SITUATIONS } from "./packs/fr-ch.ts";
import { EN_SITUATIONS } from "./packs/en.ts";
import { RM_SITUATIONS } from "./packs/rm-first-steps.ts";
import { SCRIPT_PACKS } from "./scripts/index.ts";

/**
 * The domain packs this build carries — the situations seam.
 *
 * `variety/active.ts` says WHICH LANGUAGE this deployment teaches and there is
 * exactly one. This says WHICH SITUATIONS it has lines for, and there may be
 * several: one Heidi serves a care assistant, a relocating doctor and somebody
 * who just moved into a shared flat, and they are not three deployments.
 *
 * THE FILTER IS THE POINT. A pack declares the variety it is written in, and
 * only packs matching the taught variety are served. Without it, a Lesya build
 * that inherited this folder would offer a Ukrainian learner ten sentences of
 * Zurich German under a heading saying "at work" — fluent, plausible, and in
 * the wrong language, which is §2's failure mode with the packaging changed.
 *
 * The filter runs at module load rather than at each call, so the cost is paid
 * once and the answer cannot differ between two callers.
 */
/**
 * `EVERYDAY` first, and the order is what the index page renders in.
 *
 * Most people who open this product are not carers. They are in a shop, on a
 * tram, in a stairwell — and putting an occupational pack above the one that
 * applies to everybody would make the section look like it was built for
 * somebody else.
 */
/** Every pack the repo carries, in every variety: what a course catalogue counts. */
/** A course that already has a heading («Care») gets the shared moments of that heading under it, not a second one of the same name. */
function joined(packs: readonly SituationPack[]): SituationPack[] {
  const out: SituationPack[] = [];
  for (const pack of packs) {
    const at = out.findIndex((other) => other.id === pack.id && other.variety === pack.variety);
    if (at < 0) out.push(pack);
    else out[at] = { ...out[at]!, situations: [...out[at]!.situations, ...pack.situations] };
  }
  return out;
}

export const ALL_SITUATION_PACKS: readonly SituationPack[] = joined([EVERYDAY, CARE, HOSPITAL, WORK, SCHOOL, MOVING, ...DE_CH_SITUATIONS, ...IT_CH_SITUATIONS, ...FR_CH_SITUATIONS, ...RM_SITUATIONS, ...EN_SITUATIONS, ...SCRIPT_PACKS]);
const ALL = ALL_SITUATION_PACKS;

/** The situation packs written in a variety (`pack.variety` is its tag). */
export function situationsFor(variety: { tag: string }): readonly SituationPack[] {
  return ALL.filter((pack) => pack.variety === variety.tag);
}

export const SITUATIONS: readonly SituationPack[] = situationsFor(VARIETY);

/** A domain by id, or undefined — the shape a route needs for its 404. */
export function domain(id: DomainId): SituationPack | undefined {
  return SITUATIONS.find((pack) => pack.id === id);
}

/** One situation, by domain and id. Undefined when either half is unknown. */
export function situation(domainId: DomainId, situationId: string) {
  return domain(domainId)?.situations.find((s) => s.id === situationId);
}
