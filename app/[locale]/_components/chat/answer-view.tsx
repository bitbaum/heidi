"use client";

import { useState } from "react";
import Link from "next/link";
import { pagesFor } from "@/lib/domain/chat/wayfinding";
import { href } from "@/lib/i18n/routes";
import { buildable } from "@/lib/domain/chat/build-own";
import { checkedForms } from "@/lib/domain/chat/checked";
import { BuildOwn } from "./build-own";
import { setChatPrefs } from "./chat-prefs";
import type { Answer } from "@/lib/domain/chat/types";
import { LOCALE_TAGS, type Locale } from "@/lib/i18n/locales";
import { useDisplay } from "../course/use-display";
import type { Dictionary } from "@/lib/i18n";
import type { Titles } from "@/lib/i18n/chrome-words";
import { isForTaking, isReadyDraft } from "./ready-draft";
import { Speak } from "./speak-button";
import { ChatMarkdown } from "./chat-markdown";
import { AnswerGlosses } from "./answer-glosses";
import { AnswerCorrections } from "./answer-corrections";
import { SituationOffer } from "./situation-offer";
import { AnswerRow } from "./answer-row";
import { AnswerSuggestions } from "./answer-suggestions";
import { ReviewEdits } from "./review-edits";

/**
 * Everything Heidi found, rendered.
 *
 * This was 120 lines inside `chat.tsx`, reachable only from the home page. The
 * cost was invisible and real: the group chat stores the same `Answer` object
 * in `group_messages.answer` and rendered `m.body` as a plain paragraph, so
 * study groups have never shown a gloss, a suggestion, a copy button or a
 * keep-word control since the day they shipped. The data was there the whole
 * time; only the renderer was missing.
 *
 * It knows nothing about who sent the message, whether the turn failed, or
 * which surface it is on — a sender and an error are the bubble's business
 * (`bubble.tsx`), and chrome is the caller's.
 *
 * The order is deliberate and is the product's whole posture: the ANSWER
 * first, because at 08:55 before a meeting someone needs the message decoded
 * rather than a lesson; then the thing they can send; then the words worth
 * keeping. Teaching never blocks the thing they came for.
 */
