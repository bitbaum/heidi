"use client";

import { useState, useSyncExternalStore } from "react";
import { CTA } from "../shared/cta";

const QUIET = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";
const OUTLINED = "inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised";
const never = () => () => undefined;

/**
 * A message for the team, with the quickest way to send it as the one filled
 * button: the phone's own share sheet (WhatsApp and the like) where there is
 * one, the clipboard on a computer. A mail with the text in it beside it.
 */
export function ShareMessage({ text, subject, words, quiet = false }: { text: string; subject: string; /** Outlined: another button on the screen is the main one. */ quiet?: boolean; words: { share: string; copy: string; copied: string; byMail: string } }) {
  const main = quiet ? OUTLINED : CTA;
  const [copied, setCopied] = useState(false);
  const canShare = useSyncExternalStore(never, () => typeof navigator.share === "function", () => false);
  const copy = () => void navigator.clipboard.writeText(text).then(() => setCopied(true), () => undefined);
  const label = <span aria-live="polite">{copied ? words.copied : words.copy}</span>;
  return (
    <div className="mt-2" data-share-message>
      <p className="m-0 whitespace-pre-wrap wrap-anywhere rounded-control border border-border-subtle bg-surface-base p-4 text-base leading-relaxed text-fg-primary">{text}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        {canShare ? (
          // Closing the share sheet without choosing is an answer, not an error.
          <button type="button" onClick={() => void navigator.share({ text }).catch(() => undefined)} className={main}>{words.share}</button>
        ) : (
          <button type="button" onClick={copy} className={main}>{label}</button>
        )}
        {canShare && <button type="button" onClick={copy} className={QUIET}>{label}</button>}
        <a href={`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`} className={QUIET}>{words.byMail}</a>
      </div>
    </div>
  );
}
