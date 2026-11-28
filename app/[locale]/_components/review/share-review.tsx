"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { readerState } from "./review-store";

/**
 * «Do you know somebody else?» — a reader who has just helped is the best
 * way to the next reader, and the only one that reaches a grandmother.
 *
 * The phone's own share sheet where there is one (it has their chats in
 * it), the clipboard otherwise. The invitation's code rides along, so
 * somebody a care home's nurse passes the link to is still counted with
 * that home.
 */
export function ShareReview({ path, t }: { path: string; t: Dictionary["nativeReview"] }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const via = readerState().via;
    const url = `${window.location.origin}${path}${via ? `?via=${via}` : ""}`;
    try {
      if (navigator.share) await navigator.share({ text: t.shareText, url });
      else {
        await navigator.clipboard.writeText(`${t.shareText} ${url}`);
        setCopied(true);
      }
    } catch {
      // They closed the sheet, or the browser refused: nothing was promised.
    }
  }

  return (
    <div className="mt-10 max-w-measure border-t border-border-subtle pt-6" data-review-share>
      <p className="font-medium text-fg-primary">{t.share}</p>
      <button type="button" onClick={() => void share()} className="mt-3 inline-flex min-h-11 items-center rounded-control border border-border-strong px-5 text-sm font-medium text-fg-primary hover:bg-surface-raised">
        {t.shareButton}
      </button>
      <p className="mt-2 min-h-5 text-sm text-fg-muted" role="status">
        {copied ? t.copied : ""}
      </p>
    </div>
  );
}
