"use client";

import Link from "next/link";
import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { MAX_ORIGIN, MAX_SUGGESTION, type Verdict } from "@/lib/domain/review/lines";
import { TextField } from "../shared/text-field";
import { RecordLine, TakeBack } from "./record-line";
import { noteVerdict, readerState, setOrigin, useReviewState } from "./review-store";
import { ShareReview } from "./share-review";

export type ReviewLine = { index: number; target: string; bridge: string; says: string };

type Sent = "sending" | "noted" | "failed";

/**
 * A scene, line by line, for somebody who speaks the variety: is this how
 * people say it?
 *
 * WHO IS READING. Somebody who was sent a link — by a friend, by the head
 * of their care home, in a group chat — and opened it on a phone between
 * two other things. They owe this page nothing. So:
 *
 *   — one tap answers a line, and it is saved at that tap: stopping after
 *     three lines loses nothing, and the page says so;
 *   — after «that is how we say it» the next unanswered line comes into
 *     view by itself, so twenty lines are twenty taps and no scrolling;
 *   — «fine, but I say it differently» is its own answer, because a reader
 *     from the Oberland should not have to call a city line WRONG to tell
 *     us theirs (`VERDICTS` for what that does to the count);
 *   — nothing about the reader is asked until the lines are behind them.
 *
 * Nothing here changes what learners see. It goes to the people who write
 * the lines (`/api/owner/reviews`), and the page says so.
 */
