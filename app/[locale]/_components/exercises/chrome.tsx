"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import { wordSlug } from "@/lib/domain/practice/slug";
import { wholeLineOf } from "@/lib/domain/practice/explanation";
import { DEFAULT_MOVE_ON, moveOnMs } from "@/lib/domain/practice/move-on";
import { moveOnStore } from "@/lib/browser/move-on-store";
import { useBrowserStore } from "@/lib/browser/store";
import { useDisplay } from "../course/use-display";
import { Meaning } from "../shared/meaning";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { Explanation } from "./explanation";
import { ExerciseDispute } from "./dispute";
import { useExerciseWords } from "./words";
import { Actions, PRIMARY } from "./actions";

/**
 * The parts every exercise view shares: the verdict, the link back to where
 * the answer is explained, and the one-line form of an answer.
 *
 * HERE RATHER THAN IN EACH VIEW, because these are about the SESSION rather
 * than about a kind — "was that right", "where does this come from", "what was
 * it" mean the same thing whichever question was asked, and four copies of a
 * verdict is four places for the wording to drift.
 */

/**
 * Right or not, and where the claim comes from.
 *
 * Only ever shown for the objective kinds, which is the whole reason the two
 * markings are separated: this product may tell a learner they are wrong when
 * a fixed rule says so, and may not when the question was about spelling a
 * language with no settled orthography.
 */
/**
 * How many answers in a row this sitting has got right BEFORE the one being
 * shown — momentum, not a score. Provided by the session; 0 outside one.
 */
export const Momentum = createContext(0);

/**
 * THE MOMENT AFTER AN ANSWER, in ONE place: the pulse a thumb feels, the beat
 * before a right answer moves on, and everything that stops it.
 *
 * It was a fixed 1.3 s, and the owner, from a phone on 2026-12-03: "It's nice,
 * I like it. But there's a lot of content there. What if I want to read it?
 * Can I stop the change?" So:
 *
 *   - the beat is as long as what is on screen to read (`moveOnMs`: 1.3 s
 *     plus 45 ms a character, at most 6 s), measured from the answer's own
 *     text once it is laid out;
 *   - a touch, a scroll, a wheel or focus anywhere on the session screen, or
 *     the small «Anhalten» beside «Weiter», HOLDS it: the bar fades, the
 *     control reads «Angehalten» in the same place, and «Weiter» waits;
 *   - Enter or Space is «Weiter», unless the focus is on another control;
 *   - a wrong answer or a skip never moves on (`right` false: no beat at all);
 *   - «Von selbst weiter: Aus» in the sitting's sheet turns it off on this
 *     device (`moveOnStore`);
 *   - with reduced motion the bar does not drain: «Weiter» counts the seconds.
 *
 * Shared by every view's verdict and by the situation run's steps, which draw
 * their own screens — two shapes of the same moment is the inconsistency that
 * was reported on 2026-11-28.
 */
export type MoveOnState = {
  /** `off`: no beat (wrong, a skip, turned off); `counting`: moving on; `held`: waiting for «Weiter». */
  phase: "off" | "counting" | "held";
  /** The beat, once the answer's text is measured. */
  ms: number | null;
  /** Prefers reduced motion: the bar does not drain, the seconds are counted instead. */
  reduced: boolean;
  hold: () => void;
  /** Move on now. Once, however many ways it is asked for. */
  next: () => void;
};

