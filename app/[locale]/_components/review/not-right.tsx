"use client";

import Link from "next/link";
import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { MAX_ORIGIN, MAX_SUGGESTION, type Verdict } from "@/lib/domain/review/lines";
import { noteVerdict, readerState } from "./review-store";

export type NotRightTarget =
  | { kind: "word" | "atlas" | "lexicon"; key: string }
  /** A scene line: goes to the native-reader route (`line_reviews`), the same place invited readers' answers go. */
  | { kind: "line"; scene: string; line: number };

type Sent = "sending" | "noted" | "failed";

/**
 * «Not right?» — under any word, dialect form or line.
 *
 * WHY EVERYWHERE, AND WHY THIS SMALL. Heidi's dialect content comes from old
 * atlases, dictionaries and drafts that no speaker has checked yet (the page
 * behind «why?» says which is which). The people who notice a mistake are
 * the ones reading it, mid-exercise, with no wish to write an email. So: one
 * quiet link, two answers, an optional wording and an optional «where are
 * you from», and nothing else. No account; the same random browser id as
 * the invited readers, so nobody is named.
 */
export function NotRight({ target, t, whyHref }: { target: NotRightTarget; t: Dictionary["notRight"]; whyHref: string }) {
  const [open, setOpen] = useState(false);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [better, setBetter] = useState("");
  const [origin, setOrigin] = useState("");
  const [sent, setSent] = useState<Sent | null>(null);

  async function send() {
    if (!verdict) return;
    const reader = readerState();
    setSent("sending");
    const body =
      target.kind === "line"
        ? { reader: reader.id, scene: target.scene, line: target.line, verdict, suggestion: better, origin, via: reader.via }
        : { reader: reader.id, kind: target.kind, key: target.key, verdict, suggestion: better, origin, via: reader.via };
    if (target.kind === "line") noteVerdict(target.scene, target.line, verdict);
    try {
      const response = await fetch(target.kind === "line" ? "/api/review" : "/api/review/content", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      setSent(response.ok ? "noted" : "failed");
    } catch {
      setSent("failed");
    }
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-11 items-center text-sm text-fg-muted underline underline-offset-4 hover:text-accent" data-not-right>
        {t.open}
      </button>
    );
  }
  if (sent === "noted") {
    return <p className="m-0 mt-2 text-sm text-fg-secondary" role="status">{t.thanks}</p>;
  }
  const choice = (on: boolean) =>
    `inline-flex min-h-11 items-center rounded-control border px-4 text-sm font-medium transition-colors ${on ? "border-fg-primary bg-fg-primary text-surface-page" : "border-border-strong text-fg-primary hover:bg-surface-raised"}`;
  const field = "mt-1 min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";
  return (
    <div className="mt-2 max-w-measure rounded-control border border-border-subtle p-4" data-not-right-open>
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={verdict === "other"} onClick={() => setVerdict("other")} className={choice(verdict === "other")}>{t.other}</button>
        <button type="button" aria-pressed={verdict === "wrong"} onClick={() => setVerdict("wrong")} className={choice(verdict === "wrong")}>{t.wrong}</button>
      </div>
      {verdict && (
        <form
          className="mt-3"
          onSubmit={(event) => {
            event.preventDefault();
            void send();
          }}
        >
          <label className="block text-sm font-medium text-fg-primary">
            {t.how}
            <input value={better} maxLength={MAX_SUGGESTION} onChange={(e) => setBetter(e.target.value)} className={field} />
          </label>
          <label className="mt-3 block text-sm font-medium text-fg-primary">
            {t.where}
            <input value={origin} maxLength={MAX_ORIGIN} onChange={(e) => setOrigin(e.target.value)} placeholder={t.whereExample} className={field} />
          </label>
          <button type="submit" disabled={sent === "sending"} className="mt-3 inline-flex min-h-11 items-center rounded-control bg-action px-5 text-sm font-semibold text-on-action hover:opacity-90 disabled:opacity-50">{t.send}</button>
          {sent === "failed" && <p className="m-0 mt-2 text-sm text-fg-secondary" role="status">{t.failed}</p>}
        </form>
      )}
      <p className="m-0 mt-3 text-sm text-fg-muted">
        <Link href={whyHref} className="text-link underline underline-offset-4 hover:text-accent">{t.why}</Link>
      </p>
    </div>
  );
}
