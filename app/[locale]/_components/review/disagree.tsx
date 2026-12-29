"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { MAX_REASON } from "@/lib/domain/review/lines";
import { readerState } from "./review-store";
import { TextField } from "../shared/text-field";
import { useCourse } from "../course/course-provider";

type Sent = "sending" | "noted" | "failed";

/**
 * «I don't agree», under a challenge question the player got wrong (owner,
 * 2026-12-16: German has no strict rules, and a player who would have said
 * it another way must be able to say so).
 *
 * Filed with every other «not right?» (`content_reviews`, kind `question`),
 * under the same random browser id, so the owner reads them in one place.
 * The server looks the question up itself; all this sends is which question,
 * which of its answers the player chose, and their reason. The thanks
 * promises that it is read, not that it changes anything.
 */
export function Disagree({
  question,
  chose,
  written,
  t,
  micT,
  locale,
}: {
  /** The practice item's id. */
  question: string;
  /** The answer the player chose, as the question words it («yes»/«no» for a yes-or-no question), or null. */
  chose: string | null;
  written?: string;
  t: Dictionary["play"]["loop"];
  micT: Dictionary["chat"];
  locale: Locale;
}) {
  // The course the question is in (a challenge plays in its own course): the server looks it up there.
  const course = useCourse().id;
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [sent, setSent] = useState<Sent | null>(null);

  async function send() {
    const reader = readerState();
    setSent("sending");
    try {
      const response = await fetch("/api/review/content", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reader: reader.id, course, kind: "question", key: question, verdict: "wrong", chose, written, suggestion: reason, via: reader.via }),
      });
      setSent(response.ok ? "noted" : "failed");
    } catch {
      setSent("failed");
    }
  }

  if (sent === "noted") {
    return (
      <p className="m-0 mt-1 text-sm text-fg-secondary" role="status" data-disagree-noted>
        {t.disagreeThanks}
      </p>
    );
  }
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-11 items-center self-start text-sm text-fg-muted underline underline-offset-4 hover:text-accent" data-disagree>
        {t.disagree}
      </button>
    );
  }
  return (
    <form
      className="mt-1 flex min-w-0 max-w-measure flex-col gap-2 rounded-control border border-border-subtle p-4"
      onSubmit={(event) => {
        event.preventDefault();
        void send();
      }}
      data-disagree-open
    >
      <p className="m-0 text-sm text-fg-secondary">{t.disagreeLead}</p>
      <label htmlFor={`disagree-${question}`} className="text-sm font-medium text-fg-primary">
        {t.disagreeReason}
      </label>
      <TextField multiline id={`disagree-${question}`} ariaLabel={t.disagreeReason} value={reason} onValueChange={setReason} maxLength={MAX_REASON} micT={micT} locale={locale} />
      <button type="submit" disabled={sent === "sending"} className="inline-flex min-h-11 items-center self-start rounded-control bg-action px-5 text-sm font-semibold text-on-action hover:opacity-90 disabled:opacity-50">
        {t.disagreeSend}
      </button>
      {sent === "failed" && (
        <p className="m-0 text-sm text-fg-secondary" role="status">
          {t.disagreeFailed}
        </p>
      )}
    </form>
  );
}
