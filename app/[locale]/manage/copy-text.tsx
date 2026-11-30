"use client";

import { useState } from "react";

/** A message to send, with one button that puts it on the clipboard. Owner page only. The button's words are the catalogue's (`operatorWords(locale).copy`). */
export function CopyText({ text, words }: { text: string; words: { copy: string; copied: string } }) {
  const [done, setDone] = useState(false);
  return (
    <div className="mt-2">
      <p className="mb-0 whitespace-pre-wrap wrap-anywhere rounded-control border border-border-subtle bg-surface-raised p-3 text-sm text-fg-primary">{text}</p>
      <button
        type="button"
        onClick={() => void navigator.clipboard.writeText(text).then(() => setDone(true), () => undefined)}
        className="mt-2 inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised"
      >
        <span aria-live="polite">{done ? words.copied : words.copy}</span>
      </button>
    </div>
  );
}
