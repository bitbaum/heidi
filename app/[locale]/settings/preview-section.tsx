"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";

/**
 * «Preview courses being written», drawn by the settings page for an admin
 * only (the API route checks the role again: `app/api/course/preview`).
 *
 * On, this device may choose every course, the ones still being written
 * included, for 30 days; off, it is back in the site's own course. Either way
 * the page is loaded again, not refreshed: which course a page is in decides
 * the stores its code makes when it loads (`course/current.ts`), and the
 * header's course menu comes and goes with it.
 */
export function PreviewSection({ on, t }: { on: boolean; t: Dictionary["settings"]["course"]["previewPass"] }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const change = async (next: boolean) => {
    setBusy(true);
    setFailed(false);
    try {
      const response = await fetch("/api/course/preview", { method: next ? "POST" : "DELETE" });
      if (!response.ok) throw new Error(String(response.status));
      window.location.reload();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  return (
    <div className="max-w-measure" data-settings="course-preview">
      <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-fg-primary">
        {/* Shows the state asked for while the answer is on its way; the reload shows the real one. */}
        <input type="checkbox" checked={busy ? !on : on} disabled={busy} onChange={(e) => change(e.target.checked)} />
        {t.label}
      </label>
      <p className="mt-1 text-sm leading-relaxed text-fg-secondary">{t.body}</p>
      {failed && (
        <p role="alert" className="mb-0 mt-2 text-sm text-danger">
          {t.failed}
        </p>
      )}
    </div>
  );
}
