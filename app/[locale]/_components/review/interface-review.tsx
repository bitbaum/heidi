"use client";

import Link from "next/link";
import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { MAX_SUGGESTION, type Verdict } from "@/lib/domain/review/lines";
import { TextField } from "../shared/text-field";
import { noteUiVerdict, readerState, useReviewState } from "./review-store";

export type UiSentence = { key: string; text: string; meant?: string };

type Sent = "sending" | "noted" | "failed";

/**
 * One round of Heidi's own sentences in one language, for somebody who
 * speaks it: does it sound right? The same reader, the same taps and the
 * same promises as the course lines (`ReviewLines`): one tap answers, it is
 * saved at that tap, and stopping loses nothing.
 */
export function InterfaceReview({
  locale,
  referenceName,
  sentences,
  t,
  micT,
  moreHref,
}: {
  locale: string;
  /** The reference language's own name, for «Meant (Deutsch):». */
  referenceName: string;
  sentences: readonly UiSentence[];
  t: Dictionary["interfaceReview"] & Pick<Dictionary["nativeReview"], "unsure" | "better" | "send" | "noted" | "failed">;
  micT: Dictionary["chat"];
  moreHref: string;
}) {
  const state = useReviewState();
  const [sent, setSent] = useState<Record<string, Sent>>({});
  const [better, setBetter] = useState<Record<string, string>>({});
  const verdictOf = (key: string): Verdict | undefined => state?.verdicts[`ui:${locale}:${key}`];
  const done = sentences.filter((s) => verdictOf(s.key)).length;

  async function send(key: string, verdict: Verdict, suggestion?: string) {
    const reader = readerState();
    noteUiVerdict(locale, key, verdict);
    setSent((s) => ({ ...s, [key]: "sending" }));
    if (verdict === "ok") {
      const next = sentences.find((s, i) => i > sentences.findIndex((x) => x.key === key) && !verdictOf(s.key));
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (next) document.querySelector(`[data-ui-sentence="${CSS.escape(next.key)}"]`)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }
    let ok = false;
    try {
      const response = await fetch("/api/review/interface", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reader: reader.id, locale, key, verdict, suggestion, via: reader.via }),
      });
      ok = response.ok;
    } catch {
      ok = false;
    }
    setSent((s) => ({ ...s, [key]: ok ? "noted" : "failed" }));
  }

  const choice = (on: boolean) =>
    `inline-flex min-h-11 items-center rounded-control border px-4 text-sm font-medium transition-colors ${on ? "border-fg-primary bg-fg-primary text-surface-page" : "border-border-strong text-fg-primary hover:bg-surface-raised"}`;

  return (
    <div className="mt-8">
      <p className="max-w-measure text-sm leading-relaxed text-fg-secondary">{t.round.replace("{n}", String(sentences.length))}</p>
      <p className="mt-1 max-w-measure text-sm leading-relaxed text-fg-muted">{t.placeholders}</p>
      <p className="mt-6 font-mono text-caption uppercase tracking-caps text-fg-muted" aria-live="polite" data-ui-progress>
        {done} / {sentences.length}
      </p>
      <ol className="mt-3 flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
        {sentences.map((s) => {
          const verdict = verdictOf(s.key);
          const status = sent[s.key];
          const asks = verdict === "other" || verdict === "wrong" || verdict === "unsure";
          return (
            <li key={s.key} data-ui-sentence={s.key} className="min-w-0 py-6">
              <p lang={locale} className="wrap-anywhere text-lg font-semibold leading-snug text-fg-primary">{s.text}</p>
              {s.meant && s.meant !== s.text && (
                <p className="mt-1 wrap-anywhere text-sm leading-snug text-fg-secondary">
                  {t.meant.replace("{language}", referenceName)} {s.meant}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" aria-pressed={verdict === "ok"} onClick={() => void send(s.key, "ok")} className={choice(verdict === "ok")}>✓ {t.ok}</button>
                <button type="button" aria-pressed={verdict === "other"} onClick={() => void send(s.key, "other", better[s.key])} className={choice(verdict === "other")}>{t.other}</button>
                <button type="button" aria-pressed={verdict === "wrong"} onClick={() => void send(s.key, "wrong", better[s.key])} className={choice(verdict === "wrong")}>✗ {t.wrong}</button>
                <button type="button" aria-pressed={verdict === "unsure"} onClick={() => void send(s.key, "unsure", better[s.key])} className="inline-flex min-h-11 items-center px-2 text-sm text-fg-muted underline underline-offset-4">{t.unsure}</button>
              </div>
              {asks && (
                <form
                  className="mt-4 max-w-measure"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void send(s.key, verdict, better[s.key]);
                  }}
                >
                  <label htmlFor={`ui-better-${s.key}`} className="text-sm font-medium text-fg-primary">{t.better}</label>
                  <TextField
                    id={`ui-better-${s.key}`}
                    multiline={false}
                    value={better[s.key] ?? ""}
                    onValueChange={(value) => setBetter((b) => ({ ...b, [s.key]: value }))}
                    maxLength={MAX_SUGGESTION}
                    micT={micT}
                    locale={locale as Locale}
                    className="mt-1"
                  />
                  <button type="submit" className="mt-2 inline-flex min-h-11 items-center rounded-control bg-action px-5 text-sm font-semibold text-on-action hover:opacity-90">{t.send}</button>
                </form>
              )}
              <p className="mt-2 min-h-5 text-sm text-fg-muted" role="status">
                {status === "noted" ? t.noted : status === "failed" ? t.failed : ""}
              </p>
            </li>
          );
        })}
      </ol>
      {done === sentences.length && sentences.length > 0 && (
        <div className="mt-8">
          <p className="font-heading text-lg font-semibold text-fg-primary">{t.done}</p>
          <Link href={moreHref} className="mt-3 inline-flex min-h-11 items-center rounded-control border border-border-strong px-5 text-sm font-medium text-fg-primary hover:bg-surface-raised">{t.more}</Link>
        </div>
      )}
    </div>
  );
}
