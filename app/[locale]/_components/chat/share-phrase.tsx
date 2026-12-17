"use client";

import { useState } from "react";
import type { Answer } from "@/lib/domain/chat/types";
import { shareable } from "@/lib/domain/share/phrase";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { useDisplay } from "../course/use-display";
import { ModalSheet } from "../shared/modal-sheet";
import { shareTarget } from "./share-target";
import { CTA_SMALL } from "../shared/cta";

/**
 * Share, on a PHRASE or an EXPLANATION answer only (PRD SH02,
 * `lib/domain/share/phrase.ts`). Never drawn under an answer about a message
 * somebody received, a reply, a draft or a review: those stay in the chat.
 *
 * With share pages on (`HEIDI_SHARE_PAGES=1`): a preview of the public page,
 * exactly what will be on it, and nothing is published until the learner
 * presses Publish. Then the phone's share sheet opens with the page's link;
 * where there is none (a desktop), the link is copied.
 *
 * With them off: the share sheet (or the clipboard) gets the phrase, its
 * meaning and a link to Heidi, sent from the person's own device. Nothing is
 * stored anywhere.
 */
export function SharePhrase({
  answer,
  asked,
  locale,
  t,
  pages,
}: {
  answer: Answer;
  asked: string;
  locale: Locale;
  t: Dictionary["chat"]["share"];
  pages: boolean;
}) {
  const display = useDisplay();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "copied" | "failed" | "refused">("idle");
  const [link, setLink] = useState("");
  const verdict = shareable(answer, asked);
  if (!verdict.ok) return null;
  // A page is published only from an answer the server sealed (`share/seal.ts`);
  // one from before the seal, or another course's, is shared as text instead.
  const publishing = pages && Boolean(answer.share);

  /** The share sheet where there is one, else the clipboard. */
  async function hand(url: string, text: string): Promise<void> {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Heidi", text, url });
        return;
      } catch (error) {
        // Cancelled by the person: nothing to say.
        if ((error as Error).name === "AbortError") return;
      }
    }
    await navigator.clipboard.writeText(text ? `${text}\n${url}` : url);
    setState("copied");
  }

  async function publish() {
    setState("busy");
    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ answer, asked, locale }),
      });
      if (res.status === 422) return setState("refused");
      if (!res.ok) return setState("failed");
      const { path } = (await res.json()) as { path: string };
      const url = new URL(path, window.location.origin).toString();
      setLink(url);
      setState("idle");
      await hand(url, "");
    } catch {
      setState("failed");
    }
  }

  const button = (
    <button
      type="button"
      data-share-phrase
      onClick={() => {
        if (publishing) {
          setState("idle");
          setOpen(true);
        } else {
          void hand(shareTarget(locale).url, `«${verdict.phrase}» ${verdict.meaning}`).catch(() => setState("failed"));
        }
      }}
      className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent"
    >
      {!publishing && state === "copied" ? t.copied : t.button}
    </button>
  );

  return (
    <>
      {button}
      {open && (
        <ModalSheet title={t.title} closeLabel={t.cancel} onClose={() => setOpen(false)}>
          <div data-share-preview className="flex flex-col gap-4">
            <p className="m-0 text-sm leading-relaxed text-fg-secondary">{t.lead}</p>
            {/* The page as it will be: the variety's name, the phrase, its meaning, the one button. */}
            <div className="rounded-control border border-border-strong bg-surface-raised p-4">
              <p className="m-0 font-mono text-caption uppercase tracking-caps text-fg-muted">{display.endonym}</p>
              <p lang={display.tag} className="m-0 mt-2 wrap-anywhere text-2xl font-semibold leading-tight text-dialect">
                {verdict.phrase}
              </p>
              <p className="m-0 mt-2 wrap-anywhere text-base leading-relaxed text-fg-primary">{verdict.meaning}</p>
              <span aria-hidden="true" className={`mt-3 ${CTA_SMALL}`}>
                {t.ask}
              </span>
            </div>
            {state === "refused" && <p role="status" className="m-0 text-sm text-danger">{t.refused}</p>}
            {state === "failed" && <p role="status" className="m-0 text-sm text-danger">{t.failed}</p>}
            {link ? (
              <p role="status" className="m-0 wrap-anywhere text-sm text-fg-primary">
                {state === "copied" ? `${t.copied}: ` : ""}
                <a href={link} className="text-link underline underline-offset-4">
                  {link}
                </a>
              </p>
            ) : (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <button
                  type="button"
                  data-share-publish
                  disabled={state === "busy" || state === "refused"}
                  onClick={() => void publish()}
                  className={CTA_SMALL}
                >
                  {t.publish}
                </button>
                <button type="button" onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center text-sm text-fg-muted hover:text-fg-primary">
                  {t.cancel}
                </button>
              </div>
            )}
          </div>
        </ModalSheet>
      )}
    </>
  );
}
