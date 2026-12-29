// experience-exempt: the answer is graded as written Zurich German; dictation would write it in Standard German and grade the recogniser, not the learner (HEIDI.md §6)
"use client";

import { useContext, useEffect, useId, useRef, useState } from "react";
import { preferredForms, type DisplayVariety } from "@/lib/variety/display";
import { useDisplay } from "../course/use-display";
import { useCourse } from "../course/course-provider";
import type { TranslateItem } from "@/lib/domain/practice/types";
import type { ExerciseViewProps } from "./view";
import { ExerciseDispute } from "./dispute";
import { useExerciseWords } from "./words";
import { PROMPT_TEXT, Trace, ignoreKey } from "./chrome";
import { Explanation } from "./explanation";
import { Actions, PRIMARY, QUIET, SECONDARY } from "./actions";
import { fill } from "@/lib/i18n/fill";
import { compareWords, markDiffering, selfVerdict, matchingTypedAnswer } from "@/lib/domain/practice/compare";
import { courseJudges } from "@/lib/domain/mastery/difficulty";
import { Meaning } from "../shared/meaning";
import { tilesFor } from "@/lib/domain/practice/tiles";
import { AnswerHow, type SentenceHow } from "./answer-how";
import { AskedWay } from "./asked-way";
import { wayFor } from "@/lib/domain/practice/ladder";
import { readStatsView } from "../sync/sync-stores";
import { TileAnswer } from "./tiles";

/**
 * Write it in Zurich German.
 *
 * THE WHOLE TYPING EXPERIENCE, IN ONE PLACE. Typing used to be an optional
 * field attached to two other kinds, which meant a text box appeared every
 * third question whatever the learner had sat down to do — annoying on a
 * phone, and pointless for somebody who wanted to tap through a drill. It is
 * now one kind, in one mode, chosen deliberately.
 *
 * Which also lets the field be the POINT rather than an afterthought: it is
 * focused on arrival, it is the first thing on the screen after the sentence,
 * and Enter submits. A learner in this mode is here to write, so nothing
 * should need a tap before they can.
 *
 * NO VERDICT ON THE TWO STRINGS. §6 — no settled orthography, so an
 * automatic verdict would eventually tell somebody their spelling is wrong
 * when it is not. What they wrote and what the pack says are set one above the
 * other, in the same size, and the learner decides. Underneath, words that are
 * missing or typed as a different form are named (`compare.ts`), respellings
 * never. The comparison is easy and
 * it is theirs; a machine placed between them would add only false authority.
 *
 * EXCEPT ON HARD (`courseJudges`). G: "the difficult ones should actually be
 * difficult." A Hard question that the learner marks themselves is as hard as
 * their mercy, so there the course judges (`typedVerdict`): the exact line or
 * a listed spelling variant passes, a near miss is a miss, comes back in the
 * sitting, and the course's line stands above with what differs marked.
 */
export function TranslateView({ item, reveal, onAnswer }: ExerciseViewProps) {
  const display = useDisplay();
  const translate = item as TranslateItem;
  /**
   * TILES, THEN TYPING, and never a switch (G, 2026-12-06). A sentence is
   * built from its words and a few close decoys until the learner has it,
   * then written (`ladder.ts`). The sitting decides (`AskedWay`), a run's
   * turn decides (`AnswerHow`), otherwise the record does, read once.
   */
  const around = useContext(AnswerHow);
  const asked = useContext(AskedWay);
  // No switch (G, 2026-12-06): the way is Heidi's, from the learner's record
  // (`ladder.ts`): tiles until the sentence is known, then typed.
  const [own] = useState<SentenceHow>(() => (wayFor(translate, readStatsView()) === "type" ? "type" : "tap"));
  const [locked, setLocked] = useState<SentenceHow | null>(null);
  const how = locked ?? around?.how ?? (asked === "type" ? "type" : asked === "tap" ? "tap" : own);
  const [tiles] = useState(() => tilesFor(translate));

  return (
    <>
      {/* NO SECOND LABEL HERE. The question card already prints "how do you
          say that in Zurich German?" above this, and a line under it reading
          "write it in Zurich German" is the same instruction twice — the
          duplicate-label problem that was reported on the buttons, in its
          other form. `translateLabel` is still used, as the field's
          accessible name, where it is the only label there is. */}
      {/* German, the sentence translated FROM — so it takes the page's ink.
          It was painted in the dialect's while `PROMPT_TEXT` carried a colour;
          now each view states its own beside the `lang` that says why. */}
      <p lang={display.bridgeTag} className={`${PROMPT_TEXT} wrap-anywhere text-fg-primary`}>
        <Meaning text={translate.prompt} />
      </p>

      <div data-translate-how={how}>
        {how === "tap" ? (
          <TileAnswer
            key="tap"
            item={item}
            words={tiles.words}
            extra={tiles.extra}
            answer={translate.answer}
            reveal={reveal}
            mode="tap"
            onAnswer={onAnswer}
            onChecked={() => setLocked("tap")}
          />
        ) : (
          <TypedAnswer key="type" item={translate} onAnswer={onAnswer} onShown={() => setLocked("type")} />
        )}
      </div>
    </>
  );
}

