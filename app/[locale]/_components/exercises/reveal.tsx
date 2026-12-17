"use client";

import { useEffect, useState } from "react";
import { useDisplay } from "../course/use-display";
import type { PracticeItem } from "@/lib/domain/practice/types";
import type { ExerciseViewProps } from "./view";
import { useExerciseWords } from "./words";
import { PROMPT_TEXT, Trace, ignoreKey } from "./chrome";
import { Explanation } from "./explanation";
import { Actions, PRIMARY, QUIET, SECONDARY } from "./actions";
import { Meaning } from "../shared/meaning";

type RevealItem = Extract<PracticeItem, { kind: "cloze" | "recall" }>;

/**
 * The two self-marked kinds: a gapped sentence, and a word you kept.
 *
 * WHY THEY ARE MARKED BY THE LEARNER AND NOT BY US. Zurich German has no
 * standard orthography, so marking a typed answer means deciding whether a
 * near-miss counts — and getting that wrong tells somebody they were wrong
 * when they were not, in a variety where nobody can tell them otherwise. So
 * the answer is revealed and the learner says whether they had it.
 *
 * THAT IS NOT A WEAKER QUESTION. The reveal comes AFTER the attempt, which is
 * the whole of the generation effect: the work happened in the second before
 * the button was pressed. What is given up is only our ability to score it.
 *
 * THE TYPING FIELD USED TO LIVE HERE, AND REMOVING IT IS THE POINT.
 *
 * It was optional, it was defensible, and it was in the wrong place. Because
 * `cloze` and `recall` are drawn into every ordinary sitting, an optional text
 * box appeared every second or third question — so a person tapping through a
 * drill on a tram met a keyboard they had not asked for, over and over, and
 * said so: "typing every time is annoying; there should be typing exercises,
 * but those should be separate."
 *
 * They are separate now. `translate.ts` is the writing kind, it asks for a
 * whole sentence rather than one word, it focuses its field on arrival because
 * everybody who chose that mode wants to type, and it lives in a mode you pick
 * on purpose. What is left here is what these two kinds always were: look,
 * remember, turn it over, say whether you had it.
 */
export function RevealView({ item, onAnswer, onRecall }: ExerciseViewProps) {
  const display = useDisplay();
  const { t } = useExerciseWords();
  const reveal = item as RevealItem;
  const [shown, setShown] = useState(false);

  function mark(knew: boolean) {
    if (reveal.kind === "recall") onRecall(reveal.prompt, knew);
    else onAnswer(knew ? "right" : "wrong");
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (ignoreKey(event)) return;
      const digit = Number.parseInt(event.key, 10);

      if (!shown) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          setShown(true);
        }
        return;
      }
      // Revealed, and self-marked: 1 knew it, 2 ask again. Enter takes the
      // common case so the rhythm of the objective items carries over.
      if (event.key === "Enter" || digit === 1) {
        event.preventDefault();
        mark(true);
      } else if (digit === 2) {
        event.preventDefault();
        mark(false);
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <>
      {reveal.kind === "cloze" ? (
        <>
          <p lang={display.tag} dir={display.dir} className={`${PROMPT_TEXT} wrap-anywhere text-dialect`}>
            {reveal.prompt}
          </p>
          <p lang={display.bridgeTag} className="mt-2 max-w-measure wrap-anywhere text-base leading-relaxed text-fg-secondary">
            <Meaning text={reveal.bridge} />
          </p>
          {/* The ANSWER is in the dialect exactly as the prompt above it is, and
              was the one line here that did not say so. */}
          {shown && (
            <p lang={display.tag} dir={display.dir} className={`${PROMPT_TEXT} text-dialect`}>
              {reveal.answer}
            </p>
          )}
        </>
      ) : (
        <>
          <p lang={display.tag} dir={display.dir} className={`${PROMPT_TEXT} wrap-anywhere text-dialect`}>
            {reveal.prompt}
          </p>
          {reveal.context && (
            <p lang={display.tag} dir={display.dir} className="mt-2 max-w-measure wrap-anywhere text-sm italic leading-relaxed text-fg-muted">
              «{reveal.context}»
            </p>
          )}
          {shown && <p className="mt-4 wrap-anywhere text-lg leading-snug text-fg-primary">{reveal.answer}</p>}
        </>
      )}

      {/* Without this line the card read as broken: "which word is missing?"
          and nowhere to put it. The answer is given in the head, on purpose. */}
      {!shown && <p className="mb-0 mt-5 text-sm leading-relaxed text-fg-muted">{t.revealHint}</p>}

      {shown ? (
        <>
          <div className="mt-2">
            <Trace item={item} />
            <Explanation item={item} />
          </div>
          <Actions>
            <button type="button" onClick={() => mark(true)} className={PRIMARY}>
              {t.knew}
            </button>
            <button type="button" onClick={() => mark(false)} className={SECONDARY}>
              {t.missed}
            </button>
          </Actions>
        </>
      ) : (
        <Actions>
          <button type="button" onClick={() => setShown(true)} className={PRIMARY}>
            {t.show}
          </button>
          <button type="button" onClick={() => onAnswer("skipped")} className={QUIET}>
            {t.skip}
          </button>
        </Actions>
      )}
    </>
  );
}
