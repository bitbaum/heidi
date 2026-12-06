"use client";

import { useCallback, useContext, useId, useRef, useState } from "react";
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
import { featuresOf, reasonsOf, recordFacts, type Reason, type Tier } from "@/lib/domain/mastery/difficulty";
import { badgeTier } from "@/lib/domain/mastery/badge";
import { DEFAULT_DIFFICULTY } from "@/lib/domain/practice/difficulty";
import { decoyCount, matchLevelOf, withDecoys } from "@/lib/domain/practice/match-decoys";
import { subjectOf } from "@/lib/domain/practice/subject";
import { difficultyStore } from "@/lib/browser/practice-stores";
import { useDismiss } from "../shared/use-dismiss";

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
  // A matching board first takes its level's extra meanings (`match-decoys.ts`:
  // none on easier, two on just right, four on harder), read once like the
  // layout, so the board does not change under the learner's hands.
  const [shown] = useState(() =>
    presentedIn(item.kind === "match" ? withDecoys(item, matchLevelOf(difficultyStore.read() ?? DEFAULT_DIFFICULTY)) : item),
  );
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
  // Of the question AS SHOWN: a board's extra meanings are part of how hard it is,
  // and a board says the level it was built at (`badge.ts`): «harder» is the Hard board.
  const features = featuresOf(shown, way);
  const tier = badgeTier(shown, way);
  // What the record said when the card arrived: why it is asked this way (`ladder.ts`).
  const [record] = useState(() => recordFacts(readStatsView()[subjectOf(item)]));
  const reasons = reasonsOf(features, record);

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
      {/* `relative`: the badge's panel hangs from this row, not from the badge (see `LevelBadge`). */}
      <div data-question-head className="relative flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className={`${ASK_TEXT} min-w-0`}>{ask}</p>
        <LevelBadge tier={tier} reasons={reasons} decoys={shown.kind === "match" ? decoyCount(shown) : 0} board={shown.kind === "match"} />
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

/**
 * The level, as a button that says why (G, 2026-12-06: "it shouldn't be just
 * the unclickable thing that says it. I should see why it has that
 * difficulty attached").
 *
 * A disclosure, like every panel here (`use-dismiss.ts`): one button with
 * `aria-expanded` pointing at its region; Escape closes it and returns focus
 * to the button, a tap outside closes it. The reasons are the inputs the
 * level was computed from (`reasonsOf`), in the learner's language.
 *
 * THE PANEL HANGS FROM THE ROW, NOT FROM THE BADGE (AGENTS.md, Layout §4).
 * It hung from the badge's own box, `right-0`, 20rem wide: correct only while
 * the badge is the last thing on the row's first line. With a longer «ask»
 * line the badge wraps to a line of its own and, alone on it, sits at the
 * START of the row; a 20rem panel ending at the right edge of a 7rem badge
 * then begins 13rem left of the screen (QA at 390 px, 2026-12-06: clipped at
 * the left edge). The badge's box is therefore unpositioned and the row is
 * the anchor (`data-question-head`, `relative`): the panel ends at the row's
 * inline end and is never wider than the row, so it is inside the row, and
 * the row is inside the screen, wherever the badge wrapped to. Logical
 * properties (`end-0`, `text-start`), so a right-to-left page mirrors it.
 */
function LevelBadge({ tier, reasons, decoys, board = false }: { tier: Tier; reasons: readonly Reason[]; decoys: number; board?: boolean }) {
  const { t } = useExerciseWords();
  const id = useId();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  // Inside a session the path does not change between questions; the card is keyed by question instead.
  useDismiss({ open, onDismiss: close, containerRef: box, focusRef: button });
  const w = t.levelWhy;

  return (
    <div ref={box} className="shrink-0">
      <button
        ref={button}
        type="button"
        data-difficulty={tier}
        aria-expanded={open}
        aria-controls={`${id}-why`}
        aria-label={`${t.levelBadge.label}: ${t.levelBadge[tier]}. ${w.open}`}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex min-h-11 items-center gap-1.5 font-mono text-caption uppercase tracking-caps ${
          tier === "hard" ? "text-fg-primary" : tier === "medium" ? "text-fg-secondary" : "text-fg-muted"
        }`}
      >
        <span
          className={`rounded-control border px-2 py-0.5 ${
            tier === "hard" ? "border-fg-primary" : tier === "medium" ? "border-border-strong" : "border-border-subtle"
          }`}
        >
          {t.levelBadge[tier]}
        </span>
        <span aria-hidden="true" className="grid size-5 place-items-center rounded-full border border-current text-caption normal-case">
          ?
        </span>
      </button>
      {open && (
        <div
          id={`${id}-why`}
          role="region"
          aria-label={w.title}
          data-difficulty-why
          className="absolute end-0 top-full z-20 mt-1 w-[min(20rem,100%)] rounded-control border border-border-strong bg-surface-page p-4 text-start shadow-lg"
        >
          <p className="m-0 font-heading text-base font-semibold leading-snug text-fg-primary">
            {w.title} {t.levelBadge[tier]}
          </p>
          {/* First what the three levels ARE, this one marked; then why this question is this one.
              Not on a matching board: its level is how many extra meanings it has (`badge.ts`),
              which the reasons below say, and «Hard: you type the answer» would be untrue of it. */}
          {!board && <dl className="m-0 mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm leading-snug" data-difficulty-levels>
            {(["easy", "medium", "hard"] as const).map((level) => (
              <div key={level} className={`contents ${level === tier ? "font-semibold text-fg-primary" : "text-fg-muted"}`}>
                <dt>{t.levelBadge[level]}</dt>
                <dd className="m-0">{w.levels[level]}</dd>
              </div>
            ))}
          </dl>}
          <p className="m-0 mt-3 font-mono text-caption uppercase tracking-caps text-fg-muted">{w.here}</p>
          <ul className="m-0 mt-1 flex list-disc flex-col gap-1 ps-5 text-sm leading-snug text-fg-secondary">
            {reasons.map((reason) => (
              <li key={reason}>{w.reasons[reason].replace("{n}", String(decoys))}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