/**
 * The sentence typed into a field, then set beside the course's — and marked
 * by the learner (§6), except on Hard, where the course judges.
 */
function TypedAnswer({ item, onAnswer, onShown }: { item: TranslateItem; onAnswer: ExerciseViewProps["onAnswer"]; onShown: () => void }) {
  const display = useDisplay();
  const course = useCourse();
  const { t } = useExerciseWords();
  const translate = item;
  const [shown, setShown] = useState(false);
  const [wrote, setWrote] = useState("");
  const fieldId = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  // On Hard the course judges, not the learner (`courseJudges`).
  const hard = courseJudges(translate, "type");
  const matched = shown ? matchingTypedAnswer(wrote, [translate.answer, ...(translate.acceptedAnswers ?? [])], display.spelling) : undefined;
  const reference = matched ?? translate.answer;
  const judged = matched ? "right" : "wrong";

  /**
   * FOCUS ON ARRIVAL, and it is not a flourish.
   *
   * This is the writing mode; every item in it wants the same first action.
   * Making somebody tap into the field before each of eight sentences is eight
   * taps that carry no decision — and on a phone it is eight taps plus waiting
   * for the keyboard. Focusing it also brings the keyboard up, which is the
   * behaviour anybody who has used a language app expects here.
   */
  useEffect(() => {
    if (!shown) field.current?.focus();
  }, [shown, translate.id]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      // While the field has focus this deliberately does nothing — see
      // `ignoreKey`. It only matters after the reveal, when focus has left.
      if (ignoreKey(event)) return;
      const digit = Number.parseInt(event.key, 10);
      if (!shown) return;
      if (hard) {
        if (event.key === "Enter" || digit === 1) {
          event.preventDefault();
          onAnswer(judged, wrote, "type");
        }
        return;
      }
      if (event.key === "Enter" || digit === 1) {
        event.preventDefault();
        onAnswer("right", wrote, "type");
      } else if (digit === 2) {
        event.preventDefault();
        onAnswer("wrong", wrote, "type");
      }
    }

    window.addEventListener("keydown", onKey);
  return () => window.removeEventListener("keydown", onKey);
  });

  /**
   * Close the keyboard on a field that still exists, THEN show the answer.
   * Unmounting a focused field makes the browser drop the keyboard and
   * re-fit the page in the same frame the layout changes under it.
   */
  function reveal() {
    field.current?.blur();
    setShown(true);
    onShown();
  }

  const { missing, differs } = shownComparison(wrote, reference, display.spelling);
  const verdict = selfVerdict(wrote, reference, display.spelling);
  const f = t.fresh;

  return (
    <>
      {shown ? (
        <div className="mt-5">
          {/* What they wrote, then what the pack says, same size, no verdict
              between them. The order is chronological: their answer existed
              first. */}
          {wrote.trim() && (
            <>
              <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.youWrote}</p>
              <p lang={display.tag} dir={display.dir} className="mt-1 wrap-anywhere text-lg leading-snug text-fg-secondary">
                {wrote.trim()}
              </p>
            </>
          )}
          <p className="mt-4 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.packSays}</p>
          {/* Only what differs is marked: a word the answer lacks, or has in
              another form. Respellings are not marked — they are not
              differences here (§6). */}
          <p
            lang={display.tag} dir={display.dir}
            className="mt-1 wrap-anywhere font-heading text-2xl font-semibold leading-snug tracking-display text-dialect"
          >
            {markDiffering(reference, { missing, differs }).map((part, i) =>
              part.marked ? (
                <mark key={i} lang={display.tag} dir={display.dir} className="rounded-sm bg-transparent text-dialect underline decoration-2 underline-offset-4">
                  {part.text}
                </mark>
              ) : (
                <span key={i}>{part.text}</span>
              ),
            )}
          </p>

          {/* WHETHER IT COUNTS, said in one line. The two strings used to sit
              side by side with a general note about spelling under them, and
              the learner could not tell whether theirs was right. Now: the
              same; only spelled differently, which counts; or — a word is
              missing or different — theirs to decide, with the words marked. */}
          <p className="mt-3 max-w-measure text-base font-medium leading-relaxed text-fg-primary">
            {hard
              ? judged === "right"
                ? verdict === "same" ? f.sameAsHeidi : f.spellingOnly
                : f.hardMiss
              : verdict === "same" ? f.sameAsHeidi : verdict === "spelling" ? f.spellingOnly : verdict === "differs" ? f.youDecide : t.spellingNote}
          </p>

          {/* Words of the pack's line that were not in the answer AT ALL —
              respellings are folded away first, so this can never become the
              spelling judgement the note below promises not to make. It says
              what is missing and draws no conclusion. */}
          {missing.length > 0 && (
            <p className="mt-3 max-w-measure text-sm leading-relaxed text-fg-primary">
              {fill(t.explain.alsoInPack, { words: "" })}
              <span lang={display.tag} dir={display.dir} className="font-medium text-dialect">
                {missing.join(", ")}
              </span>
            </p>
          )}
          {/* A different FORM, not a different spelling — `compareWords`
              folds respellings away first. «schlof» for «schlaft» was passed
              over in silence, and the learner was left asking which one is
              Zurich German. Said side by side, without a verdict. */}
          {differs.length > 0 && (
            <p className="mt-3 max-w-measure text-sm leading-relaxed text-fg-primary">
              {t.explain.formDiffers}
              {differs.map(([typed, pack], i) => (
                <span key={pack}>
                  {i > 0 && ", "}
                  <span lang={display.tag} dir={display.dir} className="text-fg-secondary">{typed}</span> –{" "}
                  <span lang={display.tag} dir={display.dir} className="font-medium text-dialect">{pack}</span>
                </span>
              ))}
            </p>
          )}
          {/* A form the pack knows and prefers another to — «nid» for «nöd».
              Not a spelling: a word people here do not use, and the one thing
              the learner cannot find out alone. Understood, not wrong. */}
          {preferredForms(wrote, course).map((f) => (
            <p key={f.index} className="mt-3 max-w-measure text-sm leading-relaxed text-fg-primary">
              {fill(t.explain.houseForm, { form: f.form, suggest: f.suggest })}
            </p>
          ))}

          <Trace item={item} />
          <Explanation item={item} mine={wrote.trim() || undefined} />
          {hard && judged === "wrong" && <ExerciseDispute item={item} answer={wrote} />}
          <Actions>
            {hard ? (
              <button type="button" onClick={() => onAnswer(judged, wrote, "type")} className={PRIMARY} data-course-judged={judged}>
                {t.next}
              </button>
            ) : (
              <>
                <button type="button" onClick={() => onAnswer("right", wrote, "type")} className={PRIMARY}>
                  {t.knew}
                </button>
                <button type="button" onClick={() => onAnswer("wrong", wrote, "type")} className={SECONDARY}>
                  {t.missed}
                </button>
              </>
            )}
          </Actions>
        </div>
      ) : (
        <div className="mt-5">
          <label htmlFor={fieldId} className="sr-only">
            {t.translateLabel}
          </label>
          {/*
            A TEXTAREA, NOT AN INPUT, and the reason is the sentences. Several
            scene lines run past forty characters, and a single-line field
            scrolls the beginning of their own answer out of view exactly when
            they want to read it back.

            `rows={2}` so it does not look like a comment box.
          */}
          <textarea
            id={fieldId}
            ref={field}
            rows={2}
            value={wrote}
            onChange={(event) => setWrote(event.target.value)}
            onKeyDown={(event) => {
              // Enter reveals; Shift+Enter is a newline, for the rare line
              // somebody wants to lay out. The global handler cannot do this:
              // it ignores keys aimed at a text field on purpose.
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                reveal();
              }
            }}
            lang={display.tag} dir={display.dir}
            autoComplete="off"
            autoCapitalize="sentences"
            spellCheck={false}
            placeholder={t.typePlaceholder}
            className="w-full max-w-measure resize-y rounded-control border border-border-strong bg-surface-page px-4 py-3 font-heading text-lg leading-snug text-fg-primary placeholder:font-body placeholder:text-base placeholder:text-fg-muted focus-visible:border-accent focus-visible:outline-none"
          />

          <Actions>
            <button type="button" onClick={reveal} className={PRIMARY}>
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

/** Only once something was typed; an empty answer is "not attempted", not "missing everything". */
function shownComparison(wrote: string, answer: string, spelling: DisplayVariety["spelling"]) {
  return wrote.trim() ? compareWords(wrote, answer, spelling) : { missing: [], differs: [] };
}

