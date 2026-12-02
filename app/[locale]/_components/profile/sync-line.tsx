"use client";

import Link from "next/link";
import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { syncStance } from "@/lib/domain/progress/sync";
import { syncSettingStore } from "../sync/sync-stores";
import { acceptSyncDefault, keepSyncOff, turnSyncOff, turnSyncOn } from "../sync/sync-switch";
import { SyncStatusNote } from "./sync-status-note";

const QUIET = "inline-flex min-h-11 items-center text-sm font-medium text-fg-primary underline underline-offset-4 hover:text-accent disabled:opacity-60";
const PRIMARY =
  "inline-flex min-h-12 w-full items-center justify-center rounded-control bg-action px-5 text-center text-sm font-semibold text-on-action transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto";

/**
 * Where the learner's progress and profile are kept, in one line, with the
 * one tap that changes it.
 *
 * WITH AN ACCOUNT IT FOLLOWS THE ACCOUNT (`SyncSetting`). The line says what
 * is stored, every time, not only on the day it was switched on:
 *
 *   told     on by default since sign-in: the full sentence, «In Ordnung» and
 *            «Nur auf diesem Gerät behalten». Either tap ends the notice.
 *   ask      signed in before the default changed and never chose: the same
 *            sentence as a question. Nothing is sent until they answer.
 *   on, off  their choice, as one quiet line with the way back.
 *
 * While it is on, `SyncStatusNote` adds how the last attempt went: when it
 * got through, that it did not, or that this browser is signed out.
 *
 * Signed out there is nothing to choose; the line says the browser holds it
 * and where an account is made.
 */
export function SyncLine({ t, signedIn, signUpHref }: { t: Dictionary["profile"]["sync"]; signedIn: boolean; signUpHref: string | null }) {
  const setting = useBrowserStore(syncSettingStore);
  const ready = useStorageReady();
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  if (!ready) return <div className="min-h-11" aria-hidden="true" />;

  if (!signedIn) {
    return (
      <p className="mb-0 flex flex-wrap items-center gap-x-3 text-sm leading-relaxed text-fg-muted">
        <span>{t.signedOut}</span>
        {signUpHref && (
          <Link href={signUpHref} prefetch={false} className={QUIET}>
            {t.account} →
          </Link>
        )}
      </p>
    );
  }

  const off = async () => {
    setState("busy");
    setState((await turnSyncOff()) ? "idle" : "failed");
  };
  const failed = state === "failed" && (
    <p role="alert" className="mb-0 mt-2 text-sm text-fg-primary">
      {t.failed}
    </p>
  );
  const stance = syncStance(setting);

  // Seen at sign-in, about to be switched on by `SyncRunner`: a moment, not a state to draw.
  if (stance === "pending") return <div className="min-h-11" aria-hidden="true" />;

  if (stance === "told" || stance === "ask") {
    return (
      <div data-sync-notice className="rounded-control border border-border-strong p-4">
        <p className="mb-0 max-w-measure text-sm leading-relaxed text-fg-primary">{stance === "told" ? t.withAccount : t.ask}</p>
        {/* ONE primary button: the safe default, which keeps the copy and
            changes nothing. «Keep on this device only» deletes the server's
            copy (`turnSyncOff`), so it is the quiet choice, and the sentence
            above says so. A column, never side by side: at 360px the long
            label stood four lines tall beside a one-word neighbour. */}
        <div className="mt-3 flex flex-col items-start gap-1">
          <button type="button" disabled={state === "busy"} onClick={stance === "told" ? acceptSyncDefault : turnSyncOn} className={PRIMARY}>
            {stance === "told" ? t.ok : t.turnOn}
          </button>
          <button type="button" disabled={state === "busy"} onClick={stance === "told" ? () => void off() : keepSyncOff} className={QUIET}>
            {t.keepHere}
          </button>
        </div>
        {stance === "told" && <div className="mt-2"><SyncStatusNote t={t} /></div>}
        {failed}
      </div>
    );
  }

  return (
    <div>
      <p className="mb-0 flex flex-wrap items-center gap-x-3 text-sm leading-relaxed text-fg-muted">
        <span>{stance === "on" ? t.stored : t.onlyHere}</span>
        {stance === "on" ? (
          <button type="button" disabled={state === "busy"} onClick={() => void off()} className={QUIET}>
            {t.keepHere}
          </button>
        ) : (
          <button type="button" onClick={turnSyncOn} className={QUIET}>
            {t.turnOn}
          </button>
        )}
      </p>
      {stance === "on" && <SyncStatusNote t={t} />}
      {failed}
    </div>
  );
}
