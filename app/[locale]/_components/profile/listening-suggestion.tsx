"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { href } from "@/lib/i18n/routes";
import { useBrowserStore } from "@/lib/browser/store";
import { forYou, type Suggestable } from "@/lib/listening/interests";
import { FollowButton } from "../listening/follow-button";
import { profileStore } from "./profile-store";

/** What the personal page needs to name a listening source: the ranked candidates and their words. */
export type ListeningOffer = {
  t: Dictionary["listening"]["forYou"];
  options: Dictionary["profile"]["interests"]["options"];
  channelsT: Dictionary["channels"];
  spokenT: Dictionary["listening"]["spoken"];
  candidates: readonly (Suggestable & { name: string; publisher: string; url: string; spoken: "dialect" | "standard" | "mixed" })[];
};

/**
 * What «Nutze ich Heidi gut?» offers when the thing to do is listen.
 *
 * "Open a listening lesson" sent everybody to the same catalogue. A learner
 * who said what interests them is named ONE source that fits instead, with
 * why it is there and how much Heidi can ask about it, and follows it from
 * here with one tap; the rest of the suggestions are a link away. Somebody
 * who chose nothing gets the link to the listening page they always got.
 */
export function ListeningSuggestion({ offer, locale, fallbackLabel, className }: { offer: ListeningOffer; locale: Locale; fallbackLabel: string; className: string }) {
  const chosen = useBrowserStore(profileStore)?.interests ?? [];
  const [pick] = forYou(chosen, offer.candidates, 1);
  const source = pick && offer.candidates.find((c) => c.id === pick.id);

  if (!pick || !source) {
    return (
      <Link href={href(locale, "listen")} className={className}>
        {fallbackLabel} →
      </Link>
    );
  }

  return (
    <div className="mt-4 rounded-control border border-border-subtle px-4 py-3">
      <p className="mb-1 font-mono text-caption uppercase tracking-caps text-fg-muted">{fill(offer.t.because, { interest: offer.options[pick.because] })}</p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="mb-0 flex flex-1 flex-wrap items-baseline gap-x-3 gap-y-1">
          <a href={source.url} rel="noreferrer" className="inline-flex min-h-11 items-center text-base font-medium leading-snug break-words text-link underline underline-offset-4 hover:text-accent">
            {source.name}
          </a>
          <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">{source.publisher}</span>
        </p>
        <span className="ml-auto shrink-0">
          <FollowButton input={source.url} register={source.id} t={offer.channelsT} locale={locale} />
        </span>
      </div>
      {/* What is spoken, first, as on every row of the register: the one fact a learner cannot check by ear. */}
      <p className="mb-0 mt-1 font-mono text-caption uppercase tracking-caps text-fg-muted">{offer.spokenT[source.spoken]}</p>
      <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{offer.t.scope[pick.scope]}</p>
      <Link href={`${href(locale, "listen")}#for-you`} className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-fg-primary underline underline-offset-4 hover:text-accent">
        {offer.t.more} →
      </Link>
    </div>
  );
}
