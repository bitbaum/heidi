import { COURSE, VARIETY } from "../../variety/active.ts";
import { SITUATIONS } from "../../situations/active.ts";
import { inCourse, packItems } from "./generate.ts";
import type { PracticeItem } from "./types.ts";
import { meetingStandard, standardBank } from "../questions/bank.ts";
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
export const PACK_ITEMS: readonly PracticeItem[] = inCourse(COURSE, packItems(VARIETY, SITUATIONS, COURSE.entry));

/**
 * The questions that are ASKED: those of `PACK_ITEMS` that meet the
 * standard (`questions/standard.ts`, 2026-12-03) — each alone, and kind by
 * kind against readers who know no Zurich German (`standardBank`).
 *
 * `PACK_ITEMS` stays the whole set because ids live on in learners' ledgers,
 * the warm-up ladder names its rungs, and the glosses are keyed to what the
 * pack says: a question the standard no longer asks is still a question a
 * learner once answered. Everything that CHOOSES what to ask — a sitting, a
 * run, a reading, a game — draws from this.
 */
export const ASKED_ITEMS: readonly PracticeItem[] = standardBank(PACK_ITEMS);

/**
 * The productive choices («Which is the Zurich German word for "Tüte"?»),
 * outside the bank: a sitting seats one only when a word's rung asks for it
 * (`ladder.ts`). Held to the same standard as every asked question.
 */
export const SAY_ITEMS: readonly PracticeItem[] = meetingStandard(
  inCourse(COURSE, sayItems(VARIETY, SITUATIONS.flatMap((d) => d.situations.flatMap((scene) => scene.phrases)))),
);
