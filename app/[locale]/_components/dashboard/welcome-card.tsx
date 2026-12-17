"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { JOINED_PARAM } from "@/lib/auth/paths";
import { MeaningQuestion } from "../shared/meaning";

export type WelcomeWords = { title: string; lead: string; items: readonly string[]; firstStep: string; close: string };

/**
 * ONCE, AFTER A FREE SIGN-UP: what the account gives, and where to start.
 *
 * A new account used to land in an empty chat, with nothing said about what
 * signing up had added or what to do first (content audit, 2026-12-17). It
 * lands here now (`joinedHome`), above the dashboard's one next step, which
 * stays the only step: this card points at it rather than naming a second.
 *
 * «How good is your German?» is asked here too, where it changes something
 * (`MeaningQuestion` draws itself only in a language with glosses, and only
 * until it is answered): the first lesson's meanings otherwise arrive in
 * Standard German before anybody has asked.
 *
 * ONE TIME: the address loses `?joined=1` as soon as the card is drawn, so a
 * reload, a bookmark or the back button does not greet again.
 */
export function WelcomeCard({ words, meaningT }: { words: WelcomeWords; meaningT: Dictionary["meaning"] }) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has(JOINED_PARAM)) return;
    url.searchParams.delete(JOINED_PARAM);
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);
  if (!open) return null;
  return (
    <section aria-labelledby="welcome-heading" className="rounded-control border border-border-strong bg-surface-base p-5 sm:p-6" data-welcome-card>
      <h2 id="welcome-heading" className="m-0 font-heading text-2xl font-semibold leading-snug tracking-display text-fg-primary">
        {words.title}
      </h2>
      <p className="mb-0 mt-3 text-base font-medium text-fg-primary">{words.lead}</p>
      <ul className="m-0 mt-2 flex list-none flex-col gap-2 p-0">
        {words.items.map((item) => (
          <li key={item} className="flex gap-3 text-base leading-relaxed text-fg-secondary">
            <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
            <span className="min-w-0">{item}</span>
          </li>
        ))}
      </ul>
      <div className="mt-5 [&>aside]:mb-0">
        <MeaningQuestion t={meaningT} />
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p className="m-0 text-base font-semibold text-fg-primary">
          {words.firstStep} <span aria-hidden="true">↓</span>
        </p>
        <button type="button" onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center text-sm font-medium text-link underline underline-offset-4 hover:text-accent">
          {words.close}
        </button>
      </div>
    </section>
  );
}
