// experience-exempt: the answer is graded as written Zurich German against the pack's closed table; dictation would write it in Standard German and grade the recogniser, not the learner (HEIDI.md §6)
"use client";

import { useContext, useEffect, useId, useRef, useState } from "react";
import { useDisplay } from "../course/use-display";
import type { FormItem } from "@/lib/domain/practice/types";
import type { AnswerMode } from "@/lib/domain/practice/stats";
import { wayFor } from "@/lib/domain/practice/ladder";
import { readStatsView } from "../sync/sync-stores";
import { AskedWay } from "./asked-way";
import { acceptsForm, tapTiles } from "@/lib/domain/practice/conjugate";
import type { ExerciseViewProps } from "./view";
import { useExerciseWords } from "./words";
import { PROMPT_TEXT, Verdict, ignoreKey, person } from "./chrome";
import { ChoiceView } from "./choice";
import { TileAnswer } from "./tiles";
import { Actions, PRIMARY, QUIET } from "./actions";
import { Meaning } from "../shared/meaning";

/**
 * A verb form, answered by choosing, tapping or typing.
 *
 * ONE VIEW FOR THE FORM KIND, because the word list's old rows (no whole
 * paradigm) are still plain choices: only an item that carries `drill` — the
 * nine paradigm verbs — offers the three ways. In a test run only the first is
 * offered, the same as every other kind that can be tested (`mode.ts`).
 *
 * THE WAY IS HEIDI'S (`ladder.ts`): a verb not yet answered right is chosen,
 * then built from tiles, then typed once it holds. It was a row of three
 * buttons, and nobody knew what they were for (G, 2026-12-06). A miss comes back later in the sitting and sooner next time through
 * the same machinery as every other kind (`requeue`, the learner model); the
 * way is recorded with the answer (`AnswerMode`).
 */
export function FormView(props: ExerciseViewProps) {
  const item = props.item as FormItem;
  if (!item.drill || props.reveal === "later") return <ChoiceView {...props} />;
  return <Conjugation {...props} item={item} />;
}

function Conjugation({ item, reveal, onAnswer, onRecall }: ExerciseViewProps & { item: FormItem }) {
  // Heidi's way, not a row of buttons (G, 2026-12-06): the sitting's
  // (`AskedWay`), else the verb's rung in the learner's record (`ladder.ts`):
  // choose it, then build it, then type it.
  const asked = useContext(AskedWay);
  const [way] = useState<AnswerMode>(() => {
    const picked = asked ?? wayFor(item, readStatsView());
    return picked === "tap" || picked === "type" ? picked : "choose";
  });

  return (
    <>
      {way === "choose" && <ChoiceView key="choose" item={item} reveal={reveal} onAnswer={onAnswer} onRecall={onRecall} />}
      {way === "tap" && <Tap key="tap" item={item} reveal={reveal} onAnswer={onAnswer} />}
      {way === "type" && <Type key="type" item={item} onAnswer={onAnswer} />}
    </>
  );
}

function Ask({ item, how }: { item: FormItem; how: string }) {
  const display = useDisplay();
  const { t } = useExerciseWords();
  return (
    <>
      <p className="mb-0 mt-4 text-sm text-fg-secondary">{how}</p>
      <p className={PROMPT_TEXT}>
        <span className="text-fg-primary">{person(t, item.label)}</span>
        <span aria-hidden="true" className="text-fg-muted"> + </span>
        <span lang={display.tag} dir={display.dir} className="text-dialect">
          {item.word}
        </span>
      </p>
      <p className="mt-1 text-base text-fg-secondary">
        <span lang={display.bridgeTag}>
          <Meaning text={item.bridge} />
        </span>
      </p>
    </>
  );
}

function Tap({ item, reveal, onAnswer }: Pick<ExerciseViewProps, "reveal" | "onAnswer"> & { item: FormItem }) {
  const { t } = useExerciseWords();
  const { words, extra } = tapTiles(item);
  return (
    <>
      <Ask item={item} how={t.conjugate.tapAsk} />
      <TileAnswer item={item} words={words} extra={extra} answer={words.join(" ")} reveal={reveal} mode="tap" onAnswer={onAnswer} />
    </>
  );
}

function Type({ item, onAnswer }: Pick<ExerciseViewProps, "onAnswer"> & { item: FormItem }) {
  const display = useDisplay();
  const { t } = useExerciseWords();
  const fieldId = useId();
  const field = useRef<HTMLInputElement>(null);
  const [wrote, setWrote] = useState("");
  const [checked, setChecked] = useState(false);
  const right = acceptsForm(item, wrote, display.spelling.locale);

  useEffect(() => {
    field.current?.focus();
  }, []);

  function check() {
    if (wrote.trim()) setChecked(true);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (ignoreKey(event) || checked) return;
      if (event.key === "Enter") event.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <>
      <Ask item={item} how={t.conjugate.typeAsk} />
      {checked ? (
        <>
          <p lang={display.tag} dir={display.dir} className={`mt-4 font-heading text-xl font-semibold ${right ? "text-fg-primary" : "text-incorrect-ink"}`}>
            {wrote.trim()}
          </p>
          <Verdict right={right} item={item} mine={right ? undefined : wrote.trim()} onNext={() => onAnswer(right ? "right" : "wrong", wrote.trim(), "type")} />
        </>
      ) : (
        <div className="mt-4">
          <label htmlFor={fieldId} className="sr-only">
            {t.conjugate.typeLabel}
          </label>
          <input
            id={fieldId}
            ref={field}
            type="text"
            value={wrote}
            onChange={(event) => setWrote(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                check();
              }
            }}
            lang={display.tag} dir={display.dir}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="w-full max-w-sm rounded-control border border-border-strong bg-surface-page px-4 py-3 font-heading text-lg text-fg-primary focus-visible:border-accent focus-visible:outline-none"
          />
          <Actions>
            <button type="button" onClick={check} disabled={!wrote.trim()} className={PRIMARY}>
              {t.check}
            </button>
            <button type="button" onClick={() => onAnswer("skipped")} className={QUIET}>
              {t.skip}
            </button>
          </Actions>
        </div>
      )}
    </>
  );
}
