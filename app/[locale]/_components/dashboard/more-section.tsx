"use client";

import { useEffect } from "react";

const MORE = "more";

/**
 * Open the disclosure and go to a block inside it. Used by the summary cards
 * above it, whose "see your words" would otherwise point into a closed box.
 */
export function openMore(id: string) {
  const details = document.getElementById(MORE) as HTMLDetailsElement | null;
  // On a phone the disclosure is not on this screen: the block has its own (`/me/words`).
  if (details && !details.offsetParent) {
    location.assign(`/${location.pathname.split("/")[1]}/me/words`);
    return;
  }
  if (details) details.open = true;
  document.getElementById(id)?.scrollIntoView({ block: "start" });
}

/**
 * Everything on the personal page that is not today.
 *
 * The page was eleven sections in one column — every list in full, on every
 * visit — and was reported from a phone as overwhelming. What a learner needs
 * on arriving is above this: one action and three facts. The rest is theirs
 * and stays one press away, in the order it always had.
 *
 * A native `<details>`: it opens without JavaScript, the browser's find-in-
 * page opens it, and a link from elsewhere to a block inside it (`/de#words`)
 * opens it on arrival.
 */
export function MoreSection({ label, lead, children }: { label: string; lead: string; children: React.ReactNode }) {
  useEffect(() => {
    const arrive = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const details = document.getElementById(MORE);
      if (id && details?.querySelector(`[id="${CSS.escape(id)}"]`)) openMore(id);
    };
    arrive();
    window.addEventListener("hashchange", arrive);
    return () => window.removeEventListener("hashchange", arrive);
  }, []);

  return (
    <details id={MORE} className="group border-y border-border-subtle">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block font-heading text-xl font-semibold tracking-display text-fg-primary">{label}</span>
          <span className="block text-sm leading-snug text-fg-muted">{lead}</span>
        </span>
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" className="shrink-0 text-fg-muted transition-transform group-open:rotate-180">
          <path d="M2 4.5 6 8.5 10 4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="flex flex-col gap-10 pb-10 pt-4">{children}</div>
    </details>
  );
}
