"use client";

import { useMeaning } from "../../shared/use-meaning";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { laidOutIn, presentedIn } from "@/lib/domain/practice/present";
import type { FollowStep as Step, RunOutcome } from "@/lib/domain/situations/run";
import { DISPLAY } from "@/lib/variety/display";
import { Actions, PRIMARY, QUIET } from "../../exercises/actions";
import { ContinueButton, HoldControl, OptionMark, PROMPT_TEXT, ignoreKey, optionClass, useMoveOn } from "../../exercises/chrome";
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
  // A fresh order in each sitting (`present.ts`): the question's own options…
  const [question] = useState(() => (step.question ? presentedIn(step.question) : null));
  /** The option chosen, or — for a «Stimmt das?» — 0 for yes and 1 for no. */
  const [chose, setChose] = useState<number | null>(null);

  // A «Stimmt das?» asked the other way round is drawn as a choice (`pickOf`).
  const pick = step.pick ?? null;
  const verify = !pick && !step.word && !step.which && question?.kind === "verify" ? question : null;
  // …or through the one word of it a German reader does not get for free (`WordAsk`).
  const word = step.word ?? null;
  // …or as «which one is the variety?», the line among its look-alikes (`Which`).
  const which = step.which ?? null;
  // …and the step's: generation orders these by a hash of their text, so
  // without this the right line sat in the same place run after run.
  const [laid] = useState(() => {
    const raw = which
      ? { options: which.options, answer: which.answer, optionsIn: "target" as const }
      : word
        ? { options: word.options, answer: word.answer, optionsIn: word.optionsIn }
        : pick
          ? { options: pick.options, answer: pick.answer, optionsIn: "bridge" as const }
          : null;
    return raw ? laidOutIn(raw, step.id) : null;
  });
  const choice = laid ?? (question && question.kind !== "verify" ? question : null);
  /**
   * ALL THE OPTIONS IN ONE LANGUAGE, or the answer gives itself away. The
   * wrong meanings that are ALMOST right (`near-miss.ts`) are made from the
   * right one, so the course has no gloss for them: an English reader saw the
   * right meaning in English and the two wrong ones in German only. When any
   * option has no gloss, every option shows in German.
   */
  const { show } = useMeaning();
  const glossAll = !choice || choice.options.every((option) => show(option).gloss !== undefined);
  const answer = verify ? (verify.correct ? 0 : 1) : (choice?.answer ?? 0);
  const answered = chose !== null || question === null;
  const sameLine = (x: string, y: string) => x.replace(/[\s.!?«»]+/g, " ").trim().toLowerCase() === y.replace(/[\s.!?«»]+/g, " ").trim().toLowerCase();
  // …and after «which one», the German was the question itself.
  const repeatsClaim = which !== null || (verify !== null && verify.correct === true && sameLine(verify.meaning, step.reveal.german));
  const right = chose === answer;
  // «Which one» has an explanation to read; it never moves on by itself.
  const eligible = !(step.which && step.which.ask !== "back");
  const count = verify ? 2 : (choice?.options.length ?? 0);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (ignoreKey(event)) return;
      if (answered) {
        // An answered question's Enter and Space are «Weiter» (`useMoveOn`);
        // a line that is only read has no answer, and takes them here.
        if (question === null && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onDone("done");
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

  /** What the answer shows: measured for the beat, and where a touch holds it. */
  const feedback = (
    <>
      {/* «Which one»: why the other two are not it, in the pack's own rule
          (`Which.notes`). This is the lesson of the step, so it stays on
          screen, above «Weiter». */}
      {which && answered && (
        <div data-run-why className="oc-verdict mt-7 border-t border-border-subtle pt-5">
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {which.notes.map((note) => (
              <li key={`${note.wrong}:${note.right}`} className="text-base leading-relaxed text-fg-secondary">
                {fill(note.kind === "standard" ? t.follow.whyStandard : note.origin ? t.follow.whyElsewhere : t.follow.whyOther, {
                  wrong: note.wrong,
                  right: note.right,
                  origin: note.origin ?? "",
                })}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* After a claim that was TRUE, the German is the sentence the learner
          just judged, two fingers above: printing it again under «Uf Dütsch»
          (seen on a phone, 2026-11-28) said the same line twice and taught
          nothing. It is shown when it adds something: after a false claim, a
          choice, or a line that was only read. */}
      {answered && !(repeatsClaim && !step.reveal.listen) && (
        <div className="oc-verdict mt-7 border-t border-border-subtle pt-5">
          {!repeatsClaim && (
            <>
              <p className="kicker mb-0">{t.follow.german}</p>
              <p lang={DISPLAY.bridgeTag} className="mb-0 mt-2 wrap-anywhere font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">
                <Meaning text={step.reveal.german} />
              </p>
            </>
          )}
          {step.reveal.listen && (
            <p className="mb-0 mt-3 text-base leading-relaxed text-fg-secondary">
              {fill(t.follow.listen, { word: step.reveal.listen.word, means: step.reveal.listen.means })}
            </p>
          )}
        </div>
      )}
    </>
  );

  return (
    <div data-run-step="follow">
      <p className="kicker mb-0">
        {t.follow.title}
        {step.register && <> · {t.registers[step.register]}</>}
      </p>
      {which ? (
        // The German is the question here; the Zurich line is the answer and
        // stands among the options, so it is not printed above them.
        <p lang={DISPLAY.bridgeTag} className={`${PROMPT_TEXT} mb-0 wrap-anywhere text-fg-primary`}>
          <Meaning text={step.reveal.german} />
        </p>
      ) : (
        <p lang={DISPLAY.tag} className={`${PROMPT_TEXT} mb-0 wrap-anywhere text-dialect`}>
          «{word ? <Marked text={step.said} word={word.word} /> : step.said}»
        </p>
      )}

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
          {which ? (
            <p className="mb-0 mt-6 font-heading text-lg font-semibold text-fg-primary">{which.ask === "back" ? t.follow.back : t.follow.which}</p>
          ) : word ? (
            <p className="mb-0 mt-6 font-heading text-lg font-semibold text-fg-primary">{fill(t.follow.word, { word: word.word })}</p>
          ) : (
            <p className="kicker mb-0 mt-6">{t.follow.question}</p>
          )}
          <ul className="mt-3 flex flex-col gap-2">
            {choice.options.map((option, index) => (
              <li key={option}>
                <button type="button" disabled={answered} onClick={() => setChose(index)} className={optionClass(index, chose, answer, true)}>
                  <OptionMark index={index} chose={chose} answer={answer} />
                  <span lang={choice.optionsIn === "bridge" ? DISPLAY.bridgeTag : choice.optionsIn === "target" ? DISPLAY.tag : undefined}>
                    {choice.optionsIn === "bridge" && glossAll ? <Meaning text={option} /> : option}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {question === null && <p className="mb-0 mt-5 max-w-measure text-base leading-relaxed text-fg-muted">{step.readOnly === "known" ? t.follow.knownToday : t.follow.readOnly}</p>}

      {/* «Which one»: why the other two are not it, in the pack's own rule
          (`Which.notes`). This is the lesson of the step, so it stays on
          screen, above «Weiter». */}
      {which && answered && (
        <div data-run-why className="oc-verdict mt-7 border-t border-border-subtle pt-5">
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {which.notes.map((note) => (
              <li key={`${note.wrong}:${note.right}`} className="text-base leading-relaxed text-fg-secondary">
                {fill(
                  note.kind === "standard"
                    ? t.follow.whyStandard
                    : note.kind === "article" && note.noun
                      ? t.follow.whyArticle
                      : note.origin
                        ? t.follow.whyElsewhere
                        : t.follow.whyOther,
                  { wrong: note.wrong, right: note.right, origin: note.origin ?? "", noun: note.noun ?? "" },
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Fast when right, patient when wrong, as in a sitting (`useMoveOn`):
          the beat is as long as what is shown here, and touching anything
          holds it, for anybody who wants to read on. */}
      {question !== null && chose !== null ? (
        <Answered right={right} eligible={eligible} label={t.follow.next} holdT={practiceT.moveOn} onNext={() => onDone(right ? "right" : "wrong")}>
          {feedback}
        </Answered>
      ) : (
        feedback
      )}

      {question !== null && answered && (
        <p role="status" className="sr-only">
          {right ? practiceT.right : practiceT.wrong}
        </p>
      )}

      {question === null ? (
        <Actions>
          <button type="button" onClick={() => onDone("done")} className={PRIMARY}>
            {t.follow.next}
          </button>
        </Actions>
      ) : (
        !answered && (
          <Actions>
            <button type="button" onClick={() => onDone("skipped")} className={QUIET}>
              {t.follow.skip}
            </button>
          </Actions>
        )
      )}
    </div>
  );
}

/**
 * Mounted with the answer, so the pulse and the beat start when it is given:
 * what the answer shows (measured, and where a touch holds the beat), then
 * «Anhalten» and «Weiter» in the bar — the shape every sitting's verdict has.
 */
function Answered({
  right,
  eligible,
  label,
  holdT,
  onNext,
  children,
}: {
  right: boolean;
  eligible: boolean;
  label: string;
  holdT: Dictionary["practice"]["moveOn"];
  onNext: () => void;
  children: React.ReactNode;
}) {
  const [moveOn, region] = useMoveOn({ right, eligible, onNext });
  return (
    <>
      <div ref={region} data-feedback>
        {children}
      </div>
      <Actions>
        <HoldControl state={moveOn} t={holdT} />
        <ContinueButton state={moveOn} label={label} />
      </Actions>
    </>
  );
}

/** The line with the word being asked about underlined, so the question points at something. */
function Marked({ text, word }: { text: string; word: string }) {
  const at = text.search(new RegExp(`(?<![\\p{L}])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "iu"));
  if (at === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <span data-run-word className="underline decoration-2 underline-offset-8">
        {text.slice(at, at + word.length)}
      </span>
      {text.slice(at + word.length)}
    </>
  );
}
