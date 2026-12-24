"use client";

import { useMeaning } from "../../shared/use-meaning";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { laidOutIn, presentedIn } from "@/lib/domain/practice/present";
import type { FollowStep as Step, RunOutcome } from "@/lib/domain/situations/run";
import { lookalikeVerdict } from "@/lib/domain/questions/standard";
import { useDisplay } from "../../course/use-display";
import type { LessonId } from "@/lib/domain/practice/types";
import { shownText } from "@/lib/domain/meaning/meaning";
import { Actions, PRIMARY, QUIET } from "../../exercises/actions";
import { ASK_TEXT, ContinueButton, HoldControl, OptionMark, PROMPT_TEXT, ignoreKey, optionClass, useMoveOn } from "../../exercises/chrome";
import { useExerciseWords } from "../../exercises/words";
import { Meaning } from "../../shared/meaning";
import { conventionText } from "./convention";
import { hearingOf, textShown } from "@/lib/domain/situations/hearing";
import { PlayLine, useSceneVoices } from "../line-voices";
import { ListenButton, useListen } from "../../voice/listen-line";
import { bridgeHeading } from "@/lib/variety/display";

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
export function FollowStep({ step, t, onDone }: { step: Step; t: T; onDone: (outcome: RunOutcome, how?: { close?: boolean }) => void }) {
  const display = useDisplay();
  const { t: practiceT, voiceT } = useExerciseWords();
  // A fresh order in each sitting (`present.ts`): the question's own options…
  const [question] = useState(() => (step.question ? presentedIn(step.question) : null));
  /** The option chosen, or — for a «Stimmt das?» — 0 for yes and 1 for no. */
  const [chose, setChose] = useState<number | null>(null);
  /** The learner asked to see the line before answering (text support on request). */
  const [askedText, setAskedText] = useState(false);
  // The course's machine voice reading the line itself, where it speaks the course's language (`useListen`).
  const listen = useListen({ target: step.said });
  // A person's approved recording of this line, when there is one, else that
  // voice where the device has it (`hearing.ts`): heard first, read on request.
  const hearing = hearingOf(step, useSceneVoices(), listen?.voiced ?? false);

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
          ? { options: pick.options, answer: pick.answer, optionsIn: pick.own ? ("reader" as const) : ("bridge" as const) }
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
  const lineShown = textShown(hearing, { answered, asked: askedText });
  const sameLine = (x: string, y: string) => x.replace(/[\s.!?«»]+/g, " ").trim().toLowerCase() === y.replace(/[\s.!?«»]+/g, " ").trim().toLowerCase();
  // …and after «which one», the German was the question itself.
  const repeatsClaim = which !== null || (verify !== null && verify.correct === true && sameLine(verify.meaning, step.reveal.german));
  // What the line does beyond its words, once it has been answered: a
  // sentence about what is usually meant would otherwise answer the question.
  const habit = conventionText(t, step.reveal.convention);
  /**
   * CLOSE IS NOT WRONG. A look-alike that differs from the line only by a
   * form said elsewhere in Switzerland («goht» for «gaht») is Swiss German
   * the learner recognised: the verdict is «Fast», it counts as a hard right
   * for the schedule, and the note says where that form is said. One rule
   * for every view (`lookalikeVerdict`).
   */
  const verdict = which && laid && chose !== null ? lookalikeVerdict({ options: laid.options, answer: laid.answer, notes: which.notes }, chose) : null;
  const close = verdict?.verdict === "close";
  const right = chose === answer || close;
  // «Which one» has an explanation to read; it never moves on by itself.
  const eligible = !(step.which && step.which.ask !== "back");
  const count = verify ? 2 : (choice?.options.length ?? 0);
  // The word's lesson, its meanings shown by the rule every meaning follows.
  const lessons: Record<LessonId, string> = practiceT.lessons;
  const lessonSlots = (slots: Readonly<Record<string, string>>) =>
    Object.fromEntries(Object.entries(slots).map(([slot, value]) => [slot, slot === "means" || slot === "trap" ? shownText(show(value)) : value]));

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
          {close && verdict?.note && (
            <p data-run-close className="mb-3 mt-0 text-base font-semibold leading-relaxed text-fg-primary">
              {fill(t.follow.close, { wrong: verdict.note.wrong })}
            </p>
          )}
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

      {/* After a claim that was TRUE, the German is the sentence the learner
          just judged, two fingers above: printing it again under «Uf Dütsch»
          (seen on a phone, 2026-11-28) said the same line twice and taught
          nothing. It is shown when it adds something: after a false claim, a
          choice, or a line that was only read. */}
      {answered && !(repeatsClaim && !step.reveal.listen && !habit) && (
        <div className="oc-verdict mt-7 border-t border-border-subtle pt-5">
          {!repeatsClaim && (
            <>
              <p className="kicker mb-0">{show(step.reveal.german).bridge === undefined ? t.follow.meaning : bridgeHeading(display.bridgeTag, t.follow)}</p>
              <p lang={display.bridgeTag} className="mb-0 mt-2 wrap-anywhere font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">
                <Meaning text={step.reveal.german} />
              </p>
            </>
          )}
          {step.reveal.listen && (
            <p className="mb-0 mt-3 text-base leading-relaxed text-fg-secondary">
              {fill(t.follow.listen, { word: step.reveal.listen.word, means: shownText(show(step.reveal.listen.means)) })}
            </p>
          )}
          {habit && (
            <div data-run-convention className="mt-5">
              <p className="kicker mb-0">{t.follow.convention}</p>
              <p className="mb-0 mt-1 max-w-measure text-base leading-relaxed text-fg-secondary">{habit}</p>
            </div>
          )}
          {/* What carries to the next sentence (the standard's fourth rule,
              `lib/domain/questions/standard.ts`): the word's rule in one
              line, and other lines of the course with the same word — for a
              word with two meanings, one of each. */}
          {word && word.lesson && (
            <p data-run-rule className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">
              {fill(lessons[word.lesson.id], lessonSlots(word.lesson.slots))}
            </p>
          )}
          {word && (word.also?.length || word.otherwise?.length) ? (
            <div data-run-also className="mt-4 flex flex-col gap-3">
              {[
                { title: practiceT.explain.alsoSame, lines: word.also ?? [] },
                { title: practiceT.explain.alsoOther, lines: word.otherwise ?? [] },
              ]
                .filter((group) => group.lines.length > 0)
                .map((group) => (
                  <div key={group.title}>
                    <p className="kicker mb-0">{group.title}</p>
                    <ul className="m-0 mt-1 flex list-none flex-col gap-1 p-0">
                      {group.lines.map((line) => (
                        <li key={line.target} className="text-base leading-snug">
                          <span lang={display.tag} dir={display.dir} className="text-dialect">
                            «<Marked text={line.target} word={word.word} />»
                          </span>{" "}
                          <span lang={display.bridgeTag} className="text-fg-secondary">
                            — <Meaning text={line.bridge} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          ) : null}
        </div>
      )}
    </>
  );

  return (
    <div data-run-step="follow">
      {/* The same word again, in another line of the run: said, so the
          learner knows this is the word carried over (`FollowStep.transfer`). */}
      {word && step.transfer && (
        <p data-run-transfer className="kicker mb-1">
          {fill(t.follow.transfer, { word: word.word })}
        </p>
      )}
      {/* What is asked, in the sitting's own small line (`ASK_TEXT`), so a
          run's question and a practice question are one shape. */}
      <p className={ASK_TEXT}>
        {which ? (which.ask === "back" ? t.follow.back : t.follow.which) : word ? fill(t.follow.word, { word: word.word }) : choice ? t.follow.question : verify ? t.follow.verify : t.follow.title}
        {/* «formal, with «vous»»: the pronouns are the course's (`DisplayVariety.address`). */}
        {step.register && <> · {fill(t.registers[step.register], display.address ?? {})}</>}
      </p>
      {which ? (
        // The German is the question here; the Zurich line is the answer and
        // stands among the options, so it is not printed above them.
        <p lang={display.bridgeTag} className={`${PROMPT_TEXT} mb-0 wrap-anywhere text-fg-primary`}>
          <Meaning text={step.reveal.german} />
        </p>
      ) : lineShown ? (
        <p lang={display.tag} dir={display.dir} className={`${PROMPT_TEXT} mb-0 wrap-anywhere text-dialect`}>
          «{word ? <Marked text={step.said} word={word.word} /> : step.said}»
        </p>
      ) : (
        // Heard first: the question is answered by ear, and the text is one tap away for whoever wants it.
        <div data-run-listen className="mt-4">
          {hearing.mode === "audio" || hearing.mode === "machine" ? (
            <>
              <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary">{t.heard.listenFirst}</p>
              <button type="button" onClick={() => setAskedText(true)} className="inline-flex min-h-11 items-center text-sm font-medium text-link underline underline-offset-4 hover:text-accent">
                {t.heard.showText}
              </button>
            </>
          ) : (
            <p aria-hidden="true" className={`${PROMPT_TEXT} mb-0`}>
              {"\u00a0"}
            </p>
          )}
        </div>
      )}
      {hearing.mode === "audio" && (!which || answered) && (
        <div data-run-heard className="mt-3">
          <PlayLine line={step.line} label={t.heard.play} large />
        </div>
      )}
      {/* No person has said it: the machine voice, labelled as one, where it speaks the course's language. */}
      {listen && hearing.mode !== "audio" && hearing.mode !== "pending" && (!which || answered) && (
        <div data-run-heard className="mt-3">
          <ListenButton listen={listen} t={voiceT} large />
        </div>
      )}

      {verify && (
        <>
          <div data-run-claim className="mt-6 rounded-control border border-border-subtle bg-surface-raised px-4 py-3">
            <p className="kicker mb-0">{t.follow.claim}</p>
            <p lang={display.bridgeTag} className="mb-0 mt-1 wrap-anywhere text-lg leading-snug text-fg-primary">
              «<Meaning text={verify.meaning} own />»
            </p>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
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
          <ul className="mt-6 flex flex-col gap-2">
            {choice.options.map((option, index) => (
              <li key={option}>
                <button type="button" disabled={answered} onClick={() => setChose(index)} className={optionClass(index, chose, answer, true, close)}>
                  <OptionMark index={index} chose={chose} answer={answer} close={close} />
                  <span lang={choice.optionsIn === "bridge" ? display.bridgeTag : choice.optionsIn === "target" ? display.tag : undefined}>
                    {choice.optionsIn === "bridge" && glossAll ? <Meaning text={option} /> : option}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {question === null && <p className="mb-0 mt-5 max-w-measure text-base leading-relaxed text-fg-muted">{step.readOnly === "known" ? t.follow.knownToday : t.follow.readOnly}</p>}

      {/* Fast when right, patient when wrong, as in a sitting (`useMoveOn`):
          the beat is as long as what is shown here, and touching anything
          holds it, for anybody who wants to read on. */}
      {question !== null && chose !== null ? (
        <Answered right={right} eligible={eligible} label={t.follow.next} holdT={practiceT.moveOn} onNext={() => onDone(right ? "right" : "wrong", close ? { close: true } : undefined)}>
          {feedback}
        </Answered>
      ) : (
        feedback
      )}

      {question !== null && answered && (
        <p role="status" className="sr-only">
          {close && verdict?.note ? fill(t.follow.close, { wrong: verdict.note.wrong }) : right ? practiceT.right : practiceT.wrong}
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

