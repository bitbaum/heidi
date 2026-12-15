"use client";

import { useId, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { REPORT_NOTE_MAX } from "@/lib/domain/exchange/report-note";
import { TextField } from "../../shared/text-field";
import { send } from "../api";

type Words = Dictionary["stammtisch"]["exchange"];
const REASONS = ["insult", "sexual", "threat", "hate", "other"] as const;
const BUTTON = "inline-flex min-h-11 items-center justify-center rounded-control px-4 font-medium disabled:opacity-50";

/** What was done, as the key of the line that says what happens next. */
export type Reported = "reported" | "reportedBlocked" | "blockedOnly";

/**
 * Report or block one profile, from the partners or from a conversation's
 * top bar: the content of a sheet (`ModalSheet`), so nothing of the page sits
 * on its buttons. Two separate choices, each said in words before it is
 * made (`exchange/service.ts`, `report`): a report goes to the team and
 * takes the person off MY lists; a block hides us from each other, and
 * happens only when its box is ticked or «Only block» is pressed.
 *
 * The same box reports a member of a study group (`groups/group-safety.tsx`):
 * it is handed its own `lead` and its own `post`, because there a report does
 * not take anybody off a list (`social/moderation.ts`).
 */
export function ReportBox({
  t,
  micT,
  locale,
  name,
  profile,
  conversation,
  onDone,
  onCancel,
  lead,
  post,
}: {
  t: Words;
  micT: Dictionary["chat"];
  locale: Locale;
  name: string;
  profile: string;
  conversation?: string;
  onDone: (done: Reported) => void;
  onCancel: () => void;
  /** What happens after sending, when it is not the exchange's. */
  lead?: string;
  /** Where the report goes, when not to the exchange: true when it was taken. */
  post?: (fields: { reason?: string; note?: string; block: boolean }) => Promise<boolean>;
}) {
  const [reason, setReason] = useState<(typeof REASONS)[number] | null>(null);
  const [note, setNote] = useState("");
  const [block, setBlock] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const noteId = useId();

  async function go(only: boolean) {
    setBusy(true);
    setError(false);
    const fields = only ? { block: true } : { reason: reason ?? undefined, block, note: note.trim() || undefined };
    const ok = post ? await post(fields).catch(() => false) : (await send("/api/stammtisch/exchange/report", { profile, conversation, ...fields })).ok;
    setBusy(false);
    if (ok) onDone(only ? "blockedOnly" : block ? "reportedBlocked" : "reported");
    else setError(true);
  }

  return (
    <div className="flex min-w-0 flex-col gap-4" data-exchange-report>
      <p className="mb-0 text-sm leading-relaxed text-fg-secondary wrap-anywhere">{lead ?? fill(t.reportLead, { name })}</p>
      <fieldset className="m-0 flex min-w-0 flex-col gap-1 border-0 p-0">
        <legend className="mb-1 p-0 text-sm font-medium text-fg-primary">{t.reportWhy}</legend>
        {REASONS.map((r) => (
          <label key={r} className="flex min-h-11 items-center gap-3 text-base text-fg-primary">
            <input type="radio" name="exchange-reason" className="h-5 w-5 shrink-0" checked={reason === r} onChange={() => setReason(r)} />
            {t.reasons[r]}
          </label>
        ))}
      </fieldset>
      <div className="flex min-w-0 flex-col gap-1">
        <label htmlFor={noteId} className="text-sm font-medium text-fg-primary">{t.reportNote}</label>
        <TextField id={noteId} value={note} onValueChange={(next) => setNote(Array.from(next).slice(0, REPORT_NOTE_MAX).join(""))} maxLength={REPORT_NOTE_MAX} micT={micT} locale={locale} />
        <p className="mb-0 text-xs text-fg-muted">{fill(t.reportNoteHint, { n: String(REPORT_NOTE_MAX) })}</p>
      </div>
      <label className="flex min-h-11 items-start gap-3 text-base text-fg-primary">
        <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0" checked={block} onChange={(e) => setBlock(e.target.checked)} />
        <span className="min-w-0 wrap-anywhere">{fill(t.block, { name })}</span>
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`${BUTTON} bg-action text-on-action hover:opacity-90`} disabled={busy || !reason} onClick={() => go(false)} data-exchange-report-send>{block ? t.sendAndBlock : t.send}</button>
        <button type="button" className={`${BUTTON} border border-border-strong text-fg-primary hover:bg-surface-page`} disabled={busy} onClick={() => go(true)}>{t.blockOnly}</button>
        <button type="button" className={`${BUTTON} text-fg-secondary underline underline-offset-4`} onClick={onCancel}>{t.cancel}</button>
      </div>
      {!reason && <p className="mb-0 text-xs text-fg-muted">{t.reportPick}</p>}
      {error && <p role="alert" className="mb-0 text-sm font-medium text-danger">{t.errors.network}</p>}
    </div>
  );
}
