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
import { refusal } from "./api";
import { makeChallenge } from "./made";
import { ShareLink } from "./share-link";
import { SubjectPicker } from "./subject-picker";
import type { ChallengeFormat } from "@/lib/domain/play/listening";

const readOrigin = () => window.location.origin;

/**
 * «Challenge somebody»: pick what about, make it, pass the link on.
 *
 * The link is built in the browser, with the origin the reader is on. The
 * maker plays it like anybody else ("play it yourself first"), with no
 * account; this browser remembers it made it (`made.ts`), so the maker's own
 * go is the one the others are measured against, and the Play page can say
 * when somebody new has played it.
 */
export function ChallengeCreator({
  t,
  locale,
  options,
  initial = "all",
  initialFormat = "read",
  listenT,
}: {
  t: Dictionary["play"];
  locale: Locale;
  options: readonly SubjectOption[];
  initial?: string;
  /** G02: to read, or to listen first (`play/listening.ts`). */
  initialFormat?: ChallengeFormat;
  listenT: Dictionary["learning"]["listen"];
}) {
  const [subject, setSubject] = useState(options.some((o) => o.key === initial) ? initial : "all");
  const [format, setFormat] = useState<ChallengeFormat>(initialFormat);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [made, setMade] = useState<string | null>(null);
  const origin = useClientValue(readOrigin, "");

  async function create() {
    setBusy(true);
    setError(null);
    const sent = await makeChallenge(subject, format);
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
      <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0" data-challenge-format>
        <legend className="mb-1.5 text-sm font-medium text-fg-secondary">{listenT.format}</legend>
        {(["read", "listen"] as const).map((f) => (
          <label key={f} className="flex min-h-11 min-w-0 items-start gap-3 text-base text-fg-primary">
            <input type="radio" name="challenge-format" value={f} checked={format === f} onChange={() => setFormat(f)} className="mt-1 size-5 shrink-0 accent-fg-primary" />
            <span className="min-w-0">
              {f === "read" ? listenT.formatRead : listenT.formatListen}
              <span className="block text-sm text-fg-secondary">{f === "read" ? listenT.formatReadNote : listenT.formatListenNote}</span>
            </span>
          </label>
        ))}
      </fieldset>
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
