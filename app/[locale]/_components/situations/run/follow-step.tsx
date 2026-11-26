"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { presented } from "@/lib/domain/practice/present";
import { seeded } from "@/lib/domain/practice/random";
import type { FollowStep as Step, RunOutcome } from "@/lib/domain/situations/run";
import { DISPLAY } from "@/lib/variety/display";
import { Actions, PRIMARY, QUIET } from "../../exercises/actions";
import { OptionMark, PROMPT_TEXT, ignoreKey, optionClass } from "../../exercises/chrome";
import { useExerciseWords } from "../../exercises/words";
import { Meaning } from "../../shared/meaning";

type T = Dictionary["situationRun"];

/**
 * One heard line, alone: the line, its one question, then what it means.
 *
 * ONE THING ON THE SCREEN. The line is the large thing; under it is one
 * question about what was meant — meanings to choose from, or one meaning to
 * judge.
 *
 * A CLAIM IS DRAWN AS A CLAIM. The German under a «Stimmt das?» is somebody's
 * assertion about the line, and about half the time it is wrong. It used to
 * stand under the line behind an «=», which reads as "this is the
 * translation" — so it is in its own frame, labelled «Behauptung», and the
 * question is put to IT. Answering marks it and shows the line in German (and in the
 * learner's own language, by the rule every meaning follows: `Meaning`), with
 * the one Zurich word that gives the line away when the question names one.
 * «Weiter» is in the bar under the thumb.
 *
 * No explanation panel, no link out: those belong to practice, where a
 * question is the subject. Here the subject is the situation, and the next
 * line is waiting.
 *
 * A line with no question worth asking (`readOnly`) is shown with its German
 * at once, and says that it is only to be read.
 */
export function FollowStep({ step, t, onDone }: { step: Step; t: T; onDone: (outcome: RunOutcome) => void }) {
  const { t: practiceT } = useExerciseWords();
  // A fresh order each time the line is shown (`present.ts`).
  const [question] = useState(() => (step.question ? presented(step.question, seeded(Math.floor(Math.random() * 2 ** 32))) : null));
  /** The option chosen, or — for a «Stimmt das?» — 0 for yes and 1 for no. */
  const [chose, setChose] = useState<number | null>(null);

  // A «Stimmt das?» asked the other way round is drawn as a choice (`pickOf`).
  const pick = step.pick ?? null;
  const verify = !pick && question?.kind === "verify" ? question : null;
  const choice = pick
    ? { options: pick.options, answer: pick.answer, optionsIn: "bridge" as const }
    : question && question.kind !== "verify"
      ? question
      : null;
  const answer = verify ? (verify.correct ? 0 : 1) : (choice?.answer ?? 0);
  const answered = chose !== null || question === null;
  const right = chose === answer;
  const count = verify ? 2 : (choice?.options.length ?? 0);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (ignoreKey(event)) return;
      if (answered) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onDone(question === null ? "done" : right ? "right" : "wrong");
        }
        return;
      }
      const digit = Number.parseInt(event.key, 10);
      if (digit >= 1 && digit <= count) {
        event.preventDefault();
        setChose(digit - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div data-run-step="follow">
      <p className="kicker mb-0">
        {t.follow.title}
        {step.register && <> · {t.registers[step.register]}</>}
      </p>
      <p lang={DISPLAY.tag} className={`${PROMPT_TEXT} mb-0 wrap-anywhere text-dialect`}>
        «{step.said}»
      </p>

      {verify && (
        <>
          <div data-run-claim className="mt-6 rounded-control border border-border-subtle bg-surface-raised px-4 py-3">
            <p className="kicker mb-0">{t.follow.claim}</p>
            <p lang={DISPLAY.bridgeTag} className="mb-0 mt-1 wrap-anywhere text-lg leading-snug text-fg-primary">
              «<Meaning text={verify.meaning} />»
            </p>
          </div>
          <p className="mb-0 mt-5 font-heading text-lg font-semibold text-fg-primary">{t.follow.verify}</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {[t.follow.yes, t.follow.no].map((label, index) => (
              <button key={label} type="button" disabled={answered} onClick={() => setChose(index)} className={optionClass(index, chose, answer).replace("sm:w-auto sm:min-w-32", "")}>
                <OptionMark index={index} chose={chose} answer={answer} />
                {label}
              </button>
            ))}
          </div>
        </>
      )}

      {choice && (
        <>
          <p className="kicker mb-0 mt-6">{t.follow.question}</p>
          <ul className="mt-3 flex flex-col gap-2">
            {choice.options.map((option, index) => (
              <li key={option}>
                <button type="button" disabled={answered} onClick={() => setChose(index)} className={optionClass(index, chose, answer, true)}>
                  <OptionMark index={index} chose={chose} answer={answer} />
                  <span lang={choice.optionsIn === "bridge" ? DISPLAY.bridgeTag : undefined}>
                    {choice.optionsIn === "bridge" ? <Meaning text={option} /> : option}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {question === null && <p className="mb-0 mt-5 max-w-measure text-base leading-relaxed text-fg-muted">{t.follow.readOnly}</p>}

      {answered && (
        <div className="oc-verdict mt-7 border-t border-border-subtle pt-5">
          <p className="kicker mb-0">{t.follow.german}</p>
          <p lang={DISPLAY.bridgeTag} className="mb-0 mt-2 wrap-anywhere font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">
            <Meaning text={step.reveal.german} />
          </p>
          {step.reveal.listen && (
            <p className="mb-0 mt-3 text-base leading-relaxed text-fg-secondary">
              {fill(t.follow.listen, { word: step.reveal.listen.word, means: step.reveal.listen.means })}
            </p>
          )}
        </div>
      )}

      {question !== null && answered && (
        <p role="status" className="sr-only">
          {right ? practiceT.right : practiceT.wrong}
        </p>
      )}

      <Actions>
        {answered ? (
          <button type="button" onClick={() => onDone(question === null ? "done" : right ? "right" : "wrong")} className={PRIMARY}>
            {t.follow.next}
          </button>
        ) : (
          <button type="button" onClick={() => onDone("skipped")} className={QUIET}>
            {t.follow.skip}
          </button>
        )}
      </Actions>
    </div>
  );
}
