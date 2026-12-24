"use client";

import { useEffect, useState } from "react";
import type { DisplayVariety } from "@/lib/variety/display";
import { useDisplay } from "../course/use-display";
import type { PracticeItem, QuestionItem, QuestionKind } from "@/lib/domain/practice/types";
import type { ExerciseViewProps } from "./view";
import { useExerciseWords, type ExerciseWords } from "./words";
import { OptionMark, PROMPT_TEXT, Verdict, ignoreKey, optionClass, person } from "./chrome";
import { Meaning } from "../shared/meaning";
import { withItsArticle } from "@/lib/variety/elision";
import { ArticleStep } from "./article-step";

type ChoiceItem = Extract<PracticeItem, { kind: "pair" | "article" | "form" | "pick" | QuestionKind }>;

/**
 * The four kinds with options: which is Zurich, which article, which form,
 * which word is missing.
 *
 * ONE VIEW FOR FOUR KINDS, and it is the right grouping for the same reason
 * `kinds/vocabulary.ts` groups three generators: these differ in what the
 * QUESTION says and agree completely on what ANSWERING looks like. A row of
 * buttons, digits printed on them, press to mark, read the verdict, move on.
 * Splitting them into three files would be three copies of the keyboard
 * handler, which is the one piece here that has already gone wrong once.
 *
 * PRESSING AN OPTION MARKS; IT DOES NOT ADVANCE. The learner moves on from the
 * verdict, once they have read why — advancing on the answer is how a quiz
 * gets through eight questions without anybody learning from the six they
 * missed.
 */
export function ChoiceView({ item, reveal, onAnswer }: ExerciseViewProps) {
  const display = useDisplay();
  const { t } = useExerciseWords();
  const choice = item as ChoiceItem;
  const [chose, setChose] = useState<number | null>(null);
  // The article drill's second step: the article written out with its noun (`article-step.tsx`).
  const [wrote, setWrote] = useState<{ right: boolean; text: string } | null>(null);
  const writing = reveal === "now" && choice.kind === "article";

  /**
   * In a test, PRESSING AN OPTION IS THE WHOLE TURN.
   *
   * No verdict, no colour, no pause on a "next" button — the answer is
   * recorded and the next question is already there. That is what makes a run
   * of twenty take three minutes rather than ten, and the silence is not a
   * feature being withheld: a verdict after each item would change what the
   * next item measures.
   */
  function pick(index: number) {
    if (reveal === "later") {
      onAnswer(index === choice.answer ? "right" : "wrong", choice.options[index]);
      return;
    }
    setChose(index);
  }

  /**
   * THE WHOLE SESSION FROM THE KEYBOARD.
   *
   * Eight questions is about two minutes of work and roughly twenty round
   * trips to the mouse, which is what makes a short drill feel long. A digit
   * picks an option, Enter moves on — so the hand never leaves the keys.
   *
   * The digits are PRINTED on the buttons. A shortcut nobody can see is not a
   * feature, it is a thing the person who wrote it enjoys.
   *
   * It is bound HERE rather than in the session, which is the point of the
   * view split: a kind with no keyboard affordance binds nothing, instead of
   * falling through a shared handler into another kind's meaning.
   */
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (ignoreKey(event)) return;
      const digit = Number.parseInt(event.key, 10);

      if (chose === null) {
        if (digit >= 1 && digit <= choice.options.length) {
          event.preventDefault();
          pick(digit - 1);
        }
      }
      // Once answered, Enter and Space are «Weiter»: the verdict's (`useMoveOn`).
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <>
      <ChoicePrompt item={choice} t={t} />

      {/* Sentences do not sit side by side: a reply or a reading is a line
          of text, and four of them in a row wrap into a wall. Words and
          numbers still do. */}
      <ul className={`mt-5 flex flex-col gap-2 ${isSentences(choice) ? "" : "sm:flex-row sm:flex-wrap"}`}>
        {choice.options.map((option, index) => (
          <li key={option}>
            <button
              type="button"
              disabled={chose !== null}
              onClick={() => pick(index)}
              className={optionClass(index, chose, choice.answer, isSentences(choice))}
            >
              {/* The key that picks it. Muted, and gone once answered — at
                  which point it is a label for something you can no longer
                  do. */}
              {chose === null && (
                <span aria-hidden="true" className="mr-2 font-mono text-caption font-normal text-fg-muted pointer-coarse:hidden">
                  {index + 1}
                </span>
              )}
              <OptionMark index={index} chose={chose} answer={choice.answer} />
              <span {...optionLang(choice, display)}>{optionsAreMeanings(choice) ? <Meaning text={option} /> : option}</span>
            </button>
          </li>
        ))}
      </ul>

      {chose !== null && reveal === "now" && writing && wrote === null && choice.kind === "article" && (
        <ArticleStep item={choice} onDone={(right, text) => setWrote({ right, text })} />
      )}

      {chose !== null && reveal === "now" && (!writing || wrote !== null) && (
        <Verdict
          right={chose === choice.answer && (wrote?.right ?? true)}
          item={item}
          mine={chose === choice.answer && (wrote?.right ?? true) ? undefined : (wrote && !wrote.right ? wrote.text : choice.options[chose])}
          onNext={() => onAnswer(chose === choice.answer && (wrote?.right ?? true) ? "right" : "wrong", choice.options[chose])}
        />
      )}
    </>
  );
}

/** Whether the options are whole sentences rather than words or numbers. */
function isSentences(item: ChoiceItem): boolean {
  return item.kind === "reply" || item.kind === "gist" || item.kind === "transform";
}

/**
 * The `lang` an option is announced in. A reply is Zurich German, a reading is
 * German, a time is digits — and a screen reader that reads «Eher nein» in a
 * Zurich voice, or «halbi drüü» in a German one, is mispronouncing the
 * question it is meant to help with.
 */
