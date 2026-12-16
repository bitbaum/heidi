import type { Course } from "../../course/registry.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import type { SituationPack } from "../../situations/pack.ts";
import { COURSE, VARIETY } from "../../variety/active.ts";
import { SITUATIONS } from "../../situations/active.ts";
import { inCourse, packItems } from "./generate.ts";
import type { PracticeItem } from "./types.ts";
import { askedAlone, createQuestionStandard, meetingStandard, meetsAlone, standardBank } from "../questions/bank.ts";
import { sayItems } from "./kinds/question.ts";
import { checkForms, heldOut, type CheckForms } from "../check/forms.ts";
import { listeningCandidates, listeningForms, listeningLineKeys, type ListeningForms } from "../check/listening.ts";
import { holdListeningLines } from "../check/held.ts";
import { DOMAINS } from "../../situations/display.ts";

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

/**
 * The before-and-after check of each sector that can fill one
 * (`check/forms.ts`), drawn from the questions that meet the standard. Its
 * questions are then held out of everything that asks: a question practised
 * is an answer remembered, and the check would measure the key.
 */
// Everything that meets the standard on its own and may be asked alone: more
// than practice asks (the balance keeps 50 of 825 «find the German word»),
// so the check can take questions practice never shows (`check/forms.ts`).
const CHECK_POOL = bank.items.filter((item) => meetsAlone(item) && askedAlone(item));
const PRACTISED = new Set(bank.asked.map((item) => item.id));
export const CHECKS: ReadonlyMap<string, CheckForms> = new Map(
  SITUATIONS.flatMap((domain) => {
    const forms = checkForms(CHECK_POOL, new Set(domain.situations.map((s) => s.id)), { practised: PRACTISED });
    return forms ? [[domain.id, forms] as const] : [];
  }),
);
const HELD_OUT = heldOut(CHECKS.values());

/**
 * The listening check of each sector that can fill two sets (`check/listening.ts`):
 * heard lines with a fair three-way «What is meant?». Their meaning question
 * is then asked nowhere else (`check/held.ts`). Whether a set can be HEARD
 * depends on recordings, which are read at request time, not here.
 */
export const LISTENING: ReadonlyMap<string, ListeningForms> = new Map(
  DOMAINS.flatMap((domain) => {
    const forms = listeningForms(listeningCandidates(domain.scenes));
    return forms ? [[domain.id, forms] as const] : [];
  }),
);
holdListeningLines(listeningLineKeys(LISTENING.values()));

// What practice and play ask: the standard bank, less the check's questions.
export const ASKED_ITEMS = bank.asked.filter((item) => !HELD_OUT.has(item.id));
export const SAY_ITEMS = bank.say;
