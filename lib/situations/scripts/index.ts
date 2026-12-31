import type { SituationPack } from "../pack.ts";
import type { VarietyTag } from "../../variety/pack.ts";
import type { ReplyTemplate } from "../../domain/practice/templates/template.ts";
import { packsOf, repliesOf, type CourseScripts } from "./script.ts";
import { DE_CH_SCRIPTS } from "./de-ch/index.ts";
import { EN_SCRIPTS } from "./en/index.ts";
import { FR_CH_SCRIPTS } from "./fr-ch/index.ts";
import { GSW_ZH_SCRIPTS } from "./gsw-zh/index.ts";
import { IT_CH_SCRIPTS } from "./it-ch/index.ts";
import { RM_SCRIPTS } from "./rm/index.ts";

/** Every course's lines for the shared moments. A new course is one more entry. */
const COURSE_SCRIPTS: readonly CourseScripts[] = [GSW_ZH_SCRIPTS, DE_CH_SCRIPTS, FR_CH_SCRIPTS, IT_CH_SCRIPTS, RM_SCRIPTS, EN_SCRIPTS];

export const SCRIPT_PACKS: readonly SituationPack[] = COURSE_SCRIPTS.flatMap(packsOf);

const REPLIES: ReadonlyMap<VarietyTag, readonly ReplyTemplate[]> = new Map(COURSE_SCRIPTS.map((course) => [course.variety, repliesOf(course)]));

export function scriptReplies(tag: VarietyTag): readonly ReplyTemplate[] {
  return REPLIES.get(tag) ?? [];
}

export function scriptScenes(tag: VarietyTag): ReadonlySet<string> {
  return new Set(COURSE_SCRIPTS.filter((c) => c.variety === tag).flatMap((c) => c.scripts.map((s) => s.id)));
}
