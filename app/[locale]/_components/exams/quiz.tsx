"use client";

import { useRef, useState } from "react";
import { fill } from "@/lib/i18n/fill";
import { nextQuestions, readKnown, recordAnswer, type QuizQuestion } from "@/lib/exams/citizenship/round";
import { OptionMark, optionClass } from "../exercises/chrome";
import { CTA } from "../shared/cta";

/** How many questions a round has. */
const ROUND = 10;

export type QuizWords = { start: string; next: string; right: string; wrong: string; source: string; score: string; again: string; finish: string; show: string; hide: string };

type Turn = { question: QuizQuestion; order: number[] };

/**
 * TEN QUESTIONS ABOUT SWITZERLAND, one to a screen. Asked in the language of
 * the course, because a canton asks in the language of the place; one tap
 * puts the reader's own language under it. After each answer the fact and the
 * page it comes from. What somebody missed or has not seen comes first in the
 * next round (`round.ts`); that is remembered on this device only.
 */
export function CitizenshipQuiz({ questions, topics, lang, ownLang, t }: {
  questions: readonly QuizQuestion[];
  topics: Readonly<Record<string, string>>;
  /** The language the questions are in, for a screen reader. */
  lang: string;
  /** The reader's own, when it is another one: its name is in `t.show`. */
  ownLang?: string;
  t: QuizWords;
}) {
  const [turns, setTurns] = useState<Turn[] | null>(null);
  const [at, setAt] = useState(0);
  const [chose, setChose] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const [own, setOwn] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const start = () => {
    const picked = nextQuestions(questions, readKnown(window.localStorage), ROUND, Math.random);
    setTurns(picked.map((question) => ({ question, order: [0, 1, 2, 3].map((n) => [Math.random(), n] as const).sort((a, b) => a[0] - b[0]).map(([, n]) => n) })));
    setAt(0);
    setChose(null);
    setRight(0);
  };

  if (!turns) return <button type="button" className={`${CTA} w-full justify-center sm:w-auto`} onClick={start} data-quiz-start>{t.start}</button>;

  const turn = turns[at];
  if (!turn) {
    return (
      <div data-quiz-end>
        <p role="status" className="m-0 font-heading text-section font-semibold text-fg-primary">{fill(t.score, { n: String(right), m: String(turns.length) })}</p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button type="button" className={`${CTA} w-full justify-center sm:w-auto`} onClick={start}>{t.again}</button>
          <button type="button" className="inline-flex min-h-11 items-center text-link underline underline-offset-4" onClick={() => setTurns(null)}>{t.finish}</button>
        </div>
      </div>
    );
  }

  const { question, order } = turn;
  // The right answer is the first of the four as written; `order` is where each stands on this screen.
  const answer = order.indexOf(0);
  const text = (n: number) => (n === 0 ? question.right : question.wrong[n - 1]!);
  const ownText = (n: number) => (n === 0 ? question.own?.right : question.own?.wrong[n - 1]);
  const choose = (index: number) => {
    if (chose !== null) return;
    setChose(index);
    const good = index === answer;
    if (good) setRight((n) => n + 1);
    recordAnswer(window.localStorage, question.id, good);
  };
  const next = () => {
    setAt((n) => n + 1);
    setChose(null);
    top.current?.scrollIntoView({ block: "nearest" });
  };

  return (
    <div ref={top} className="max-w-2xl scroll-mt-anchor" data-quiz-question={question.id}>
      <p className="m-0 flex items-baseline justify-between gap-4 text-sm text-fg-secondary">
        <span>{topics[question.topic]}</span>
        <span>{at + 1} / {turns.length}</span>
      </p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-sunk" aria-hidden="true">
        <div className="h-full bg-action transition-[width] motion-reduce:transition-none" style={{ width: `${((at + (chose === null ? 0 : 1)) / turns.length) * 100}%` }} />
      </div>
      <h3 lang={lang} className="mb-0 mt-6 font-heading text-section font-semibold leading-snug tracking-display text-fg-primary">{question.ask}</h3>
      {own && question.own && <p lang={ownLang} className="mb-0 mt-2 text-base leading-relaxed text-fg-secondary">{question.own.ask}</p>}
      <div className="mt-5 flex flex-col gap-2">
        {order.map((n, index) => (
          <button key={n} type="button" lang={lang} disabled={chose !== null} onClick={() => choose(index)} className={optionClass(index, chose, answer, true)}>
            <OptionMark index={index} chose={chose} answer={answer} />
            {text(n)}
            {own && question.own && <span lang={ownLang} className="mt-1 block text-base font-normal text-fg-secondary">{ownText(n)}</span>}
          </button>
        ))}
      </div>
      {question.own && (
        <button type="button" aria-pressed={own} className="mt-2 inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4" onClick={() => setOwn((on) => !on)}>
          {own ? t.hide : t.show}
        </button>
      )}
      {chose !== null && (
        <div role="status" className="mt-4 border-l-2 border-border-strong pl-4" data-quiz-answer>
          <p className="m-0 font-semibold text-fg-primary">{chose === answer ? t.right : fill(t.wrong, { answer: question.right })}</p>
          <p lang={lang} className="mb-0 mt-1 text-base leading-relaxed text-fg-secondary">{question.why}</p>
          {own && question.own && <p lang={ownLang} className="mb-0 mt-1 text-base leading-relaxed text-fg-secondary">{question.own.why}</p>}
          <a href={question.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm text-fg-muted underline underline-offset-4 hover:text-fg-primary">
            {fill(t.source, { name: question.source.name })}
          </a>
          <div className="mt-2">
            <button type="button" className={`${CTA} w-full justify-center sm:w-auto`} onClick={next}>{at + 1 < turns.length ? t.next : t.finish}</button>
          </div>
        </div>
      )}
    </div>
  );
}
