"use client";

import { useContext, useState } from "react";
import type { PracticeItem } from "@/lib/domain/practice/types";
import type { AnswerMode } from "@/lib/domain/practice/stats";
import { presentedIn } from "@/lib/domain/practice/present";
import { VIEWS } from "./registry";
import { ASK_TEXT } from "./chrome";
import { useExerciseWords } from "./words";
import { readModelView, readStatsView } from "../sync/sync-stores";
import { AskedWay } from "./asked-way";
import { AnswerHow } from "./answer-how";
import { wayFor } from "@/lib/domain/practice/ladder";
import { difficultyOf } from "@/lib/domain/mastery/difficulty";

/**
 * One question, framed — whichever kind it is and whichever sitting it is in.
 *
 * WHY IT MOVED OUT OF THE PRACTICE SESSION. The test run asks the same
 * questions in the same frame and differs only in when the answer appears, so
 * the alternative was a second copy of "look up the view, pick the `ask` line,
 * key it by id". Three small things, all of which have already been a bug
 * once: the view lookup was a switch that silently mishandled a new kind, the
 * `ask` line was a chain that fell through, and the missing `key` made a view
 * arrive with the previous question's answer already revealed.
 *
 * So both sittings render this, and neither can drift from the other. What
 * they differ on is one prop.
 */
export function QuestionCard({
  item,
  reveal,
  onAnswer,
  onRecall,
}: {
  item: PracticeItem;
  reveal: "now" | "later";
  /**
   * `chose` is what the learner picked or wrote, as text, when the view knows
   * it; `ms` is how long the question was on screen before it was answered —
   * both for the answer's record (`stats.ts`); `mode` is how it was answered,
   * when the view knows better than the kind (tiles on a typed question).
   */
  onAnswer: (id: string, outcome: "right" | "wrong" | "skipped", chose?: string, ms?: number, mode?: AnswerMode) => void;
  onRecall: (id: string, prompt: string, knew: boolean) => void;
}) {
  const { t } = useExerciseWords();
  const View = VIEWS[item.kind];
  // A fresh layout in each sitting (`present.ts`, `presentedIn`): options,
  // banks and matching columns move between sittings, so a returning question is answered by
  // what it says, not where the answer sat last time.
  const [shown] = useState(() => presentedIn(item));
  // When the question appeared, for how long the answer took. Once, on mount:
  // the card is keyed by question, so a new question is a new clock.
  const [shownAt] = useState(() => Date.now());

  // Read once, when the card is first shown: marking it writes the word's
  // trace, and the line above the card must not change under the answer.
  const [newWord] = useState(
    () =>
      item.kind === "card" &&
      item.source.kind === "word" &&
      (readModelView().words[item.source.word]?.asked ?? 0) === 0,
  );

  /**
   * HOW HARD THIS QUESTION IS, answered the way it is asked (G, 2026-12-06:
   * "It would also be nice if it showed the difficulty of each question").
   * The level is computed, never authored (`difficulty.ts`, `docs/difficulty.md`):
   * the sitting's way (`AskedWay`), a run's (`AnswerHow`), else Heidi's from
   * the record, read once as the card mounts.
   */
  const asked = useContext(AskedWay);
  const around = useContext(AnswerHow);
  const [ownWay] = useState(() => wayFor(item, readStatsView()));
  const way = asked ?? (item.kind === "translate" && around ? around.how : ownWay);
  const tier = difficultyOf(item, way);

  const ask =
    item.kind === "pair"
      ? item.variety === "target"
        ? t.ask.pairTarget
        : t.ask.pairBridge
      : // «Do you still know this one?» is a question about a word met before.
        newWord
        ? t.ask.cardNew
        : // A cognate is asked from German: which Zurich word says this.
          item.kind === "meaning" && item.german
          ? t.ask.meaningFromGerman
          : // A word shown without a sentence has no "here" to mean something in.
            item.kind === "meaning" && item.said === item.focus
            ? t.ask.meaningAlone
            : t.ask[item.kind];

  return (
    <div data-question>
      {/* No box: during an exercise the question is the screen. What is asked
          is one small line — a sentence in sentence case, which fits a phone
          where the wide capitals of a label ran to two lines — and the words
          asked about are the one large thing. */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className={`${ASK_TEXT} min-w-0`}>{ask}</p>
        {/* One quiet chip, translated; the one primary button stays the answer's. */}
        <span
          data-difficulty={tier}
          aria-label={`${t.levelBadge.label}: ${t.levelBadge[tier]}`}
          className={`shrink-0 rounded-control border px-2 py-0.5 font-mono text-caption uppercase tracking-caps ${
            tier === "hard" ? "border-fg-primary text-fg-primary" : tier === "medium" ? "border-border-strong text-fg-secondary" : "border-border-subtle text-fg-muted"
          }`}
        >
          {t.levelBadge[tier]}
        </span>
      </div>

      {/* Keyed by id so a view's state cannot outlive its question: without
          it, React reuses the instance when two consecutive items share a
          kind, and the second arrives with the first one's answer already
          revealed. */}
      <View
        key={item.id}
        item={shown}
        reveal={reveal}
        onAnswer={(outcome, chose, mode) => onAnswer(item.id, outcome, chose, Date.now() - shownAt, mode)}
        onRecall={(prompt, knew) => onRecall(item.id, prompt, knew)}
      />
    </div>
  );
}
