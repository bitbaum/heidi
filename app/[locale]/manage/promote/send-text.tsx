"use client";

import { useState, useSyncExternalStore } from "react";
import { SEND_WITH, sendUrl, type SendWith } from "@/lib/kits/promote/send";

export type SendWords = { send: string; copy: string; copied: string; or: string; means: string; sms: string; mail: string; subject: string };

const BUTTON = "inline-flex min-h-12 flex-1 items-center justify-center rounded-control px-4 text-base font-semibold";
const CHIP = "inline-flex min-h-11 items-center rounded-control border border-border-subtle px-4 text-sm font-medium text-fg-primary hover:border-border-strong";
const never = () => () => undefined;

/**
 * One ready text: what goes out, what it means, and the ways to send it.
 * «Send» opens the phone's own share sheet; where there is none (most
 * computers) copying is the one button. Nothing is sent by us.
 */
export function SendText({ text, link, lang, means, readerLang, words, spoken = false }: { text: string; link: string | null; lang: string; means: string | null; readerLang: string; words: SendWords; spoken?: boolean }) {
  const [copied, setCopied] = useState(false);
  const canShare = useSyncExternalStore(never, () => typeof navigator.share === "function", () => false);
  const copy = () => void navigator.clipboard.writeText(text).then(() => setCopied(true), () => undefined);
  const names: Record<SendWith, string> = { whatsapp: "WhatsApp", telegram: "Telegram", sms: words.sms, mail: words.mail };
  return (
    <div className="mt-2 min-w-0">
      <p lang={lang} className={`m-0 whitespace-pre-wrap wrap-anywhere rounded-control bg-surface-raised p-4 text-fg-primary ${spoken ? "font-heading text-lg leading-relaxed" : "text-base leading-relaxed"}`}>{text}</p>
      {means && (
        <details className="mt-1" data-guide="words-means">
          <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-link underline underline-offset-4">{words.means}</summary>
          <p lang={readerLang} className="mb-2 mt-0 whitespace-pre-wrap wrap-anywhere text-base leading-relaxed text-fg-secondary">{means}</p>
        </details>
      )}
      {!spoken && (
        <div data-guide="words-send">
          <div className="mt-3 flex gap-2">
            {canShare && (
              <button type="button" onClick={() => void navigator.share({ text }).catch(() => undefined)} className={`${BUTTON} bg-action text-on-action hover:opacity-90`}>
                {words.send}
              </button>
            )}
            <button type="button" onClick={copy} className={`${BUTTON} ${canShare ? "border border-border-strong text-fg-primary hover:bg-surface-raised" : "bg-action text-on-action hover:opacity-90"}`}>
              <span aria-live="polite">{copied ? `✓ ${words.copied}` : words.copy}</span>
            </button>
          </div>
          <p className="mb-2 mt-4 text-sm text-fg-secondary">{words.or}</p>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {SEND_WITH.map((way) => (
              <li key={way}>
                <a href={sendUrl(way, text, link, words.subject)} target={way === "whatsapp" || way === "telegram" ? "_blank" : undefined} rel="noreferrer" className={CHIP}>{names[way]}</a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