export function ReviewLines({
  scene,
  lines,
  tag,
  bridgeTag,
  nextHref,
  indexHref,
  sharePath,
  t,
  micT,
  locale,
}: {
  scene: string;
  lines: readonly ReviewLine[];
  tag: string;
  bridgeTag: string;
  nextHref?: string;
  indexHref: string;
  /** The page to pass on: the list of every scene. */
  sharePath: string;
  t: Dictionary["nativeReview"];
  micT: Dictionary["chat"];
  locale: Locale;
}) {
  const state = useReviewState();
  const [sent, setSent] = useState<Record<number, Sent>>({});
  const [better, setBetter] = useState<Record<number, string>>({});
  const [origin, setOriginDraft] = useState<string | null>(null);
  const [originSent, setOriginSent] = useState<Sent | null>(null);
  /** The one line whose recorder is open: one microphone at a time. */
  const [recording, setRecording] = useState<number | null>(null);
  /** Lines whose recording was taken back in this visit: said once, where the reader did it. */
  const [takenBack, setTakenBack] = useState<readonly number[]>([]);

  const verdictOf = (line: number): Verdict | undefined => state?.verdicts[`${scene}:${line}`];
  const recorded = (line: number): boolean => state?.recorded?.includes(`${scene}:${line}`) ?? false;
  const done = lines.filter((line) => verdictOf(line.index)).length;
  const originNow = origin ?? state?.origin ?? "";

  async function post(body: object): Promise<boolean> {
    try {
      const response = await fetch("/api/review", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      return response.ok;
    } catch {
      return false;
    }
  }

  async function send(line: number, verdict: Verdict, suggestion?: string) {
    const reader = readerState();
    noteVerdict(scene, line, verdict);
    setSent((s) => ({ ...s, [line]: "sending" }));
    if (verdict === "ok") {
      // On to the next line nobody has answered, without a scroll of the thumb.
      const next = lines.find((l) => l.index > line && !verdictOf(l.index));
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (next) document.querySelector(`[data-review-line="${next.index}"]`)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }
    const ok = await post({ reader: reader.id, scene, line, verdict, suggestion, origin: reader.origin, via: reader.via });
    setSent((s) => ({ ...s, [line]: ok ? "noted" : "failed" }));
  }

  async function sendOrigin() {
    setOrigin(originNow);
    setOriginSent("sending");
    setOriginSent((await post({ reader: readerState().id, origin: originNow })) ? "noted" : "failed");
  }

  const choice = (on: boolean) =>
    `inline-flex min-h-11 items-center rounded-control border px-4 text-sm font-medium transition-colors ${on ? "border-fg-primary bg-fg-primary text-surface-page" : "border-border-strong text-fg-primary hover:bg-surface-raised"}`;

  return (
    <div className="mt-8">
      <p className="max-w-measure text-sm leading-relaxed text-fg-secondary">{t.partial}</p>
      <p className="mt-6 font-mono text-caption uppercase tracking-caps text-fg-muted" aria-live="polite" data-review-progress>
        {t.progress.replace("{done}", String(done)).replace("{total}", String(lines.length))}
      </p>

      <ol className="mt-3 flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
        {lines.map((line) => {
          const verdict = verdictOf(line.index);
          const status = sent[line.index];
          const asks = verdict === "other" || verdict === "wrong" || verdict === "unsure";
          return (
            <li key={line.index} data-review-line={line.index} className="min-w-0 py-6">
              <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">{line.says}</p>
              <p lang={tag} className="mt-1 wrap-anywhere font-heading text-xl font-semibold leading-snug tracking-display text-dialect">
                {line.target}
              </p>
              <p lang={bridgeTag} className="mt-1 wrap-anywhere text-base leading-snug text-fg-secondary">
                {t.meant} {line.bridge}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" data-verdict="ok" aria-pressed={verdict === "ok"} onClick={() => void send(line.index, "ok")} className={choice(verdict === "ok")}>
                  ✓ {t.ok}
                </button>
                <button type="button" data-verdict="other" aria-pressed={verdict === "other"} onClick={() => void send(line.index, "other", better[line.index])} className={choice(verdict === "other")}>
                  {t.other}
                </button>
                <button type="button" data-verdict="wrong" aria-pressed={verdict === "wrong"} onClick={() => void send(line.index, "wrong", better[line.index])} className={choice(verdict === "wrong")}>
                  ✗ {t.wrong}
                </button>
                {/* Quieter than the three: it is the way past a line, not an answer to it. */}
                <button
                  type="button"
                  data-verdict="unsure"
                  aria-pressed={verdict === "unsure"}
                  onClick={() => void send(line.index, "unsure", better[line.index])}
                  className={`inline-flex min-h-11 items-center px-2 text-sm underline underline-offset-4 ${verdict === "unsure" ? "font-semibold text-fg-primary" : "text-fg-muted hover:text-fg-primary"}`}
                >
                  {t.unsure}
                </button>
              </div>

              {asks && (
                <form
                  className="mt-4 max-w-measure"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void send(line.index, verdict, better[line.index]);
                  }}
                >
                  <label htmlFor={`better-${line.index}`} className="text-sm font-medium text-fg-primary">
                    {t.better}
                  </label>
                  <TextField
                    id={`better-${line.index}`}
                    multiline={false}
                    value={better[line.index] ?? ""}
                    onValueChange={(value) => setBetter((b) => ({ ...b, [line.index]: value }))}
                    maxLength={MAX_SUGGESTION}
                    micT={micT}
                    locale={locale}
                    className="mt-1"
                  />
                  <button type="submit" className="mt-2 inline-flex min-h-11 items-center rounded-control bg-action px-5 text-sm font-semibold text-on-action hover:opacity-90">
                    {t.send}
                  </button>
                </form>
              )}

              <p className="mt-2 min-h-5 text-sm text-fg-muted" role="status" data-review-status={status ?? ""}>
                {status === "noted" ? t.noted : status === "failed" ? t.failed : ""}
              </p>

              {/* Only on a line the reader ACCEPTED: a line somebody calls wrong
                  is not a line to record. Quiet, and after the verdict — the
                  tap is the favour asked; the voice is a second, optional one. */}
              {(verdict === "ok" || verdict === "other") &&
                (recorded(line.index) && recording !== line.index ? (
                  <TakeBack scene={scene} line={line.index} t={t.record} onTaken={() => setTakenBack((lines) => [...lines, line.index])} />
                ) : recording === line.index ? (
                  <RecordLine
                    scene={scene}
                    line={line.index}
                    t={t.record}
                    onSent={() => {
                      setRecording(null);
                      setTakenBack((lines) => lines.filter((index) => index !== line.index));
                    }}
                  />
                ) : takenBack.includes(line.index) ? (
                  <p className="mt-3 text-sm text-fg-muted" role="status" data-record-status="taken-back">
                    {t.record.takenBack}
                  </p>
                ) : (
                  <button
                    type="button"
                    data-record="open"
                    onClick={() => setRecording(line.index)}
                    className="mt-1 inline-flex min-h-11 items-center text-left text-sm text-fg-secondary underline underline-offset-4 hover:text-fg-primary"
                  >
                    {t.record.offer}
                  </button>
                ))}
            </li>
          );
        })}
      </ol>

      {done === lines.length && lines.length > 0 && (
        <div className="mt-8 max-w-measure" data-review-done>
          <p className="font-heading text-lg font-semibold text-fg-primary">{t.done}</p>
          <p className="mt-1 text-fg-secondary">{t.doneLead}</p>
        </div>
      )}

      {/* Only once they have given something: who they are comes after what they know. */}
      {done > 0 && (
        <form
          className="mt-8 max-w-measure"
          data-review-origin
          onSubmit={(event) => {
            event.preventDefault();
            void sendOrigin();
          }}
        >
          <label htmlFor="review-origin" className="text-sm font-medium text-fg-primary">
            {t.origin}
          </label>
          <p className="mt-1 text-sm leading-relaxed text-fg-muted">{t.originWhy}</p>
          <TextField
            id="review-origin"
            multiline={false}
            value={originNow}
            onValueChange={setOriginDraft}
            maxLength={MAX_ORIGIN}
            placeholder={t.originExample}
            micT={micT}
            locale={locale}
            className="mt-2"
          />
          <button type="submit" className="mt-2 inline-flex min-h-11 items-center rounded-control border border-border-strong px-5 text-sm font-medium text-fg-primary hover:bg-surface-raised">
            {t.send}
          </button>
          <p className="mt-2 min-h-5 text-sm text-fg-muted" role="status" data-origin-status={originSent ?? ""}>
            {originSent === "noted" ? t.noted : originSent === "failed" ? t.failed : ""}
          </p>
        </form>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        {nextHref && (
          <Link href={nextHref} className="inline-flex min-h-11 items-center rounded-control bg-action px-5 text-sm font-semibold text-on-action hover:opacity-90">
            {t.next}
          </Link>
        )}
        <Link href={indexHref} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
          {t.all}
        </Link>
      </div>

      {done > 0 && <ShareReview path={sharePath} t={t} />}
    </div>
  );
}
