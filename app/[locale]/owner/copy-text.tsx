"use client";

import { useState } from "react";

/** A message to send, with one button that puts it on the clipboard. Owner page only. */
export function CopyText({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="mt-2">
      <p className="mb-0 whitespace-pre-wrap wrap-anywhere rounded-control border border-border-subtle bg-surface-raised p-3 text-sm text-fg-primary">{text}</p>
      <button
        type="button"
        onClick={() => void navigator.clipboard.writeText(text).then(() => setDone(true), () => undefined)}
        className="mt-2 inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised"
      >
        {done ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
