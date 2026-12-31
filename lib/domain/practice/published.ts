import type { Course } from "../../course/registry.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import type { SituationPack } from "../../situations/pack.ts";
import { COURSE, VARIETY } from "../../variety/active.ts";
import { SITUATIONS } from "../../situations/active.ts";
import { inCourse, packItems } from "./generate.ts";
import type { PracticeItem } from "./types.ts";
import { createQuestionStandard, standardInScope } from "../questions/bank.ts";
import { sayItems } from "./kinds/question.ts";
import { capsFor, checkForms, heldOut, type CheckForms } from "../check/forms.ts";
import { listeningCandidates, listeningForms, listeningLineKeys, type ListeningForms } from "../check/listening.ts";
import { holdListeningLines } from "../check/held.ts";
import { DOMAINS, domainsOf } from "../../situations/display.ts";
import { inPack } from "../../variety/scope.ts";
import { preparedCourse } from "../../course/prepared.ts";

/**
 * Shared conversations a sector's check may also ask about, where the course's own scenes of that sector are too few to
 * fill two forms: the talk is the sector's, though it stands under another heading (the interview for a care job).
 * A check that its own scenes can fill never looks here, so a course that has one keeps it as it was.
 */
const CHECK_ALSO: Readonly<Record<string, readonly string[]>> = { care: ["interview-care", "patient-arrival", "patient-pain"] };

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


/**
 * A course's whole published bank: its questions, the before-and-after check
 * of each sector, the listening check, and what practice and play ask once
 * the checks' questions are held out. Built inside the pack's scope
 * (`variety/scope.ts`), so the run, the standard and the held lines it fills
 * are that course's own. The module-level exports below are the build's own
 * course's, built at load exactly as before; another course's comes through
 * `courseData` (`course/data.ts`), once, when first asked for.
 */
export type CourseBank = {
  items: readonly PracticeItem[];
  checks: ReadonlyMap<string, CheckForms>;
  listening: ReadonlyMap<string, ListeningForms>;
  asked: readonly PracticeItem[];
  say: readonly PracticeItem[];
};

export function courseBank(course: Course, variety: VarietyPack, situations: readonly SituationPack[]): CourseBank {
  return inPack(variety, () => {
    const bank = buildPracticeBank(course, variety, situations, standardInScope());
    const domains = situations === SITUATIONS && variety === VARIETY ? DOMAINS : domainsOf(variety, situations);
    // Everything that meets the standard on its own and may be asked alone: more
    // than practice asks (the balance keeps 50 of 825 «find the German word»),
    // so the check can take questions practice never shows (`check/forms.ts`).
    const { meetsAlone, askedAlone } = standardInScope();
    const pool = bank.items.filter((item) => meetsAlone(item) && askedAlone(item));
    const practised = new Set(bank.asked.map((item) => item.id));
    /**
     * The before-and-after check of each sector that can fill one
     * (`check/forms.ts`), drawn from the questions that meet the standard. Its
     * questions are then held out of everything that asks: a question practised
     * is an answer remembered, and the check would measure the key.
     */
    const caps = capsFor(pool);
    const checks: ReadonlyMap<string, CheckForms> = new Map(
      situations.flatMap((domain) => {
        const own = domain.situations.map((s) => s.id);
        const forms = checkForms(pool, new Set(own), { practised, caps })
          ?? checkForms(pool, new Set([...own, ...(CHECK_ALSO[domain.id] ?? [])]), { practised, caps });
        return forms ? [[domain.id, forms] as const] : [];
      }),
    );
    const held = heldOut(checks.values());
    /**
     * The listening check of each sector that can fill two sets (`check/listening.ts`):
     * heard lines with a fair three-way «What is meant?». Their meaning question
     * is then asked nowhere else (`check/held.ts`). Whether a set can be HEARD
     * depends on recordings, which are read at request time, not here.
     */
    const listening: ReadonlyMap<string, ListeningForms> = new Map(
      domains.flatMap((domain) => {
        // The sector's own scenes, or with the related ones the reading check draws on too.
        const also = new Set(CHECK_ALSO[domain.id] ?? []);
        const forms = listeningForms(listeningCandidates(domain.scenes))
          ?? listeningForms(listeningCandidates([...domain.scenes, ...domains.flatMap((d) => (d === domain ? [] : d.scenes.filter((s) => also.has(s.id))))]));
        return forms ? [[domain.id, forms] as const] : [];
      }),
    );
    holdListeningLines(listeningLineKeys(listening.values()));
    // What practice and play ask: the standard bank, less the check's questions.
    return { items: bank.items, checks, listening, asked: bank.asked.filter((item) => !held.has(item.id)), say: bank.say };
  });
}

/**
 * The same bank for a page: worked out when the release was built where there
 * is such a file (`course/prepared.ts`), here otherwise. What building it
 * leaves in the pack's scope (the claims chosen, the listening check's lines)
 * is put back with it, for whatever asks the scope afterwards.
 */
export function publishedBank(course: Course, variety: VarietyPack, situations: readonly SituationPack[]): CourseBank {
  const ready = preparedCourse(course.id);
  if (!ready) return courseBank(course, variety, situations);
  inPack(variety, () => {
    standardInScope().takeUp(ready.claims);
    holdListeningLines(listeningLineKeys(ready.bank.listening.values()));
  });
  return ready.bank;
}

const DEFAULT_BANK = publishedBank(COURSE, VARIETY, SITUATIONS);

export const PACK_ITEMS = DEFAULT_BANK.items;
export const CHECKS: ReadonlyMap<string, CheckForms> = DEFAULT_BANK.checks;
export const LISTENING: ReadonlyMap<string, ListeningForms> = DEFAULT_BANK.listening;
export const ASKED_ITEMS = DEFAULT_BANK.asked;
export const SAY_ITEMS = DEFAULT_BANK.say;
