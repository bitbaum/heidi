"use client";

import { useState } from "react";
import Link from "next/link";
import { useClientValue } from "@/lib/browser/store";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import type { SubjectOption } from "../../play/subjects";
import { PRIMARY } from "../exercises/actions";
import { send, refusal } from "./api";
import { ShareLink } from "./share-link";
import { SubjectPicker } from "./subject-picker";

const readOrigin = () => window.location.origin;

/**
 * «Challenge somebody»: pick what about, make it, pass the link on.
 *
 * The link is built in the browser, with the origin the reader is on. The
 * maker plays it like anybody else ("play it yourself first"), so there is no
 * owner, no account, and nothing to manage afterwards.
 */
export function ChallengeCreator({
  t,
  locale,
  options,
  initial = "all",
}: {
  t: Dictionary["play"];
  locale: Locale;
  options: readonly SubjectOption[];
  initial?: string;
}) {
  const [subject, setSubject] = useState(options.some((o) => o.key === initial) ? initial : "all");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [made, setMade] = useState<string | null>(null);
  const origin = useClientValue(readOrigin, "");

  async function create() {
    setBusy(true);
    setError(null);
    const sent = await send<{ id: string }>("/api/play/challenges", { subject });
    setBusy(false);
    if (sent.ok) setMade(sent.body.id);
    else setError(refusal(t, sent.code));
  }

  if (made) {
    const path = href(locale, `play/c/${made}`);
    const label = options.find((o) => o.key === subject)?.label ?? t.everything;
    return (
      <div className="flex min-w-0 flex-col gap-4" data-challenge-made>
        <div>
          <p className="mb-1 font-heading text-lg font-semibold text-fg-primary">{t.challengeReady}</p>
          <p className="mb-0 max-w-measure text-base text-fg-secondary">{t.challengeShareLead}</p>
        </div>
        <ShareLink url={`${origin}${path}`} title={fill(t.challengeShareText, { subject: label })} t={t} />
        <Link href={path} className={`${PRIMARY} inline-flex items-center justify-center self-start`}>
          {t.challengePlayFirst}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <SubjectPicker t={t} options={options} value={subject} onChange={setSubject} id="challenge-subject" />
      <button type="button" onClick={create} disabled={busy} className={`${PRIMARY} self-start`}>
        {t.challengeCreate}
      </button>
      {error && (
        <p role="alert" className="mb-0 text-sm text-incorrect-ink">
          {error}
        </p>
      )}
    </div>
  );
}