/** Where an event comes from the «Weiter» or «Anhalten» controls, which do their own thing. */
const OWN = "[data-move-on]";
/** Keys that read rather than answer: they hold the beat. */
const READING_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", "Tab"]);

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useMoveOn({
  right,
  eligible = true,
  extraChars = 0,
  onNext,
}: {
  right: boolean;
  /** False where the step has a lesson to read whatever the answer (a «which one» step). */
  eligible?: boolean;
  /** Text shown outside the measured region (the verdict strip in the bar). */
  extraChars?: number;
  onNext: () => void;
}): [MoveOnState, (element: HTMLElement | null) => void] {
  const setting = useBrowserStore(moveOnStore) ?? DEFAULT_MOVE_ON;
  const [held, setHeld] = useState(false);
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [ms, setMs] = useState<number | null>(null);
  const [reduced] = useState(prefersReducedMotion);
  const fired = useRef(false);
  const latest = useRef(onNext);
  useEffect(() => {
    latest.current = onNext;
  }, [onNext]);

  const phase: MoveOnState["phase"] = !right || !eligible || setting === "off" ? "off" : held ? "held" : "counting";

  const next = useCallback(() => {
    if (fired.current) return;
    fired.current = true;
    latest.current();
  }, []);
  const hold = useCallback(() => setHeld(true), []);
  // What there is to read, measured as the answer is laid out: `innerText`,
  // so a folded «more» and anything hidden does not count.
  const region = useCallback(
    (node: HTMLElement | null) => {
      setElement(node);
      if (node) setMs(moveOnMs((node.innerText ?? "").replace(/\s+/g, " ").trim().length + extraChars));
    },
    [extraChars],
  );

  useEffect(() => {
    buzz(right);
  }, [right]);


  useEffect(() => {
    if (phase !== "counting" || ms === null) return;
    const timer = window.setTimeout(next, ms);
    return () => window.clearTimeout(timer);
  }, [phase, ms, next]);

  // Reading holds it: a touch, a wheel or focus anywhere on the screen the
  // answer is on, except on «Weiter» and «Anhalten» themselves.
  useEffect(() => {
    if (phase !== "counting" || !element) return;
    const root: HTMLElement = element.closest<HTMLElement>("[data-chrome='session']") ?? element.closest<HTMLElement>("[data-question]") ?? element;
    const onTouch = (event: Event) => {
      if (event.target instanceof Element && event.target.closest(OWN)) return;
      setHeld(true);
    };
    const onWheel = () => setHeld(true);
    root.addEventListener("pointerdown", onTouch);
    root.addEventListener("focusin", onTouch);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      root.removeEventListener("pointerdown", onTouch);
      root.removeEventListener("focusin", onTouch);
      window.removeEventListener("wheel", onWheel);
    };
  }, [phase, element]);

  // Enter or Space is «Weiter» — unless another control has the focus, which
  // keeps its own key (a link, «mehr dazu», the sheet's button). Reading keys hold.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (ignoreKey(event)) return;
      const target = event.target instanceof Element ? event.target : null;
      const elsewhere = target && !target.closest(OWN) && target.closest("a, button, summary, [role=button]");
      if (event.key === "Enter" || event.key === " ") {
        if (elsewhere) {
          setHeld(true);
          return;
        }
        event.preventDefault();
        next();
      } else if (READING_KEYS.has(event.key)) {
        setHeld(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next]);

  // The callback ref apart from the state: put on the answer's text, it is
  // what is measured and where a touch holds.
  return [{ phase, ms, reduced, hold, next }, region];
}

/**
 * «Weiter», carrying the beat: a bar along its foot that drains while it
 * counts, and fades when it is held. With reduced motion it does not drain;
 * the seconds left are written beside the word instead.
 */
export function ContinueButton({ state, label, className = PRIMARY }: { state: MoveOnState; label: string; className?: string }) {
  const counting = state.phase === "counting" && state.ms !== null;
  return (
    <button type="button" data-move-on data-move-on-phase={state.phase} onClick={state.next} className={`${className} relative overflow-hidden`} autoFocus>
      {label}
      {counting && state.reduced && <Seconds ms={state.ms!} />}
      {state.phase !== "off" && state.ms !== null && !state.reduced && (
        <span
          aria-hidden="true"
          className={`oc-countdown absolute inset-x-0 bottom-0 h-1 bg-on-action/40 transition-opacity duration-300 ${counting ? "" : "opacity-0 [animation-play-state:paused]"}`}
          style={{ animationDuration: `${state.ms}ms` }}
        />
      )}
    </button>
  );
}

/** The seconds left, for reduced motion: a number that changes, not a bar that moves. */
function Seconds({ ms }: { ms: number }) {
  const [left, setLeft] = useState(() => Math.ceil(ms / 1000));
  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => setLeft(Math.max(0, Math.ceil((ms - (Date.now() - started)) / 1000))), 250);
    return () => window.clearInterval(timer);
  }, [ms]);
  return (
    <span aria-hidden="true" className="ml-2 font-mono tabular-nums opacity-70">
      {left}
    </span>
  );
}

/**
 * «Anhalten», beside «Weiter» while it counts; «Angehalten», in the same box,
 * once it is held. Both words are laid out in one cell and only one is
 * visible, so the switch never moves «Weiter» — a calm change, not a jump.
 * Absent when there is no beat to hold (a wrong answer, or turned off).
 */
