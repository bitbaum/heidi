"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { useStorageReady } from "@/lib/browser/store";
import { turnSyncOff } from "../_components/sync/sync-switch";

/**
 * Delete everything synced — the one separate, destructive action.
 *
 * WHERE progress is kept is ONE control, `SyncLine` («Save with the account /
 * Keep on this device only»), which reads and writes the same stored choice as
 * before (`heidi.sync.v1`), so a person who chose «only here» keeps that
 * choice. This is not a second switch: it removes every device's copy from the
 * server and nothing else; the records on this device stay as they are.
 */
export function SyncSection({ t, signedIn }: { t: Dictionary["sync"]; signedIn: boolean }) {
  const ready = useStorageReady();
  const [state, setState] = useState<"idle" | "busy" | "failed" | "deleted">("idle");

  if (!ready || !signedIn) return null;

  const remove = async () => {
    setState("busy");
    setState((await turnSyncOff(true)) ? "deleted" : "failed");
  };

  return (
    <div className="mt-6 border-t border-border-subtle pt-6">
      <button
        type="button"
        disabled={state === "busy"}
        onClick={() => void remove()}
        className="inline-flex min-h-11 items-center rounded-control border border-danger px-5 text-sm font-medium text-danger transition-colors hover:bg-danger hover:text-surface-page disabled:opacity-60"
      >
        {t.deleteAll}
      </button>
      {state === "deleted" && <p className="mt-3 text-sm text-fg-secondary">{t.deleted}</p>}
      {state === "failed" && (
        <p role="alert" className="mt-3 text-sm text-fg-secondary">
          {t.failed}
        </p>
      )}
    </div>
  );
}