/** Whether the options are meanings in the bridge language, which follow the meaning rule. */
function optionsAreMeanings(item: ChoiceItem): boolean {
  return "optionsIn" in item && item.optionsIn === "bridge";
}

function optionLang(item: ChoiceItem, display: DisplayVariety): { lang?: string } {
  if (!("optionsIn" in item)) return { lang: display.tag };
  if (item.optionsIn === "target") return { lang: display.tag };
  if (item.optionsIn === "bridge") return { lang: display.bridgeTag };
  return {};
}

/** What is being asked, which is the only part the three kinds disagree on. */
function ChoicePrompt({ item, t }: { item: ChoiceItem; t: ExerciseWords["t"] }) {
  const display = useDisplay();
  // The options ARE the question for a pair — nothing to print above them.
  if (item.kind === "pair") return null;

  // `"lesson" in` rather than five `kind ===`: a union member whose own
  // discriminant is a union is not narrowed away by comparing it to each
  // literal in turn, and the guard is also the thing that is true of every
  // template-built question.
  if ("lesson" in item) return <QuestionPrompt item={item} />;

  /**
   * A `pick` prints the sentence and then the German, and the ORDER matters.
   *
   * The German is not a hint bolted on: it is what makes exactly one option
   * correct, because several of them will produce a perfectly good Zurich
   * sentence. Printing it second keeps the dialect line as the question and
   * the translation as the condition on the answer — the other way round, the
   * exercise becomes "translate this", which is a different skill and one this
   * product does not claim to mark.
   */
  if (item.kind === "pick") {
    return (
      <>
        <p lang={display.tag} dir={display.dir} className={`${PROMPT_TEXT} wrap-anywhere text-dialect`}>
          {item.prompt}
        </p>
        <p lang={display.bridgeTag} className="mt-2 max-w-measure wrap-anywhere text-base leading-relaxed text-fg-secondary">
          <Meaning text={item.bridge} />
        </p>
      </>
    );
  }

  if (item.kind === "article") {
    return (
      <>
        <p lang={display.tag} dir={display.dir} className={`${PROMPT_TEXT} text-dialect`}>
          <span aria-hidden="true" className="text-fg-muted">
            ___{" "}
          </span>
          {item.noun}
        </p>
        <p lang={display.bridgeTag} className="mt-1 text-base text-fg-secondary">
          <Meaning text={item.bridge} />
        </p>
      </>
    );
  }

  /**
   * A conjugation question, ASKED IN THE VARIETY.
   *
   * It used to read «мы ___» to a Russian reader and «we ___» to an English
   * one — the product translating the one thing it exists to teach. Answering
   * it correctly left the learner having never seen `mir chömed`, which is the
   * only string the question was ever about.
   *
   * So the pronoun comes from the pack and is printed in dialect, and the
   * reader's own pronoun drops to the gloss line beside the verb — the shape
   * every other kind here already uses. Nothing is taken away from somebody
   * who needs the translation; it stops being the question.
   *
   * `plural` and `past` have no pronoun to print and keep the translated
   * label, because "past tense" is a fact about grammar rather than a word.
   */
  return (
    <>
      <p className={PROMPT_TEXT}>
        {item.subject ? (
          <span lang={display.tag} dir={display.dir} className="text-fg-primary">
            {item.subject}{" "}
          </span>
        ) : (
          <span className="text-fg-primary">{person(t, item.label)} </span>
        )}
        <span aria-hidden="true" className="text-fg-muted">
          ___
        </span>
      </p>
      <p className="mt-1 text-base text-fg-secondary">
        <span lang={display.tag} dir={display.dir}>{item.word}</span>
        <span aria-hidden="true"> · </span>
        <span lang={display.bridgeTag}>
          <Meaning text={item.bridge} />
        </span>
        {item.subject && (
          <>
            <span aria-hidden="true"> · </span>
            <span>{person(t, item.label)}</span>
          </>
        )}
      </p>
    </>
  );
}

/**
 * The prompt of a template-built question.
 *
 * A heard line is set large, in the dialect ink, in quotation marks — it is
 * something SAID, and the marks are what tell a reader that «Mer luegt dänn»
 * is a person talking rather than a heading. A German prompt (`transform`) is
 * set the same size in the ordinary ink, because it is the question itself.
 * A `meaning` item shows the word in its sentence with the word marked, and
 * no German: the German would print the answer.
 */
function QuestionPrompt({ item }: { item: QuestionItem }) {
  const display = useDisplay();
  if (item.german) {
    return (
      <p lang={display.bridgeTag} className={`${PROMPT_TEXT} wrap-anywhere text-fg-primary`}>
        <Meaning text={item.german} />
      </p>
    );
  }
  if (!item.said) return null;

  if (item.focus && item.said !== item.focus) {
    const at = item.said.toLowerCase().indexOf(item.focus.toLowerCase());
    if (at >= 0) {
      return (
        <p lang={display.tag} dir={display.dir} className={`${PROMPT_TEXT} wrap-anywhere text-dialect`}>
          «{item.said.slice(0, at)}
          <mark className="rounded-sm bg-surface-sunk px-1 text-dialect underline decoration-2 underline-offset-4">
            {item.said.slice(at, at + item.focus.length)}
          </mark>
          {item.said.slice(at + item.focus.length)}»
        </p>
      );
    }
  }

  return (
    <p lang={display.tag} dir={display.dir} className={`${PROMPT_TEXT} wrap-anywhere text-dialect`}>
      {item.said === item.focus ? (item.focusArticle ? withItsArticle(item.focusArticle, item.said) : item.said) : `«${item.said}»`}
    </p>
  );
}
