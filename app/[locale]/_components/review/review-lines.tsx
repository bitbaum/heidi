"use client";

import Link from "next/link";
import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { MAX_ORIGIN, MAX_SUGGESTION, type Verdict } from "@/lib/domain/review/lines";
import { TextField } from "../shared/text-field";
import { noteVerdict, readerState, setOrigin, useReviewState } from "./review-store";

export type ReviewLine = { index: number; target: string; bridge: string; says: string };

type Sent = "sending" | "noted" | "failed";

/**
 * A scene, line by line, for somebody who speaks the variety: is this how
 * people say it?
 *
 * THREE BUTTONS AND NO ACCOUNT. The reader is doing this as a favour, on a
 * phone, between two other things. One tap answers a line; only «not like
 * this» asks for more, and even then the tap alone is already sent — the
 * better wording is a second, optional step, typed or spoken.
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
  t: Dictionary["nativeReview"];
  micT: Dictionary["chat"];
  locale: Locale;
}) {
  const state = useReviewState();
  const [sent, setSent] = useState<Record<number, Sent>>({});
  const [better, setBetter] = useState<Record<number, string>>({});
  const [origin, setOriginDraft] = useState<string | null>(null);

  const verdictOf = (line: number): Verdict | undefined => state?.verdicts[`${scene}:${line}`];
  const done = lines.filter((line) => verdictOf(line.index)).length;
  const originNow = origin ?? state?.origin ?? "";

  async function send(line: number, verdict: Verdict, suggestion?: string) {
    const reader = readerState();
    noteVerdict(scene, line, verdict);
    setSent((s) => ({ ...s, [line]: "sending" }));
    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reader: reader.id, scene, line, verdict, suggestion, origin: originNow }),
      });
      setSent((s) => ({ ...s, [line]: response.ok ? "noted" : "failed" }));
    } catch {
      setSent((s) => ({ ...s, [line]: "failed" }));
    }
  }

  const choice = (on: boolean) =>
    `inline-flex min-h-11 items-center rounded-control border px-4 text-sm font-medium transition-colors ${on ? "border-fg-primary bg-fg-primary text-surface-page" : "border-border-strong text-fg-primary hover:bg-surface-raised"}`;

  return (
    <div className="mt-8">
      <div className="max-w-measure">
        <label htmlFor="review-origin" className="text-sm font-medium text-fg-primary">
          {t.origin}
        </label>
        <TextField
          id="review-origin"
          multiline={false}
          value={originNow}
          onValueChange={(value) => {
            setOriginDraft(value);
            setOrigin(value);
          }}
          maxLength={MAX_ORIGIN}
          placeholder={t.originExample}
          micT={micT}
          locale={locale}
          className="mt-1"
        />
      </div>

      <p className="mt-8 font-mono text-caption uppercase tracking-caps text-fg-muted" aria-live="polite" data-review-progress>
        {t.progress.replace("{done}", String(done)).replace("{total}", String(lines.length))}
      </p>

      <ol className="mt-3 flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
        {lines.map((line) => {
          const verdict = verdictOf(line.index);
          const status = sent[line.index];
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
                <button type="button" data-verdict="wrong" aria-pressed={verdict === "wrong"} onClick={() => void send(line.index, "wrong", better[line.index])} className={choice(verdict === "wrong")}>
                  ✗ {t.wrong}
                </button>
                <button type="button" data-verdict="unsure" aria-pressed={verdict === "unsure"} onClick={() => void send(line.index, "unsure", better[line.index])} className={choice(verdict === "unsure")}>
                  {t.unsure}
                </button>
              </div>

              {(verdict === "wrong" || verdict === "unsure") && (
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

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        {nextHref && (
          <Link href={nextHref} className="inline-flex min-h-11 items-center rounded-control bg-action px-5 text-sm font-semibold text-on-action hover:opacity-90">
            {t.next}
          </Link>
        )}
        <Link href={indexHref} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
          {t.all}
        </Link>
      </div>
    </div>
  );
}
