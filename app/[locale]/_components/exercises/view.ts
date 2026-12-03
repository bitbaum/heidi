import type { PracticeItem } from "@/lib/domain/practice/types";
import type { AnswerMode } from "@/lib/domain/practice/stats";

/**
 * What every exercise view is handed, and the only thing it may report back.
 *
 * WHY THE RENDERER SPLIT FOLLOWED THE GENERATOR SPLIT. `kinds/` made adding a
 * kind one module on the generation side, and the rendering side stayed a
 * 1,100-line component with three `item.kind ===` chains through it: one to
 * choose the prompt, one to choose the answering controls, one in the keyboard
 * handler. The third was the dangerous one — a kind nobody had thought about
 * fell through to the self-marked branch, where Enter means "I knew it", so a
 * single keypress answered a matching grid correctly. That bug shipped in the
 * same commit as the feature.
 *
 * A view now owns its whole question: the prompt, the controls, the keyboard,
 * and the verdict. The session owns what is the same for all of them — which
 * question you are on, what happens when you answer, and the summary at the
 * end. That is the actual seam, and it is why `Card` is now nine lines.
 *
 * THE WORDS ARE NOT PROPS. Every view needs the practice dictionary and some
 * need the grammar section's, the situations' and the chat's; they come from
 * `useExerciseWords()` (`words.tsx`), provided once by the sitting.
 *
 * THE VIEW NEVER SEES THE ITEM'S ID. It reports an outcome and the session
 * decides what that means — recording it, feeding the learner model, requeuing
 * a missed item. A view that could write history would be a view that could
 * write it twice.
 */
export type ExerciseViewProps<T extends PracticeItem = PracticeItem> = {
  item: T;
  /**
   * WHEN THE LEARNER FINDS OUT — and it is the view's business because the
   * view owns its verdict.
   *
   * `now` — the ordinary drill: mark, explain, offer the way on.
   * `later` — a test run. The view shows NO verdict, no colour and no
   *   explanation; choosing an option reports it and the session moves on at
   *   once. The silence is the measurement: feedback after each item changes
   *   what the next item is measuring.
   *
   * Only the single-decision tap kinds are ever asked to honour `later`,
   * because those are the only kinds a test contains — see `mode.ts`. A view
   * that ignores it is therefore not a latent bug, it is a kind that cannot
   * appear in a test.
   */
  reveal: "now" | "later";
  /**
   * Done with this question. `skipped` is a real outcome, not a failure.
   *
   * `chose` is what the learner actually picked, as the string they saw. It
   * exists for the end of a test, where the question is long gone and "you
   * chose `chunnsch`, the answer is `chömed`" is the whole of what makes the
   * results worth reading. Optional because most kinds have nothing single to
   * report — a filled-in grid is not a string.
   *
   * `mode` is how it was answered, when that is not the kind's own
   * (`modeOf`): a translate question built from tiles is tapped, not typed.
   */
  onAnswer: (outcome: "right" | "wrong" | "skipped", chose?: string, mode?: AnswerMode) => void;
  /**
   * A recall answer is also a REVIEW answer: the word carries its own
   * schedule, and practising it without telling the schedule would spend the
   * spacing effect the schedule exists to produce. Only `recall` and `card`
   * call this, and INSTEAD of `onAnswer`, never beside it: the session records
   * a recall answer as the answer, so both would count it twice and skip the
   * next question (`answer-once.test.ts`).
   */
  onRecall: (prompt: string, knew: boolean) => void;
};

export type ExerciseView = (props: ExerciseViewProps) => React.ReactNode;