export function HoldControl({ state, t }: { state: MoveOnState; t: Dictionary["practice"]["moveOn"] }) {
  if (state.phase === "off") return null;
  const held = state.phase === "held";
  return (
    <button
      type="button"
      data-move-on
      aria-pressed={held}
      aria-label={t.holdLabel}
      disabled={held}
      onClick={state.hold}
      className={`inline-grid min-h-12 items-center rounded-control px-3 text-sm font-medium transition-colors ${held ? "text-fg-muted" : "text-fg-secondary hover:bg-surface-raised hover:text-fg-primary"}`}
    >
      <span className={`col-start-1 row-start-1 inline-flex items-center gap-2 ${held ? "invisible" : ""}`}>
        <PauseMark />
        {t.hold}
      </span>
      <span aria-hidden={!held} className={`col-start-1 row-start-1 inline-flex items-center gap-2 ${held ? "" : "invisible"}`}>
        <HeldMark />
        {t.held}
      </span>
    </button>
  );
}

function PauseMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}

function HeldMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4" />
    </svg>
  );
}

export function Verdict({
  right,
  item,
  mine,
  onNext,
}: {
  right: boolean;
  item: PracticeItem;
  /** The option they chose, when it was not the right one. */
  mine?: string;
  onNext: () => void;
}) {
  const display = useDisplay();
  const { t } = useExerciseWords();
  /*
    THE ANSWER IS ON SCREEN, RIGHT OR WRONG.

    A right answer used to move on after 1.3 s with the why one tap away, so
    the reason was never read by the people who got it right — and a line
    they got right by luck was gone before they could find out. Now both show
    the whole line where the question showed part of it, and the reason; a
    right answer moves on after a beat as long as that text (`useMoveOn`),
    and any touch holds it. A wrong answer never moves on.
  */
  const [moveOn, region] = useMoveOn({ right, onNext, extraChars: 12 });
  const whole = wholeLineOf(item);

  return (
    <>
      <div ref={region} data-feedback>
        {whole && (
          <div className="mt-5">
            <p lang={display.tag} dir={display.dir} className="mb-0 wrap-anywhere font-heading text-xl font-semibold leading-snug tracking-display text-dialect">
              «{whole.target}»
            </p>
            <p lang={display.bridgeTag} className="mb-0 mt-1 wrap-anywhere text-base leading-relaxed text-fg-secondary">
              <Meaning text={whole.bridge} optional />
            </p>
          </div>
        )}
        {/* The right form WITH its pronoun, or the right article WITH its noun, in the
            taught variety and then the reader's meaning: «du gaasch · you go». */}
        {(item.kind === "form" || item.kind === "article") && (
          <div className="mt-5" data-answer-line>
            <p lang={display.tag} dir={display.dir} className="mb-0 font-heading text-xl font-semibold leading-snug tracking-display text-dialect">
              {answerOf(item)}
            </p>
            <p lang={display.bridgeTag} className="mb-0 mt-1 text-base leading-relaxed text-fg-secondary">
              <Meaning text={item.bridge} />
              {item.kind === "form" && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>{person(t, item.label)}</span>
                </>
              )}
            </p>
          </div>
        )}
        {item.kind === "pair" && item.origin && (
          <p className="mt-5 text-sm leading-relaxed text-fg-secondary">{fill(t.origin, { origin: item.origin })}</p>
        )}
        <Explanation item={item} mine={mine} missed={!right} />
        <Trace item={item} />
        {!right && <ExerciseDispute item={item} answer={mine} />}
      </div>

      <Actions status={<VerdictLine right={right} t={t} item={item} />}>
        <HoldControl state={moveOn} t={t.moveOn} />
        <ContinueButton state={moveOn} label={t.next} />
      </Actions>
    </>
  );
}

/** A short, distinct pulse a thumb can feel: one tap for right, two for wrong. */
function buzz(right: boolean) {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(right ? 12 : [24, 60, 24]);
  } catch {
    // Not every browser that has it lets a page use it; silence is fine.
  }
}

/** A word of encouragement that is not the same every time: picked from the item, so it is stable on re-render. */
function cheerFor(t: Dictionary["practice"], id: string, right = true): string {
  // The same variation for a miss: «Nicht ganz» on every wrong answer of a
  // sitting reads as a stamp. Plain words, none of them a consolation prize.
  const list = right ? t.cheers : t.fresh.misses;
  if (!list?.length) return right ? t.right : t.wrong;
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return list[h % list.length];
}

/**
 * The verdict as a strip with a mark in it: an ink tick, or a red cross on
 * the theme's pale red. Seen before it is read — which is the whole job.
 */
