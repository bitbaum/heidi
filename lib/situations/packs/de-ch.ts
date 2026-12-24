import type { SituationPack } from "../pack.ts";
import { DE_CH_SETTLING_IN } from "./de-ch-settling-in.ts";
import { DE_CH_HEALTH } from "./de-ch-health.ts";
import { DE_CH_HOUSING } from "./de-ch-housing.ts";
import { DE_CH_WORK } from "./de-ch-work.ts";
import { DE_CH_FAMILY } from "./de-ch-family.ts";
import { DE_CH_CARE } from "./de-ch-care.ts";
import { DE_CH_HOSPITAL } from "./de-ch-hospital.ts";

export { DE_CH_TAG } from "./de-ch-lines.ts";

/**
 * Swiss Standard German situations (A09): scenes from the fide
 * fields and the sectors organisations work in (care first), WRITTEN FOR THIS COURSE for a learner with no German
 * (`de-ch-lines.ts` says how). They replaced, on 2026-12-16, the scaffold
 * that served the Zurich course's Standard German bridge lines here: those
 * were meanings of dialect lines, and read as lines to learn from zero they
 * started at the wrong place (a Zurich coffee break before the registration
 * office) and taught a German reader's German.
 *
 * One file per domain, in the order a newcomer meets them. A domain or a
 * scene is added by writing its file and listing it here; the guided paths
 * (`variety/packs/de-ch-guided.ts`) only order scene ids.
 */
export const DE_CH_SITUATIONS: readonly SituationPack[] = [DE_CH_SETTLING_IN, DE_CH_HEALTH, DE_CH_HOUSING, DE_CH_WORK, DE_CH_FAMILY, DE_CH_CARE, DE_CH_HOSPITAL];
