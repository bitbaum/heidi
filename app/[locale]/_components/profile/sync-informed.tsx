"use client";

import { useEffect } from "react";
import { noteInformed } from "../sync/sync-switch";

/**
 * The one line, on the sign-in and sign-up screens, that says what an account
 * stores — and the note that it was shown.
 *
 * Progress follows the account by default (`SyncSetting`). A default is only
 * fair to somebody who was told, so the telling and the record of it are one
 * component: the line cannot be on the page without the note being written,
 * and the note is never written anywhere the line is not. Nothing is sent by
 * it, and a browser that already chose keeps its choice.
 */
export function SyncInformed({ line }: { line: string }) {
  useEffect(() => {
    noteInformed();
  }, []);
  return (
    <p data-sync-line className="mt-6 max-w-measure rounded-control border border-border-subtle p-4 text-sm leading-relaxed text-fg-secondary">
      {line}
    </p>
  );
}
