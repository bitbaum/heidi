"use client";

import { useEffect, useState } from "react";

type LokiStatus = { owner: boolean; watching: boolean; unread: number };
type Loki = { open(): void; status: LokiStatus };

const loki = (): Loki | undefined => (window as unknown as { Loki?: Loki }).Loki;

/**
 * On a phone the page always draws the launcher: it is on «Me». A phone screen
 * of the app has no footer, so the widget fell back to its edge tab and lay on
 * the buttons of Practise and the chat (seen 2026-12-24). This empty element
 * says «the page draws it» there. The owner keeps the tab: they point at what
 * is on THIS screen.
 */
export function PhoneFeedbackPlace() {
  const [owner, setOwner] = useState(false);
  useEffect(() => {
    const read = () => setOwner(loki()?.status?.owner ?? false);
    read();
    window.addEventListener("loki:status", read);
    return () => window.removeEventListener("loki:status", read);
  }, []);
  if (owner || !process.env.NEXT_PUBLIC_FC_WIDGET_TOKEN) return null;
  return <div aria-hidden="true" data-fc-place="host" className="md:hidden" />;
}

/**
 * The feedback widget's launcher, drawn by the page instead of floating on it.
 *
 * WHY. The widget's edge tab sat mid-screen on a phone and lay on the text of
 * almost every page: a footer heading, labels and list rows on the personal
 * page (reported from a phone, 2026-11-25). No floating placement the widget
 * offers can avoid that on a 390px screen whose bottom edge is already the
 * dock — the corner pill and the tab both lie on content somewhere.
 *
 * The widget's host contract has exactly this case (loki `widget/README.md`,
 * "The host contract"): an element carrying `data-fc-place="host"` tells it
 * that the page draws the launcher. While such an element is rendered there is
 * no floating button at all; the element opens the panel through
 * `window.Loki.open()` and may show `window.Loki.status`, announced as a
 * `loki:status` event. It is in the footer of every page and in the menu
 * sheet. Where the footer is not rendered (the full-screen chat), the widget
 * falls back to the site default on `<html>`.
 *
 * Renders nothing when the widget is not installed (no token), so a local run
 * and a fork carry no dead button.
 */
export function FeedbackLink({ label, className = "" }: { label: string; className?: string }) {
  const [status, setStatus] = useState<LokiStatus | null>(null);

  useEffect(() => {
    const read = () => setStatus(loki()?.status ?? null);
    read();
    window.addEventListener("loki:status", read);
    return () => window.removeEventListener("loki:status", read);
  }, []);

  if (!process.env.NEXT_PUBLIC_FC_WIDGET_TOKEN) return null;

  return (
    <button
      type="button"
      data-fc-place="host"
      onClick={() => loki()?.open()}
      className={`inline-flex min-h-11 items-center gap-2 text-left ${className}`}
    >
      {label}
      {/* The owner's state, quietly: a dot while the widget watches, and how
          many remarks wait. A visitor sees the word and nothing else. */}
      {status?.owner && status.watching && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-fg-primary" />}
      {status && status.unread > 0 && (
        <span className="rounded-full border border-border-subtle px-1.5 font-mono text-caption text-fg-secondary">{status.unread}</span>
      )}
    </button>
  );
}
