"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { useDisplay } from "../course/use-display";
import { Actions, PRIMARY } from "../exercises/actions";
import { OptionMark, PROMPT_TEXT, VerdictLine, ignoreKey, optionClass } from "../exercises/chrome";
import { useExerciseWords } from "../exercises/words";
import { Meaning } from "../shared/meaning";
import type { ShownQuestion } from "./reading-kit";

/**
 * One question about a text, in the shape every question here has
 * (`exercises/choice.tsx`): options with their digit, press to mark, read the
 * verdict, move on. The text is not on the screen and neither is its German:
 * what is asked about is quoted in the dialect, and the options are what a
 * reader chooses between.
 *
 * A question WRITTEN for a sourced text is the large line itself, and says
 * under the options that a machine wrote it.
 */
export function QuestionView({ question, t, onAnswer }: { question: ShownQuestion; t: Dictionary["reading"]; onAnswer: (right: boolean) => void }) {
  const display = useDisplay();
  const { t: practiceT } = useExerciseWords();
  const [chose, setChose] = useState<number | null>(null);
  const right = chose === question.answer;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (ignoreKey(event)) return;
      const digit = Number.parseInt(event.key, 10);
      if (chose === null) {
        if (digit >= 1 && digit <= question.options.length) {
          event.preventDefault();
          setChose(digit - 1);
        }
      } else if (event.key === "Enter") {
        event.preventDefault();
        onAnswer(right);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const at = question.said && question.focus ? question.said.indexOf(question.focus) : -1;

  return (
    <div data-question data-reading-question>
      {question.authored ? (
        <p className={`${PROMPT_TEXT} mt-0 text-fg-primary`}>{question.ask}</p>
      ) : (
        <>
          <p className="mb-0 text-sm font-medium leading-snug text-fg-secondary">{question.ask}</p>
          {question.said && (
            <p lang={display.tag} className={`${PROMPT_TEXT} wrap-anywhere text-dialect`}>
              «{at >= 0 ? question.said.slice(0, at) : question.said}
              {at >= 0 && (
                <>
                  <mark lang={display.tag} className="rounded-sm bg-surface-sunk px-1 text-dialect underline decoration-2 underline-offset-4">
                    {question.focus}
                  </mark>
                  {question.said.slice(at + question.focus!.length)}
                </>
              )}
              »
            </p>
          )}
        </>
      )}

      <ul className="mt-5 flex flex-col gap-2">
        {question.options.map((option, index) => (
          <li key={option}>
            <button type="button" disabled={chose !== null} onClick={() => setChose(index)} className={optionClass(index, chose, question.answer, true)}>
              {chose === null && (
                <span aria-hidden="true" className="mr-2 font-mono text-caption font-normal text-fg-muted">
                  {index + 1}
                </span>
              )}
              <OptionMark index={index} chose={chose} answer={question.answer} />
              {question.meanings ? (
                <span lang={display.bridgeTag}>
                  <Meaning text={option} />
                </span>
              ) : (
                <span>{option}</span>
              )}
            </button>
          </li>
        ))}
      </ul>
      {question.authored && <p className="mb-0 mt-4 text-caption text-fg-muted">{t.machineQuestions}</p>}

      {chose !== null && (
        <Actions status={<VerdictLine right={right} t={practiceT} />}>
          <button type="button" onClick={() => onAnswer(right)} className={PRIMARY} autoFocus>
            {t.next}
          </button>
        </Actions>
      )}
    </div>
  );
}
