"use client";

import { useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { useBrowserStore } from "@/lib/browser/store";
import type { Interest } from "@/lib/listening/interests";
import { cardsOn, composeAnswer, nextCard, otherSide, type DebateCard, type DebateDeck, type DebateLine, type DebateSide } from "@/lib/domain/debate/cards";
import { PRIMARY, QUIET } from "../exercises/actions";
import { TextField } from "../shared/text-field";
import { profileStore } from "../profile/profile-store";

const CHIP =
  "inline-flex min-h-11 max-w-full items-center rounded-full border border-border-strong px-4 py-1.5 text-left text-base text-fg-primary hover:bg-surface-raised aria-pressed:bg-surface-raised aria-pressed:font-semibold";

type Stage = { kind: "pick" } | { kind: "say"; side: DebateSide } | { kind: "answered"; side: DebateSide; said: string };

/**
 * A debate card, played alone with Heidi (I03): one statement, a side, one or
 * two sentences, Heidi from the other side, one phrase to keep. One card per
 * screen, about three minutes.
 *
 * NEVER TYPING ON A PHONE. The answer can be spoken (`TextField`'s
 * microphone) or built from two taps: an opener and the card's own reason
 * for that side. Typing is there for whoever wants it.
 *
 * HEIDI'S ANSWER is the card's reason for the other side, written in the pack
 * (`domain/debate/cards.ts`): no model call.
 */
export function DebateRound({
  deck,
  topics,
  topicLabels,
  initialTopic,
  initialCard = null,
  lang,
  t,
  micT,
  locale,
}: {
  deck: DebateDeck;
  /** The topics the deck has cards on, in the profile's order. */
  topics: readonly Interest[];
  topicLabels: Readonly<Record<string, string>>;
  /** From `?topic=`; else the learner's first interest with cards, else every card. */
  initialTopic: Interest | null;
  /** From `?card=`: the Stammtisch's prompt card, opened first. */
  initialCard?: string | null;
  /** The course's language tag, for the lines in it. */
  lang: string;
  t: Dictionary["play"]["debate"];
  micT: Dictionary["chat"];
  locale: Locale;
}) {
  const interests = useBrowserStore(profileStore)?.interests ?? [];
  const [chosenTopic, setTopic] = useState<Interest | null | undefined>(undefined);
  const topic = chosenTopic !== undefined ? chosenTopic : (initialTopic ?? topics.find((x) => interests.includes(x)) ?? null);
  const cards = cardsOn(deck, topic);
  const [cardId, setCardId] = useState<string | null>(initialCard);
  const card = cards.find((c) => c.id === cardId) ?? cards[0];
  const [stage, setStage] = useState<Stage>({ kind: "pick" });
  const [opener, setOpener] = useState<string | null>(null);
  const [reason, setReason] = useState<string | null>(null);
  const [typed, setTyped] = useState<string | null>(null);
  // One round on one phone screen: after each step the card comes back to the top, with the step under it.
  const cardRef = useRef<HTMLElement>(null);
  const toCard = () => requestAnimationFrame(() => cardRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }));

  function reset() {
    setStage({ kind: "pick" });
    setOpener(null);
    setReason(null);
    setTyped(null);
  }
  function chooseTopic(next: Interest | null) {
    setTopic(next);
    setCardId(null);
    reset();
  }
  function next() {
    setCardId(nextCard(cards, card?.id ?? null)?.id ?? null);
    reset();
    toCard();
  }

  if (!card) return <p className="mb-0 text-base text-fg-secondary">{t.empty}</p>;
  const answer = typed ?? composeAnswer(opener, reason);
  const at = cards.indexOf(card);

  return (
    <div className="flex min-w-0 flex-col gap-5" data-debate={card.id}>
      <nav aria-label={t.topics} className="min-w-0">
        <ul className="m-0 flex list-none gap-2 overflow-x-auto p-0 pb-1">
          {[null, ...topics].map((x) => (
            <li key={x ?? "all"} className="shrink-0">
              <button type="button" aria-pressed={topic === x} onClick={() => chooseTopic(x)} className={CHIP} data-debate-topic={x ?? "all"}>
                {x ? (topicLabels[x] ?? x) : t.allTopics}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <section ref={cardRef} aria-labelledby="debate-statement" className="flex min-w-0 scroll-mt-4 flex-col gap-1 rounded-control border border-border-subtle p-4">
        <p className="mb-0 font-mono text-caption tabular-nums text-fg-muted">{fill(t.card, { n: String(at + 1), total: String(cards.length) })}</p>
        <Line id="debate-statement" line={card.statement} lang={lang} big />
      </section>

      {stage.kind === "pick" && (
        <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
          <legend className="mb-2 text-base font-medium text-fg-primary">{t.pick}</legend>
          <div className="grid grid-cols-2 gap-3">
            {(["for", "against"] as const).map((side) => (
              <button
                key={side}
                type="button"
                onClick={() => {
                  setStage({ kind: "say", side });
                  toCard();
                }} className={`${PRIMARY} w-full`} data-debate-side={side}>
                {t[side]}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {stage.kind === "say" && (
        <Say
          t={t}
          micT={micT}
          locale={locale}
          lang={lang}
          side={stage.side}
          openers={deck.openers[stage.side]}
          reason={card.sides[stage.side]}
          picked={{ opener, reason }}
          onOpener={(o) => {
            setTyped(null);
            setOpener(o === opener ? null : o);
          }}
          onReason={(r) => {
            setTyped(null);
            setReason(r === reason ? null : r);
          }}
          answer={answer}
          onType={setTyped}
          onDone={() => {
            setStage({ kind: "answered", side: stage.side, said: answer.trim() });
            toCard();
          }}
        />
      )}

      {stage.kind === "answered" && <Answered t={t} card={card} side={stage.side} said={stage.said} lang={lang} onNext={next} onOther={() => setStage({ kind: "say", side: otherSide(stage.side) })} />}

      <p className="mb-0 max-w-measure text-sm text-fg-muted" data-debate-unreviewed>
        {t.unreviewed}
      </p>
    </div>
  );
}

function Line({ line, lang, big = false, id }: { line: DebateLine; lang: string; big?: boolean; id?: string }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span id={id} lang={lang} className={`wrap-anywhere text-fg-primary ${big ? "font-heading text-2xl font-semibold leading-snug" : "text-base font-medium"}`}>
        {line.said}
      </span>
      <span className="wrap-anywhere text-sm text-fg-secondary">
        {line.meaning}
      </span>
    </span>
  );
}

function Say({
  t,
  micT,
  locale,
  lang,
  side,
  openers,
  reason,
  picked,
  onOpener,
  onReason,
  answer,
  onType,
  onDone,
}: {
  t: Dictionary["play"]["debate"];
  micT: Dictionary["chat"];
  locale: Locale;
  lang: string;
  side: DebateSide;
  openers: readonly DebateLine[];
  reason: DebateLine;
  picked: { opener: string | null; reason: string | null };
  onOpener: (said: string) => void;
  onReason: (said: string) => void;
  answer: string;
  onType: (text: string) => void;
  onDone: () => void;
}) {
  return (
    <section aria-labelledby="debate-say" className="flex min-w-0 flex-col gap-3" data-debate-say={side}>
      <div>
        <h2 id="debate-say" className="mb-0 text-base font-semibold text-fg-primary">
          {t[side]} · {t.say}
        </h2>
        <p className="mb-0 text-sm text-fg-secondary">{t.sayHint}</p>
      </div>
      <ul aria-label={t.openers} className="m-0 flex list-none flex-wrap gap-2 p-0">
        {openers.map((o) => (
          <li key={o.said} className="min-w-0">
            <button type="button" lang={lang} title={o.meaning} aria-pressed={picked.opener === o.said} onClick={() => onOpener(o.said)} className={CHIP} data-debate-opener>
              {o.said}
            </button>
          </li>
        ))}
      </ul>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="mb-0 text-sm font-medium text-fg-secondary">{t.reason}</p>
        <button type="button" lang={lang} title={reason.meaning} aria-pressed={picked.reason === reason.said} onClick={() => onReason(reason.said)} className={`${CHIP} self-start`} data-debate-reason>
          {reason.said}
        </button>
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor="debate-answer" className="text-sm font-medium text-fg-secondary">
          {t.answer}
        </label>
        <TextField id="debate-answer" multiline ariaLabel={t.answer} value={answer} onValueChange={onType} maxLength={400} micT={micT} locale={locale} />
      </div>
      <button type="button" onClick={onDone} className={`${PRIMARY} self-start`} data-debate-done>
        {t.done}
      </button>
    </section>
  );
}

function Answered({ t, card, side, said, lang, onNext, onOther }: { t: Dictionary["play"]["debate"]; card: DebateCard; side: DebateSide; said: string; lang: string; onNext: () => void; onOther: () => void }) {
  return (
    <section aria-live="polite" className="flex min-w-0 flex-col gap-4" data-debate-answered={side}>
      {said && (
        <p className="mb-0 wrap-anywhere text-base text-fg-secondary">
          <span className="font-medium text-fg-primary">{t.you} ({t[side]}): </span>
          <span lang={lang}>«{said}»</span>
        </p>
      )}
      <div className="flex min-w-0 flex-col gap-1">
        <p className="mb-0 text-sm font-semibold text-fg-primary">{t.heidi} ({t[otherSide(side)]})</p>
        <Line line={card.sides[otherSide(side)]} lang={lang} />
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-control bg-surface-raised p-4" data-debate-keep>
        <p className="mb-0 text-sm font-semibold text-fg-primary">{t.keep}</p>
        <Line line={card.keep} lang={lang} big />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={onNext} className={`${PRIMARY} whitespace-nowrap`} data-debate-next>
          {t.next}
        </button>
        <button type="button" onClick={onOther} className={QUIET}>
          {t.again}
        </button>
      </div>
    </section>
  );
}
