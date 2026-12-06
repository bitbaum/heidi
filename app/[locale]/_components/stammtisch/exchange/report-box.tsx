"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { send } from "../api";

type Words = Dictionary["stammtisch"]["exchange"];
const REASONS = ["insult", "sexual", "threat", "hate", "other"] as const;
const BUTTON = "inline-flex min-h-11 items-center justify-center rounded-control px-4 font-medium disabled:opacity-50";

/**
 * Report or block one profile, from the list or from a conversation. A
 * report hides them from me at once and goes to the owner's queue; a block
 * hides us from each other everywhere (`exchange/service.ts`, `report`).
 */
export function ReportBox({ t, name, profile, conversation, onDone, onCancel }: { t: Words; name: string; profile: string; conversation?: string; onDone: () => void; onCancel: () => void }) {
  const [reason, setReason] = useState<(typeof REASONS)[number] | null>(null);
  const [block, setBlock] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function go(only: boolean) {
    setBusy(true);
    setError(false);
    const got = await send("/api/stammtisch/exchange/report", only ? { profile, conversation, block: true } : { profile, conversation, reason, block });
    setBusy(false);
    if (got.ok) onDone();
    else setError(true);
  }

  return (
    <section role="dialog" aria-label={fill(t.report, { name })} className="flex min-w-0 flex-col gap-3 rounded-control border border-border-strong bg-surface-raised p-4" data-exchange-report>
      <p className="mb-0 font-medium text-fg-primary wrap-anywhere">{fill(t.report, { name })}</p>
      <p className="mb-0 text-sm text-fg-secondary wrap-anywhere">{fill(t.reportLead, { name })}</p>
      <fieldset className="m-0 flex min-w-0 flex-col gap-1 border-0 p-0">
        {REASONS.map((r) => (
          <label key={r} className="flex min-h-11 items-center gap-3 text-base text-fg-primary">
            <input type="radio" name="exchange-reason" className="h-5 w-5" checked={reason === r} onChange={() => setReason(r)} />
            {t.reasons[r]}
          </label>
        ))}
      </fieldset>
      <label className="flex min-h-11 items-center gap-3 text-base text-fg-primary">
        <input type="checkbox" className="h-5 w-5" checked={block} onChange={(e) => setBlock(e.target.checked)} />
        {t.block}
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`${BUTTON} bg-action text-on-action hover:opacity-90`} disabled={busy || !reason} onClick={() => go(false)}>{t.send}</button>
        <button type="button" className={`${BUTTON} border border-border-strong text-fg-primary hover:bg-surface-page`} disabled={busy} onClick={() => go(true)}>{t.blockOnly}</button>
        <button type="button" className={`${BUTTON} text-fg-secondary underline underline-offset-4`} onClick={onCancel}>{t.cancel}</button>
      </div>
      {error && <p role="alert" className="mb-0 text-sm font-medium text-danger">{t.errors.network}</p>}
    </section>
  );
}
