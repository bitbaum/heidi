"use client";

import { useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Guide } from "@bitbaum/sitekit/guide";
import { GUIDE_WORDS, GuideFilm, openGuide } from "@bitbaum/sitekit/guide/react";
import "@bitbaum/sitekit/guide.css";
import type { AdminLang } from "@/lib/i18n/admin-lang";
import { fill } from "@/lib/i18n/fill";
import { GUIDE_ID } from "@/lib/config/manage-guide/id";

/** Ours, because this back office says «du» and «ты» and the package does not. */
export type WalkthroughWords = { name: string; start: string; length: string; try: string; doneTitle: string; doneLead: string; first: string; again: string };

const PRIMARY = "inline-flex min-h-12 w-full items-center justify-center rounded-control bg-action px-5 text-base font-semibold text-on-action hover:opacity-90";
const QUIET = "inline-flex min-h-11 w-full items-center justify-center rounded-control px-4 text-base font-medium text-fg-primary underline underline-offset-4";

/**
 * The film over the real screens (`@bitbaum/sitekit/guide`). It is offered to
 * somebody who has not chosen a place yet, once on their device; the button
 * (`ShowAround`) opens it at any time.
 */
export function Walkthrough({ base, guide, lang, offer, voice, words }: { base: string; guide: Guide; lang: AdminLang; offer: boolean; voice: string; words: WalkthroughWords }) {
  const pathname = usePathname();
  const step = useSearchParams().get("step");
  const router = useRouter();
  const [, startMoving] = useTransition();
  const here = `${pathname}${step ? `?step=${step}` : ""}`;
  return (
    <GuideFilm
      guides={{ [GUIDE_ID]: guide }}
      offer={offer ? GUIDE_ID : ""}
      remember
      label={() => words.name}
      isHere={(s) => `${base}${s.path}` === here}
      go={(s) => startMoving(() => router.push(`${base}${s.path}`))}
      voice={voice}
      words={{ ...GUIDE_WORDS[lang], try: words.try, length: (n) => fill(words.length, { n: String(n) }) }}
      classes={{ card: "manage-film", primary: PRIMARY }}
      lang={lang}
      end={(id, close) => (
        <div className="pb-2 pr-1" data-walkthrough-end>
          <p className="m-0 font-heading text-xl font-semibold leading-snug text-fg-primary">{words.doneTitle}</p>
          <p className="mb-0 mt-1 text-base leading-relaxed text-fg-secondary">{words.doneLead}</p>
          <Link href={`${base}/manage/promote`} prefetch={false} onClick={close} className={`${PRIMARY} mt-4`}>{words.first}</Link>
          <button type="button" onClick={() => openGuide(id)} className={`${QUIET} mt-1`}>{words.again}</button>
        </div>
      )}
    />
  );
}

export function ShowAround({ label, className }: { label: string; className: string }) {
  return (
    <button type="button" onClick={() => openGuide(GUIDE_ID)} className={className} data-show-around>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="mr-2 size-5 shrink-0 fill-current"><path d="M8 5.5v13l10.5-6.5z" /></svg>
      {label}
    </button>
  );
}
