"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { PRIMARY } from "../exercises/actions";
import { refusal } from "./api";
import { makeChallenge } from "./made";

/**
 * «Play now»: one tap to the first question.
 *
 * A solo round IS a challenge nobody was sent yet: ten fixed questions, marked
 * on the server, every wrong answer explained, «I don't agree» under it. Made
 * here and opened at once with `?solo=1`, which skips the name and plays
 * privately (`challenge-play.tsx`). At the end the same link can be sent on,
 * so a round played alone becomes a challenge with one more tap.
 */
export function SoloStart({ t, locale, subject = "all", label }: { t: Dictionary["play"]; locale: Locale; subject?: string; label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function go() {
    setBusy(true);
    setError(null);
    const sent = await makeChallenge(subject, "read", true);
    if (sent.ok) return router.push(`${href(locale, `play/c/${sent.body.id}`)}?solo=1`);
    setBusy(false);
    setError(refusal(t, sent.code));
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <button type="button" onClick={go} disabled={busy} aria-busy={busy} className={`${PRIMARY} self-start`} data-play-solo={subject}>
        {label ?? t.front.soloStart}
      </button>
      {error && (
        <p role="alert" className="mb-0 text-sm text-incorrect-ink">
          {error}
        </p>
      )}
    </div>
  );
}
