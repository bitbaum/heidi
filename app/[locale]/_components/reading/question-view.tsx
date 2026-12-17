"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { useDisplay } from "../course/use-display";
import { Actions, PRIMARY } from "../exercises/actions";
import { OptionMark, PROMPT_TEXT, VerdictLine, ignoreKey, optionClass } from "../exercises/chrome";
import { useExerciseWords } from "../exercises/words";
import { Explanation } from "../exercises/explanation";
import { Meaning } from "../shared/meaning";
import { useMeaning } from "../shared/use-meaning";
import { fill } from "@/lib/i18n/fill";
import { bare } from "@/lib/domain/practice/claim";
import { whyNot } from "@/lib/domain/reading/why";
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
 *
 * A WRONG ANSWER IS TOLD WHY (`reading/why.ts`): the meaning that settles it
 * with the deciding words in bold, what the chosen option means instead where
 * the course or the text knows, and the practice item's own explanation
 * (`Explanation`), as practice shows it. A right answer moves on as before.
 */
export function QuestionView({ question, t, onAnswer }: { question: ShownQuestion; t: Dictionary["reading"]; onAnswer: (right: boolean) => void }) {
  const display = useDisplay();
  const { t: practiceT } = useExerciseWords();
  const [chose, setChose] = useState<number | null>(null);
  const right = chose === question.answer;
  /**
   * ALL THE OPTIONS IN ONE LANGUAGE, as a run shows them (`follow-step.tsx`):
   * a near miss is made from the right meaning, so the course has no gloss
   * for it, and an English reader saw the right meaning in English beside a
   * wrong one in German. When any option has no gloss, all show as written.
   */
  const { show, text } = useMeaning();
  const glossAll = question.meanings && question.options.every((option) => show(option).gloss !== undefined);
  // The reason sits under the options; on a phone it starts below the fold.
  const why = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (chose !== null && chose !== question.answer) why.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [chose, question.answer]);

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
                <span lang={display.bridgeTag}>{glossAll ? <Meaning text={option} /> : option}</span>
              ) : (
                <span>{option}</span>
              )}
            </button>
          </li>
        ))}
      </ul>
      {question.authored && <p className="mb-0 mt-4 text-caption text-fg-muted">{t.machineQuestions}</p>}

      {chose !== null && !right && (
        <div data-feedback ref={why}>
          <WhyWrong question={question} chose={chose} t={t} show={glossAll ? text : (meaning) => meaning} />
          {question.item && <Explanation item={question.item} missed mine={question.options[chose]} />}
        </div>
      )}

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

/**
 * The meaning that settles it, its deciding words in bold, and what the
 * chosen option means instead, where that is known (`whyNot`), in the
 * language the options are shown in (`show`). Nothing for a question nothing
 * honest can be said about.
 */
function WhyWrong({ question, chose, t, show }: { question: ShownQuestion; chose: number; t: Dictionary["reading"]; show: (meaning: string) => string }) {
  const display = useDisplay();
  const { t: practiceT } = useExerciseWords();
  const why = whyNot({ ...question, ...question.why }, chose, show);
  if (!why) return null;
  const marked = new Set(why.marked);
  const [before, after] = fill(practiceT.verifyMeans, { meaning: "\u0000" }).split("\u0000");
  return (
    <div data-reading-why className="mt-5">
      <p lang={question.meanings ? display.bridgeTag : undefined} className="mb-0 text-base leading-relaxed text-fg-secondary">
        {before}
        {why.meaning.split(/\s+/).map((word, i) => (
          <span key={i}>
            {i > 0 && " "}
            {marked.has(bare(word)) ? <strong className="font-semibold text-fg-primary">{word}</strong> : word}
          </span>
        ))}
        {after}
      </p>
      {why.instead && (
        <p data-reading-instead className="mb-0 mt-2 text-base leading-relaxed text-fg-secondary">
          {fill(why.instead.kind === "word" ? t.instead.word : t.instead.line, { meaning: show(question.options[chose]!), target: why.instead.target })}
        </p>
      )}
    </div>
  );
}