export function VerdictLine({ right, t, item }: { right: boolean; t: Dictionary["practice"]; item?: PracticeItem }) {
  const run = useContext(Momentum);
  return (
    <div
      role="status"
      className={`oc-verdict flex items-center gap-3 rounded-control px-4 py-3 ${right ? "bg-correct-tint" : "bg-incorrect-tint"}`}
    >
      <span
        aria-hidden="true"
        className={`grid size-8 shrink-0 place-items-center rounded-full ${right ? "bg-correct text-on-correct" : "bg-incorrect text-on-incorrect"}`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          {right ? <path d="M5 12.5l4.5 4.5L19 7" /> : <path d="M6 6l12 12M18 6L6 18" />}
        </svg>
      </span>
      <p className={`mb-0 text-lg font-semibold ${right ? "text-fg-primary" : "text-incorrect-ink"}`}>
        {cheerFor(t, item?.id ?? "", right)}
      </p>
      {right && run + 1 >= 3 && (
        <span className="oc-pop ml-auto rounded-full bg-correct px-2.5 py-1 font-mono text-caption font-semibold uppercase tracking-caps text-on-correct">
          {t.inARow.other.replace("{n}", String(run + 1))}
        </span>
      )}
    </div>
  );
}

/**
 * Which grammar topic explains this item — now `topicOf` in
 * `lib/domain/practice/explanation.ts`, which every explanation reads. Kept as
 * a name here only because the test review imports it; the precedence lives
 * in one place and is pinned by `explanation.test.ts`.
 */
export { topicOf as explainingTopic } from "@/lib/domain/practice/explanation";

/**
 * `flex w-fit`, not `inline-flex`.
 *
 * Inline, it shared a line with the button that follows it and the two
 * overlapped — a 44px tap target on top of another one, where the link was
 * unreachable and the button looked like it had a label glued to its left.
 * Found by looking at the page; no test would have said a word.
 */
const TRACE_LINK =
  "mt-3 flex min-h-11 w-fit items-center text-sm text-link underline underline-offset-4 hover:text-accent";

/** The same link in a list, where a 44px block per row would be a wall. */
const TRACE_LINK_COMPACT = "text-sm text-link underline underline-offset-4 hover:text-accent";

/**
 * The link back to where the answer is explained.
 *
 * This is the part that makes the page more than a quiz. A learner who just
 * got `s Huus` wrong has a specific gap, and the product already has a page
 * about it — sending them there is the difference between being tested and
 * being taught. The link is built from the item's own provenance, so a
 * question that cannot say where it came from silently offers nothing rather
 * than guessing.
 */
export function Trace({
  item,
  compact = false,
}: {
  item: PracticeItem;
  /** In the end-of-session list these sit on one line each, not stacked. */
  compact?: boolean;
}) {
  const { t, locale } = useExerciseWords();
  const className = compact ? TRACE_LINK_COMPACT : TRACE_LINK;

  if (item.source.kind === "grammar") {
    return (
      <Link href={`${href(locale, "grammar")}/${item.source.topic}`} className={className}>
        {t.grammarLink}
      </Link>
    );
  }

  /**
   * A line from a scene goes back to the SCENE, not to the grammar topic.
   *
   * The sentence they just missed is one of ten in a handover, and the other
   * nine are the context that makes it stick — sending them to
   * `am-progressive` instead would be technically the same information and a
   * worse answer to "why did I not get that". The topic is one click further
   * on from the scene, where the scene itself links to it.
   */
  if (item.source.kind === "situation") {
    return (
      <Link href={`${href(locale, "situations")}/${item.source.scene}`} className={className}>
        {t.situationLink}
      </Link>
    );
  }

  if (item.source.kind === "word") {
    return (
      <Link href={`${href(locale, "vocabulary")}#${wordSlug(item.source.word)}`} className={className}>
        {t.wordLink}
      </Link>
    );
  }

  /**
   * A pair comes from a gate rule, and the gate's own rule list is published
   * at `/method#gate`.
   *
   * This was the one provenance with nowhere to go, which showed at the end of
   * a session: two of seven missed items were bare words with no way to find
   * out why they were wrong. The rule that judged them is a page the product
   * already publishes — not linking to it was an omission rather than a
   * decision.
   */
  if (item.source.kind === "rule") {
    return (
      <Link href={`${href(locale, "method")}#gate`} className={className}>
        {t.ruleLink}
      </Link>
    );
  }

  return null;
}

/** The person label in the reader's language, falling back to the pack's key. */
export function person(t: Dictionary["practice"], label: string): string {
  const persons: Record<string, string> = t.persons;
  return persons[label] ?? label;
}

import { answerOf } from "@/lib/domain/practice/answer";
export { answerOf };

/**
 * The option button's colours, which say three different things.
 *
 * Unanswered, chosen-and-right, chosen-and-wrong — and, once answered, the
 * correct one is marked even if it was not the one pressed. A drill that only
 * says "no" teaches the learner that they were wrong and not what was right.
 */
export function optionClass(index: number, chose: number | null, answer: number, sentence = false, close = false): string {
  /**
   * A sentence option is a full-width, left-aligned row that may wrap; a word
   * or a number is a button as wide as itself. Two classes, not one class with
   * an override appended, because two width utilities on one element resolve
   * by emission order — the trap `PROMPT_TEXT` documents for colour.
   */
  const base = sentence
    ? "min-h-14 w-full rounded-control border px-4 py-3 text-left font-heading text-lg font-semibold leading-snug tracking-display transition-colors"
    : "min-h-14 w-full rounded-control border px-4 text-left font-heading text-lg font-semibold tracking-display transition-colors sm:w-auto sm:min-w-32";

  if (chose === null) {
    return `${base} border-border-strong bg-surface-card text-fg-primary hover:bg-surface-raised active:scale-[0.98]`;
  }
  /*
    The answer the learner TOUCHED carries the verdict, and none of them is a
    filled block — that shape belongs to the one button the screen wants
    pressed (`choice`, globals.css). Right: the verdict's outline, its tint
    and a tick. Wrong: a red outline, a red tint and a cross — and the right
    one is then outlined with its tick, so the eye goes there next.
  */
  if (index === answer && chose === answer) return `${base} oc-pop border-correct bg-correct-tint text-fg-primary`;
  if (index === answer) return `${base} border-correct bg-surface-page text-fg-primary`;
  // Close (`lookalikeVerdict`): the same language from another place — not
  // red, not a shake; a plain outline and «≈», and the right one beside it.
  if (index === chose && close) return `${base} border-border-strong bg-surface-raised text-fg-primary`;
  if (index === chose) return `${base} oc-shake border-incorrect bg-incorrect-tint text-incorrect-ink`;
  // Out of the running, and still readable: muted ink (4.5:1 or more on
  // every surface), not muted ink at 60% — which was 2.4:1 and grey on grey.
  return `${base} border-border-subtle text-fg-muted`;
}

/** The tick or cross inside an answered option, so the verdict does not rely on colour alone. */
export function OptionMark({ index, chose, answer, close = false }: { index: number; chose: number | null; answer: number; close?: boolean }) {
  if (chose === null || (index !== answer && index !== chose)) return null;
  const right = index === answer;
  return (
    <span aria-hidden="true" className="mr-2 inline-block font-sans">
      {right ? "✓" : close ? "≈" : "✕"}
    </span>
  );
}

/** The dialect prompt, set large. One definition, so the four views agree. */
/**
 * The prompt's size and weight — and deliberately NOT its colour.
 *
 * It used to carry `text-dialect`, which painted a translate item's GERMAN
 * prompt in the dialect ink. Adding a second colour at the call site does not
 * override it reliably: two colour utilities on one element resolve by the
 * order Tailwind emits them, not the order they are written. So each caller
 * states its colour, next to the `lang` that says what the text is.
 */
/** What a question asks: the heading of the screen, the same in a sitting, a situation run and a game. */
export const ASK_TEXT = "mb-0 font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary";

export const PROMPT_TEXT = "mt-3 font-heading text-2xl font-bold leading-tight tracking-display sm:text-3xl";

/**
 * A keydown this page should ignore.
 *
 * `instanceof Element` first, and it is not defensive padding: a keydown's
 * target is not always an element — it is the Window when the event is
 * dispatched there directly, and `Window.closest` does not exist. The cast
 * alone typechecked and then threw `target?.closest is not a function` on the
 * first keypress, which took the whole handler down: every key after it did
 * nothing and the page looked frozen rather than broken.
 *
 * Nothing is bound that a person could be typing into. This page has no text
 * field, but the chat dock floats above it on every page and taking its digits
 * would be the kind of bug that looks like a broken keyboard.
 */
export function ignoreKey(event: KeyboardEvent): boolean {
  if (event.metaKey || event.ctrlKey || event.altKey) return true;
  const target = event.target;
  return target instanceof Element && Boolean(target.closest("input, textarea, select, [contenteditable=true], [data-disagree], [data-disagree-open]"));
}
