"use client";

import { useMemo } from "react";
import type { Outcome } from "@/lib/domain/practice/resume";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { answerOf, explainingTopic, Trace } from "./chrome";
import { Explanation } from "./explanation";
import { ExerciseDispute } from "./dispute";
import { useExerciseWords } from "./words";
import { useMeaning } from "../shared/use-meaning";
import { useDisplay } from "../course/use-display";

/** One question of a test, as it was answered. */
export type Given = { item: PracticeItem; outcome: Outcome; chose?: string };

/**
 * Every question of a test again, each with what was chosen, the answer and why.
 *
 * A test asks without saying, so this list is where it says: «2 of 6» and
 * nothing more had told a learner they have a problem and not what it is.
 * Each row carries what they chose, what the pack says, the topic's own rule
 * line, and the full explanation folded under it — the same explanation the
 * drill gives after one question, given for all of them at once. Shared by the
 * practice test (`practice/test-results.tsx`) and a lesson's test
 * (`lessons/lesson-flow.tsx`), so the two cannot drift.
 *
 * WRONG ONES FIRST. Not the order they were asked: nobody scrolls past
 * thirteen correct answers to reach the four that matter.
 */
export function AnswerReview({ given }: { given: readonly Given[] }) {
  // The page's course (`CourseProvider`), so the server and the browser tag the same language.
  const display = useDisplay();
  const { text } = useMeaning();
  const { t, grammarT } = useExerciseWords();
  const ordered = useMemo(() => [...given].sort((a, b) => rank(a.outcome) - rank(b.outcome)), [given]);

  return (
    <ul className="mt-3 flex flex-col gap-6" data-answer-review>
      {ordered.map(({ item, outcome, chose }) => {
        // An answer that is a meaning stands in the reader's language, as it did when it was asked.
        const read = item.kind === "verify" || ("optionsIn" in item && item.optionsIn === "bridge") ? text : (words: string) => words;
        const topicId = explainingTopic(item);
        const topic = topicId ? grammarT.topics[topicId as keyof typeof grammarT.topics] : undefined;

        return (
          <li key={item.id} className={`border-l-2 pl-4 ${outcome === "right" ? "border-border-subtle" : "border-accent"}`} data-answer-outcome={outcome}>
            <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">
              {outcome === "right" ? t.right : outcome === "skipped" ? t.testUnanswered : t.wrong}
            </p>

            {item.kind === "meaning" && item.relation && (
              <p className="mt-1 text-sm text-fg-secondary">
                {t.ask[item.relation]} <span lang={display.tag} dir={display.dir}>«{item.said}»</span>
              </p>
            )}

            {/* What they chose, only when it was not the answer. Printing
                "you chose X, the answer is X" on a correct row is noise on
                the rows nobody needs to read. */}
            {outcome === "wrong" && chose && (
              <p className="mt-1 text-base text-fg-secondary">
                <span className="text-fg-muted">{t.testYourAnswer}: </span>
                <span lang={display.tag} dir={display.dir} className="line-through">
                  {read(chose)}
                </span>
              </p>
            )}

            <p className="mt-1 text-base text-fg-primary">
              <span className="text-fg-muted">{t.testCorrectAnswer}: </span>
              <span lang={display.tag} dir={display.dir} className="font-heading font-semibold tracking-display">
                {answerOf(item, text)}
              </span>
            </p>

            {topic && (
              <p className="mt-2 max-w-measure text-sm leading-relaxed text-fg-secondary">
                <span className="text-fg-muted">{topic.title} — </span>
                {topic.rule}
              </p>
            )}

            <Trace item={item} compact />
            {/* The full explanation, folded: this list can be twenty rows,
                and the rule line above is the summary. */}
            <Explanation item={item} compact />
            {outcome === "wrong" && <ExerciseDispute item={item} answer={chose} />}
          </li>
        );
      })}
    </ul>
  );
}

function rank(outcome: Outcome): number {
  return outcome === "wrong" ? 0 : outcome === "skipped" ? 1 : 2;
}
