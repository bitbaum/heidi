"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { send } from "./api";
import { SeePlan, useWritingMeter, WritingMeter } from "./writing-meter";

type Words = Dictionary["stammtisch"]["assist"];

const PRIMARY = "inline-flex min-h-11 items-center justify-center rounded-control bg-action px-4 text-sm font-medium text-on-action hover:opacity-90";
const QUIET = "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-50";

/**
 * The two writing buttons, beside a message box: «fix my <variety>» and
 * «suggest a reply». NOTHING RUNS UNTIL ONE IS TAPPED: there is no effect
 * here, no timer, no call on typing. What comes back goes into the box, where
 * the person reads and changes it before they send (`exchange/assist.ts`).
 * The line under the buttons says what is sent, and to what.
 *
 * THE METER is always there (`writing-meter.tsx`): what is left today, of
 * how many. At five or fewer it links to the plans; at none the two buttons
 * give way to one, «See Plus». It never opens a dialog and never stops a
 * message from being sent: the box beside it knows nothing of it.
 */
export function AssistButtons({
  t,
  dialect,
  draft,
  onDraft,
  context,
  canReply,
  plansHref,
  onBusy,
  notice = true,
}: {
  t: Words;
  /** The variety's existing name in the reader's language (`dialectName`). */
  dialect: string;
  draft: string;
  onDraft: (text: string) => void;
  context: { conversation: string } | { table: string };
  /**
   * The last line here is somebody else's: there is something to reply to.
   * False (an empty thread, or my own line last) and «suggest a reply» is not
   * drawn at all: Heidi does not suggest that I answer myself.
   */
  canReply: boolean;
  /** The plans page, in the reader's language. */
  plansHref: string;
  /** Told while Heidi is writing, so the box beside it can hold Send for that moment. */
  onBusy?: (busy: boolean) => void;
  /** Say under the buttons what a tap sends. False where the screen says it elsewhere (the messenger's "about" sheet). */
  notice?: boolean;
}) {
  const [busy, setBusy] = useState<"fix" | "reply" | null>(null);
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null);
  const { meter, set } = useWritingMeter();
  const spent = meter !== null && meter.left <= 0;

  async function tap(mode: "fix" | "reply") {
    setBusy(mode);
    onBusy?.(true);
    setNote(null);
    const got = await send<{ text: string; left: number; cap?: number }>("/api/stammtisch/assist", mode === "fix" ? { mode, draft } : { mode, ...context });
    setBusy(null);
    onBusy?.(false);
    if (got.ok) {
      onDraft(got.body.text);
      set(got.body.left, got.body.cap);
    } else if (got.code === "spent") {
      // The meter says it, with the way to more: not an error.
      set(0);
    } else {
      const e = t.errors as Record<string, string>;
      // `own-last` is not a failure: the other person simply has not written yet.
      setNote({ text: e[got.code === "own-last" ? "ownLast" : got.code] ?? t.errors.network, bad: got.code !== "own-last" });
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-2" data-assist>
      <div className="flex flex-wrap gap-2">
        {spent ? (
          <SeePlan t={t} meter={meter} plansHref={plansHref} className={PRIMARY} />
        ) : (
          <>
            <button type="button" className={QUIET} disabled={busy !== null || !draft.trim()} onClick={() => tap("fix")}>
              {busy === "fix" ? t.working : fill(t.fix, { dialect })}
            </button>
            {canReply && (
              <button type="button" className={QUIET} disabled={busy !== null} onClick={() => tap("reply")} data-assist-reply>
                {busy === "reply" ? t.working : t.reply}
              </button>
            )}
          </>
        )}
      </div>
      <WritingMeter t={t} meter={meter} plansHref={plansHref} />
      {notice && <p className="mb-0 max-w-measure text-xs leading-relaxed text-fg-muted">{t.notice}</p>}
      {note && <p role={note.bad ? "alert" : "status"} className={`mb-0 text-sm ${note.bad ? "font-medium text-danger" : "text-fg-secondary"}`}>{note.text}</p>}
    </div>
  );
}