export function AnswerView({
  answer,
  t,
  voiceT,
  context,
  onMove,
  onReply,
  locale,
  explanation = true,
  part,
  latest = true,
  navT,
  scenesT,
  share,
}: {
  /**
   * Share, beside Copy on the dialect line (`SharePhrase`). The caller decides
   * whether this answer may be shared; absent, nothing is drawn.
   */
  share?: React.ReactNode;
  /**
   * The names of the site's pages. Given, a question that is really asking
   * for a page («how can I practise this?») gets a link to it under the
   * answer (`pagesFor`). Absent, no links: a surface that cannot leave.
   */
  navT?: Dictionary["nav"];
  /** Scene titles, for the «add this situation» line under an answer. Absent: the line is not offered. */
  scenesT?: Titles;
  /**
   * This is the newest answer. «Nur übersetzen» is offered there only: under
   * every earlier answer it was the same button again and again, each one
   * resending an old line into the present conversation.
   */
  latest?: boolean;
  answer: Answer;
  /**
   * `answer`: what was asked for (the explanation, the line to send).
   * `next`: what can be learnt from it and done next. The row with Copy stands
   * between them, right under what it copies.
   */
  part: "answer" | "next";
  t: Dictionary["chat"];
  /**
   * The voice copy, passed rather than looked up: this is a client component
   * and `getDictionary` here would ship all seven dictionaries to the browser.
   */
  voiceT: Dictionary["voice"];
  /** For the grammar link. Absent means grammar chips are not offered. */
  locale?: Locale;
  /**
   * The learner's line this answers. A kept word takes it as its sentence only
   * if the word is in it; otherwise Heidi's line or a suggestion that has it.
   */
  context?: string;
  /**
   * Send the follow-up a chip stands for. Absent where the surface cannot send
   * — a read-only transcript shows no chips rather than dead ones.
   */
  onMove?: (say: string) => void;
  /**
   * Send one of the answer's suggested replies as the reader's message. Given
   * only to the LATEST answer, and only while no turn is running — a reply to
   * an answer three turns up would arrive as a non sequitur.
   */
  onReply?: (say: string) => void;
  /**
   * Draw the explanation. False under chatkit's `ChatApp`, which draws it
   * itself as the message's `content` (so its Copy and Listen read it) and
   * puts this view under it as the footer.
   */
  explanation?: boolean;
}) {
  const display = useDisplay();
  const a = answer;
  const ready = isReadyDraft(a);
  const [building, setBuilding] = useState(false);
  // The explanations are written in the reader's language, whatever the
  // field is called.
  const readerLang = locale ? LOCALE_TAGS[locale] : undefined;
  /**
   * A reader on the variety's own site reads a dialect suggestion directly, so
   * its translation is noise — `forReader` strips it when the answer is made.
   * But a stored answer keeps whatever language it was made in: a conversation
   * started on /en and continued on /gsw showed English under some lines and
   * German under others. Applied again here, by the page being read.
   */
  const readsVariety = locale !== undefined && display.tag.split("-")[0] === locale;
  /** The footer exists only to name a form that is not Zurich German; it never says "found none". */
  const foreign = checkedForms(a);

  if (part === "answer") return (
    <>
      {explanation && (
        <ChatMarkdown onReply={onReply} text={a.text} className={`text-base leading-relaxed text-fg-primary ${ready ? "ready-draft" : ""}`} />
      )}
      {/* Hooks for globals.css: in the full chat the message and the row
          under it are chatkit's to draw. */}
      {ready && <span data-ready-draft hidden />}
      {isForTaking(a) && <span data-take hidden />}
      {a.textClean === false && (
        <p className="mt-1 font-mono text-caption text-danger">
          {t.flagged} {a.textFlags?.join(", ")}
        </p>
      )}

      {/* The explanation is read aloud by the row under the answer (chatkit's
          Listen, in the transcript). Heidi's own Speak stays on the DIALECT
          lines below, where which voice the device has is a claim worth
          making in the flow — see speak-button.tsx. */}

      {a.dialect && (
        <div className="mt-3 rounded-control border border-border-subtle bg-surface-raised p-3">
          {/*
            `flex-wrap` and no `shrink-0`, which together are the whole fix for
            a row that used to break in two different ways.

            It was `items-baseline justify-between` with a rigid control
            cluster: the label could only get narrower, so in Russian it
            wrapped to four lines beside two buttons, and the moment Speak
            opened its caveat the cluster — being `shrink-0` — pushed the card
            off the screen instead. Allowed to wrap, the controls simply take
            their own line when the label needs the width, which is what a
            phone wants anyway. `items-start` aligns the two 44px controls by
            their tops, and they now agree about being 44px.
          */}
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
            {/* A line the gate refused is shown — drift stays visible — but it
                is never offered as the thing to send, and it gets no Copy. */}
            <span
              className={`min-w-0 font-mono text-caption uppercase leading-[1.9] tracking-caps ${
                a.dialectClean === false ? "text-danger" : "text-fg-muted"
              }`}
            >
              {a.dialectClean === false ? t.notSendable : t.sendThis}
            </span>
            <span className="flex min-w-0 items-start gap-3">
              <Speak text={a.dialect} t={voiceT} dialect />
              {a.dialectClean !== false && share}
              {!building && buildable(a.dialect, a.dialectClean !== false) && (
                <button
                  type="button"
                  data-build-own-open
                  onClick={() => setBuilding(true)}
                  className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent"
                >
                  {t.buildOwn}
                </button>
              )}
            </span>
          </div>
          {/* `lang` on the dialect line. This is the most-read surface in
              the product and it declared nothing: the line was distinguished
              from the explanation above it ONLY by colour, so a screen
              reader had no way to know it had changed language — and read
              Zurich German with the phonology of the interface locale. */}
          {/* The learner's own sentence, to put back together: the line is
              hidden while they do, or there is nothing to recall
              (`build-own.ts`). Only on a line the check passed. */}
          {building ? (
            <BuildOwn line={a.dialect} t={t} onClose={() => setBuilding(false)} />
          ) : (
            <>
              <p lang={display.tag} className="mt-1 text-lg leading-relaxed text-dialect">
                {a.dialect}
              </p>
            </>
          )}
          {/* A flagged line is MARKED, never dropped. The learner cannot audit
              this work, so drift has to stay visible rather than be tidied. */}
          {a.dialectClean === false && (
            <p className="mt-1 font-mono text-caption text-danger">
              {t.flagged} {a.dialectFlags?.join(", ")}
            </p>
          )}
        </div>
      )}

      {/* What the answer means, in the language the learner wrote in
          (`local-line.ts`): one quiet line under the Züridütsch, never in its
          place. Ordinary wrapping in the bubble's own width: it is a sentence
          nobody here wrote, but it is prose, and prose breaks at its spaces. */}
      {a.local && (
        <p data-answer-local lang={a.localIn} className="mb-0 mt-2 min-w-0 text-sm leading-relaxed text-fg-secondary">
          {a.local}
        </p>
      )}

      {a.toneNote && (
        <p className="mt-2 text-sm text-fg-secondary">
          {a.tone && <span className="font-medium text-fg-primary">{t.tones[a.tone]}</span>}
          {a.tone ? " — " : ""}
          {a.toneNote}
        </p>
      )}

    </>
  );
  return (
    <>
      {/* What is said about a finished message: under it, never in it. */}
      {ready && a.note && <p className="mb-0 mt-3 text-base leading-relaxed text-fg-primary">{a.note}</p>}

      <AnswerCorrections answer={a} t={t} />

      {/* «Review my text»: the learner's own text, edit by edit (`review.ts`). */}
      {a.review && <ReviewEdits review={a.review} t={t} onMove={onMove} />}

      <AnswerGlosses answer={a} t={t} context={context} readerLang={readerLang} />

      <AnswerSuggestions answer={a} t={t} voiceT={voiceT} readerLang={readerLang} readsVariety={readsVariety} />

      {a.note && !ready && <p className="mt-3 text-sm text-fg-muted">{a.note}</p>}

      {/* Heidi ANSWERED (or declined) — and the reader may only have wanted
          their words carried across. One tap sends the same line again as a
          translation and leaves the composer on Translate. */}
      {/* The other way round: carried across on the Translate switch, but it
          asks for something to be written. One tap has it written. */}
      {onMove && context && a.asksToWrite && latest && (
        <button
          type="button"
          data-write-instead
          onClick={() => {
            setChatPrefs({ intent: "talk" });
            onMove(context);
          }}
          className="mt-3 inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary transition-colors hover:bg-fg-primary hover:text-surface-page"
        >
          {t.writeInstead}
        </button>
      )}

      {onMove && context && a.mode === "answer" && a.task !== "clarify-reply" && (!ready || a.unasked) && latest && (
        <button
          type="button"
          data-translate-instead
          onClick={() => {
            setChatPrefs({ intent: "translate" });
            onMove(context);
          }}
          className="mt-3 inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary transition-colors hover:bg-fg-primary hover:text-surface-page"
        >
          {t.translateInstead}
        </button>
      )}

      {/* The page the question was really asking for (`wayfinding.ts`): only
          under an answer to a QUESTION, never under a translation, and only
          under the newest answer. */}
      {navT && locale && latest && a.mode === "answer" && pagesFor(context).length > 0 && (
        <div data-chat-ways className="mt-3 flex flex-wrap gap-2">
          {pagesFor(context).map((key) => (
            <Link
              key={key}
              href={href(locale, key)}
              className="inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary no-underline transition-colors hover:bg-fg-primary hover:text-surface-page"
            >
              {navT[key]} →
            </Link>
          ))}
        </div>
      )}

      {/* ONE row of one-tap buttons: the model's suggested replies first
          (latest answer only), then what to DO with the answer, then what to
          LEARN from it — de-duplicated and capped by `answerRow`. */}
      {onMove && (
        <AnswerRow answer={a} t={t} onMove={onMove} replies={onReply ? a.replies : undefined} onReply={onReply} locale={locale} />
      )}

      {/* A situation this message belongs to and the learner has not chosen:
          asked, and added only on their tap (`SituationOffer`). */}
      {onMove && a.situation && scenesT && (
        <SituationOffer scene={a.situation} title={scenesT[a.situation]?.title} t={t.addSituation} locale={locale} />
      )}

      {/* What the gate found — and NOT which model wrote the line. The model
          is still stored with the answer (the review export reads it); a
          learner was shown «Gpt Oss 120B» here, a vendor's identifier that
          tells them nothing they can act on. */}
      {/* The last-resort model answered (`fallback`, set on the server):
          said plainly, because a learner cannot tell a wrong translation
          from a right one. The model itself is still not named here. */}
      {a.fallback && (
        <p data-weak-fallback className="mt-3 rounded-control border border-border-strong px-3 py-2 text-sm text-fg-primary">
          {t.weakFallback}
        </p>
      )}
      {/* Feedback from a model that may not correct this variety (`mayCorrect`): no
          corrections came with it, and silence would read as "no mistakes". */}
      {a.correctionsPaused && (
        <p data-corrections-paused className="mt-3 rounded-control border border-border-strong px-3 py-2 text-sm text-fg-primary">
          {t.correctionsPaused}
        </p>
      )}
      {/* The plan's franc allowance had no room for this turn (`spend/gate.ts`):
          it was answered on the free route. Said under the answer it applies
          to, with when there is room again and the two ways on. */}
      {a.meter && (
        <p data-meter={a.meter.state} className="mt-3 min-w-0 rounded-control border border-border-strong px-3 py-2 text-sm leading-relaxed text-fg-primary">
          {a.meter.state === "own-spent" && a.meter.resetsAt
            ? t.meterOwnSpent
                .replace("{date}", new Date(a.meter.resetsAt).toLocaleDateString(readerLang, { day: "numeric", month: "long" }))
                .replace("{cap}", new Intl.NumberFormat(readerLang, { style: "currency", currency: "USD" }).format(a.meter.capUsd ?? 0))
            : a.meter.state === "own-spent" || a.meter.state === "own-unavailable"
              ? t.meterOwnUnavailable
              : a.meter.state === "spent" && a.meter.resetsAt
                ? t.meterSpent.replace("{date}", new Date(a.meter.resetsAt).toLocaleDateString(readerLang, { day: "numeric", month: "long" }))
                : t.meterUnavailable}
          {locale && (
            <>
              {" "}
              <Link href={href(locale, "plans")} className="font-medium text-link underline underline-offset-4 hover:text-accent">
                {t.meterPlans}
              </Link>
            </>
          )}
        </p>
      )}
      {/* Words the course could not vouch for, even after asking again
          (`domain/chat/doubt.ts`): named, so a doubtful line is never
          presented as checked. */}
      {a.unvouched && a.unvouched.length > 0 && (
        <p data-unvouched className="mt-3 text-sm text-fg-secondary">
          {t.unvouched.replace("{words}", a.unvouched.map((w) => `«${w}»`).join(", "))}
        </p>
      )}
      {a.slips && a.slips.length > 0 && (
        <ul data-slips className="m-0 mt-2 list-none p-0 text-sm text-fg-primary">
          {a.slips.map((slip) => (
            <li key={slip.word}>{t.slip.replace("{word}", slip.word).replace("{means}", slip.means).replace("{meant}", slip.meant)}</li>
          ))}
        </ul>
      )}
      {foreign.length > 0 && (
        <p className="mt-3 border-t border-border-subtle pt-2 font-mono text-caption text-fg-muted">
          {t.checkedFlagged}: {foreign.join(", ")}
        </p>
      )}
    </>
  );
}
