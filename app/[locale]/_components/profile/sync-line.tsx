"use client";

import Link from "next/link";
import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { keepsWithAccount, syncStance } from "@/lib/domain/progress/sync";
import { syncSettingStore } from "../sync/sync-stores";
import { turnSyncOff, turnSyncOn } from "../sync/sync-switch";
import { SyncStatusNote } from "./sync-status-note";

const QUIET = "inline-flex min-h-11 items-center text-sm font-medium text-fg-primary underline underline-offset-4 hover:text-accent disabled:opacity-60";

/**
 * Where the learner's progress and profile are kept, in one line, with the
 * one tap that changes it.
 *
 * WITH AN ACCOUNT it is always one status line and one quiet link, never a
 * question with two buttons:
 *
 *   saved    «Saved with your account» (their choice, or the default: no
 *            choice stored counts as saved), with «Keep on this device only».
 *   device   «Saved on this device only» (their stored choice, `on: false`),
 *            with «Save with the account».
 *
 * While it is saved, `SyncStatusNote` adds how the last attempt went: when it
 * got through, that it did not, or that this browser is signed out. «Delete
 * everything synced» is the separate action in `SyncSection`.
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

  // Saved with the account unless the learner chose «device only»: no record
  // yet (`ask`) is the default and counts as saved; `SyncRunner` writes the
  // record once it sees the session. Only a stored `on: false` reads as device-only.
  const saved = keepsWithAccount(setting, true);

  return (
    <div>
      <p className="mb-0 flex flex-wrap items-center gap-x-3 text-sm leading-relaxed text-fg-muted">
        <span>{saved ? t.stored : t.onlyHere}</span>
        {saved ? (
          <button type="button" disabled={state === "busy"} onClick={() => void off()} className={QUIET}>
            {t.keepHere}
          </button>
        ) : (
          <button type="button" onClick={turnSyncOn} className={QUIET}>
            {t.turnOn}
          </button>
        )}
      </p>
      {saved && <SyncStatusNote t={t} />}
      {failed}
    </div>
  );
}
