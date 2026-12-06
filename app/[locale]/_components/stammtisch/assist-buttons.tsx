"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { send } from "./api";

type Words = Dictionary["stammtisch"]["assist"];

const QUIET = "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-50";

/**
 * The two writing buttons, beside a message box: «fix my <variety>» and
 * «suggest a reply». NOTHING RUNS UNTIL ONE IS TAPPED: there is no effect
 * here, no timer, no call on typing. What comes back goes into the box, where
 * the person reads and changes it before they send (`exchange/assist.ts`).
 * The line under the buttons says what is sent, and to what.
 */
export function AssistButtons({
  t,
  dialect,
  draft,
  onDraft,
  context,
  onBusy,
}: {
  t: Words;
  /** The variety's existing name in the reader's language (`dialectName`). */
  dialect: string;
  draft: string;
  onDraft: (text: string) => void;
  context: { conversation: string } | { table: string };
  /** Told while Heidi is writing, so the box beside it can hold Send for that moment. */
  onBusy?: (busy: boolean) => void;
}) {
  const [busy, setBusy] = useState<"fix" | "reply" | null>(null);
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null);

  async function tap(mode: "fix" | "reply") {
    setBusy(mode);
    onBusy?.(true);
    setNote(null);
    const got = await send<{ text: string; left: number }>("/api/stammtisch/assist", mode === "fix" ? { mode, draft } : { mode, ...context });
    setBusy(null);
    onBusy?.(false);
    if (got.ok) {
      onDraft(got.body.text);
      setNote({ text: fill(t.left, { n: String(got.body.left) }), bad: false });
    } else {
      const e = t.errors as Record<string, string>;
      setNote({ text: e[got.code] ?? t.errors.network, bad: true });
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-2" data-assist>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={QUIET} disabled={busy !== null || !draft.trim()} onClick={() => tap("fix")}>
          {busy === "fix" ? t.working : fill(t.fix, { dialect })}
        </button>
        <button type="button" className={QUIET} disabled={busy !== null} onClick={() => tap("reply")}>
          {busy === "reply" ? t.working : t.reply}
        </button>
      </div>
      <p className="mb-0 max-w-measure text-xs leading-relaxed text-fg-muted">{t.notice}</p>
      {note && <p role={note.bad ? "alert" : "status"} className={`mb-0 text-sm ${note.bad ? "font-medium text-danger" : "text-fg-secondary"}`}>{note.text}</p>}
    </div>
  );
}
