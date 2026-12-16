import { remember, type History } from "./history.ts";
import { scheduleAnswer, type Memory } from "./memory.ts";
import { observe, type LearnerModel } from "./model.ts";
import type { Outcome } from "./resume.ts";
import { tally, NO_STATS, type AnswerMode, type Stats } from "./stats.ts";
import { subjectOf } from "./subject.ts";
import { noteAnswer, NO_EVIDENCE, type Evidence } from "../mastery/evidence.ts";
import { assistOf, type Assist, type Help } from "../mastery/assist.ts";
import { noteRetention } from "../mastery/retention.ts";
import type { PracticeItem } from "./types.ts";

/**
 * One answer, and everything it is written into.
 *
 * This was written out twice, in the practice sitting and in the warm-up, with
 * different rules, and a third time in the test with only the last line. Three
 * components each deciding what an answer means is how a learner ends up with
 * a streak that counts on one screen and not on another. The rules are here
 * now, once, and each screen says which kind of answer it has.
 *
 * WHAT AN ANSWER TOUCHES
 *
 *   history   which questions were seen recently, so the next sitting can
 *             avoid them
 *   model     what this learner gets right and wrong, by area
 *   memory    when each question is due again
 *   streak    that practice happened today (`practised`; the caller records it)
 *   stats     per word or line: how often asked, right, typed, how long, and
 *             the last wrong answer (`stats.ts`)
 *
 * THE RULES, AND WHICH ONE WON WHERE THE SCREENS DISAGREED
 *
 * 1. A TAUGHT answer (a sitting, the warm-up) goes into the history every
 *    time, as it happens: a sitting abandoned half way still counts as asked.
 *
 * 2. The model and the memory hear the FIRST answer to a question only. A
 *    question requeued because it was missed is being relearned; getting it
 *    right a minute after seeing the answer is not the clean retrieval either
 *    mechanism is built on. This was the sitting's rule. The warm-up had none
 *    because it never repeats a line, so the sitting's rule holds for both.
 *
 * 3. The day counts from the first answer, not from the last. The sitting
 *    recorded the streak on every first answer; the warm-up only after its
 *    eighth line, so seven answered lines and a closed tab was a day without
 *    practice. THE SITTING'S RULE WON: history and model already treat a
 *    half-finished run as practice done, and the streak now agrees with them.
 *
 * 4. A MEASURED answer (the test) counts for the day and touches nothing
 *    else. Deliberately kept: the test gives no feedback until its end, and its
 *    questions are a fresh mix each run (`forATest`), so the same question can
 *    come back in a later test. Feeding the model would let the same
 *    twenty answers be counted again on every re-sit, scheduling them in the
 *    memory would mark as "learned" a question nobody has explained yet, and
 *    putting them in the history would take them out of the sitting's pool of
 *    new questions without their ever having been taught.
 *
 * 5. THE STATS hear the first answer to a taught question AND every measured
 *    answer (2026-12-01). They are a record of answers, not a learning signal:
 *    a test answer is the cleanest retrieval there is (no feedback, no hint)
 *    and a re-sit is a real second answer, so «7 Mal gesehen» counts it. What
 *    they do not hear is a requeued question, for rule 2's reason: «richtig» a
 *    minute after being shown the answer is not a right answer.
 *
 * 6. THE MASTERY EVIDENCE hears what the stats hear, for the stats' reason
 *    (DHE-21, `mastery/evidence.ts`): which day had a sitting and whether it
 *    was clean, and the hardest level answered right. A test answered without
 *    a hint is the strongest evidence of a level there is, and a re-sit on
 *    the same day is still one sitting, so it cannot be counted twice.
 *
 * 7. EVERY ANSWER CARRIES ITS HELP (L08, `mastery/assist.ts`): independent,
 *    tapped, hinted or model. The mode says the first two; a screen that
 *    showed a hint or let a model help says so in `how.help`. Only an
 *    independent answer adds to the evidence's independent count, and only
 *    an unaided one raises the hardest level answered right or enters the
 *    trend (G04). A question is FRESH for the trend when its subject had
 *    never been answered on this device before (`stats` before this answer).
 */

export type Ledger = { history: History; model: LearnerModel; memory: Memory; stats?: Stats; evidence?: Evidence };

