import type { Course } from "../../course/registry.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import type { SituationPack } from "../../situations/pack.ts";
import { COURSE, VARIETY } from "../../variety/active.ts";
import { SITUATIONS } from "../../situations/active.ts";
import { inCourse, packItems } from "./generate.ts";
import type { PracticeItem } from "./types.ts";
import { createQuestionStandard, meetingStandard, standardBank } from "../questions/bank.ts";
import { sayItems } from "./kinds/question.ts";

/**
 * The questions the pack can ask, frozen at module load — and the ONLY thing
 * about the pack that a practice page is allowed to see.
 *
 * WHY THIS MODULE EXISTS AT ALL.
 *
 * `display.ts` makes the same argument for the pack itself: a variety pack is
 * authored in one language, some of its fields are English prose meant for
 * whoever maintains it and for the model, and those fields reached readers
 * three separate times before the rule became structural. The practice page
 * needs the pack — it has to generate items from the rules, the grammar
 * examples and the vocabulary — so it would have been the fourth.
 *
 * It does not need a projection of the PACK, though. It needs a projection of
 * the QUESTIONS, which is what this is: `PracticeItem` carries only words of
 * the variety, words of the bridge, closed keys the dictionaries render, and
 * the source ids a page links with. No `reason`, no `cue`, no `note`. The
 * prose-field walk in `display.test.ts` runs over this too, so an item kind
 * that starts carrying an explanation fails the build rather than shipping
 * English to a French reader.
 *
 * The learner's own words are deliberately absent. They live in the browser
 * and are turned into items there; the server has none and this is what it
 * means for it to have none.
 *
 * The situation packs come in here too, and this is the only place that knows
 * about them: `generate.ts` stays pure and takes them as an argument, so a
 * test can build a session out of two invented scenes without the deployment's
 * own packs leaking into the assertion.
 */
export function buildPracticeBank(
  course: Course,
  variety: VarietyPack,
  situations: readonly SituationPack[],
  activeStandard?: Pick<ReturnType<typeof createQuestionStandard>, "standardBank" | "meetingStandard">,
) {
  if (course.pack !== variety.tag) {
    throw new Error(`Course ${course.id} expects ${course.pack}, received ${variety.tag}`);
  }
  const matching = situations.filter((pack) => pack.variety === variety.tag);
  const items: readonly PracticeItem[] = inCourse(course, packItems(variety, matching, course.entry));
  const say = inCourse(course, sayItems(variety, matching.flatMap((pack) => pack.situations.flatMap((scene) => scene.phrases))));
  const standard = activeStandard ?? createQuestionStandard(variety, matching);
  return { items, asked: standard.standardBank(items), say: standard.meetingStandard(say) };
}

const bank = buildPracticeBank(COURSE, VARIETY, SITUATIONS, { standardBank, meetingStandard });

export const PACK_ITEMS = bank.items;
// Keep the full set for historical ledgers.
export const ASKED_ITEMS = bank.asked;
export const SAY_ITEMS = bank.say;