export type Answer = {
  item: PracticeItem;
  outcome: Outcome;
  /** False for a question that came back in the same sitting because it was missed. */
  first: boolean;
  /**
   * `taught`: answered with feedback, in a sitting or the warm-up.
   * `measured`: answered in a test, which reports only at its end.
   * `probe`: answered in the delayed retention check (`mastery/retention.ts`):
   *   its answer's record and its own series, never the trend or an area.
   */
  kind: "taught" | "measured" | "probe";
  /**
   * HOW it was answered, when the screen knows: chosen or typed, the text
   * picked or written, and how long it took. Left out, the mode is the
   * question kind's own (`modeOf`) and nothing else is recorded.
   */
  how?: { mode?: AnswerMode; given?: string; ms?: number; close?: boolean; help?: Help };
};

/** The help an answer had (`mastery/assist.ts`), from its mode and what the screen reported. */
export function assistFor(answer: Pick<Answer, "item" | "how">): Assist {
  return assistOf(answer.how?.mode ?? modeOf(answer.item), answer.how?.help);
}

/**
 * Chosen, tapped or typed, from the question alone: only `translate` asks the
 * learner to write, and `build` to put tiles in order. A screen that answers a
 * kind another way says so in `how.mode`: a situation run's «Schreiben»
 * switch (typed), or a translate question answered with tiles (tapped).
 */
export function modeOf(item: Pick<PracticeItem, "kind">): AnswerMode {
  return item.kind === "translate" ? "type" : item.kind === "build" ? "tap" : "choose";
}

/** What to write. A field left out is a record this answer does not change. */
export type Recorded = Partial<Ledger> & {
  /** Practice happened today: touch the streak. */
  practised: boolean;
};

export function recordAnswer(
  ledger: Ledger,
  answer: Answer,
  now: Date,
  /** Other questions about the same subject as this one (`siblingsOf`); none by default. */
  siblings: readonly Pick<PracticeItem, "id" | "kind">[] = [],
): Recorded {
  const { item, outcome, first, kind } = answer;
  // The retention check: the subject's record moves to today (so it rests another
  // week before it can be asked again), and the answer goes into its own series.
  if (kind === "probe") {
    const mode = answer.how?.mode ?? modeOf(item);
    return {
      stats: tally(ledger.stats ?? NO_STATS, subjectOf(item), { outcome, mode, given: answer.how?.given, ms: answer.how?.ms }, now),
      evidence: noteRetention(ledger.evidence ?? NO_EVIDENCE, item, { outcome, first, assist: assistFor(answer), mode }, now),
      practised: first,
    };
  }
  const stats =
    first || kind === "measured"
      ? tally(
          ledger.stats ?? NO_STATS,
          subjectOf(item),
          { outcome, mode: answer.how?.mode ?? modeOf(item), given: answer.how?.given, ms: answer.how?.ms },
          now,
        )
      : undefined;
  // What mastery needs and nothing else keeps: the day's sitting, and the hardest level answered right
  // (`mastery/evidence.ts`). First answers only, taught or measured: both are the learner answering.
  const fresh = (ledger.stats?.[subjectOf(item)]?.seen ?? 0) === 0;
  const evidence = first
    ? noteAnswer(ledger.evidence ?? NO_EVIDENCE, item, outcome, answer.how?.mode ?? modeOf(item), now, { assist: assistFor(answer), fresh })
    : undefined;
  if (kind === "measured") return { stats, evidence, practised: first };
  const history = remember(ledger.history, [item.id]);
  if (!first) return { history, practised: false };
  /**
   * THE STAND-IN. A review is asked in another form (`planSession`): the
   * question answered may have no card of its own while a sibling's card is
   * due. Then the answer belongs to that card — the one that has waited
   * longest — and this question gets none, so one subject keeps one schedule
   * instead of growing a new card for every form it was asked in.
   */
  const at = now.getTime();
  const due =
    ledger.memory[item.id] === undefined
      ? siblings
          .filter((s) => s.id !== item.id && ledger.memory[s.id] !== undefined && ledger.memory[s.id]!.due <= at)
          .sort((a, b) => ledger.memory[a.id]!.due - ledger.memory[b.id]!.due)[0]
      : undefined;
  return {
    history,
    stats,
    evidence,
    model: observe(ledger.model, item, outcome),
    // A right answer the learner TYPED is FSRS's «easy»: recalled, not
    // recognised. Tiles are not typing: the words were on the screen.
    // A close answer (`lookalikeVerdict`) is recorded right, and scheduled as FSRS's «hard».
    memory: scheduleAnswer(ledger.memory, due ?? item, outcome, now, { typed: (answer.how?.mode ?? modeOf(item)) === "type", close: answer.how?.close === true }),
    practised: true,
  };
}
