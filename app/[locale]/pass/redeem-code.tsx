"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { fill } from "@/lib/i18n/fill";
import { formatDate } from "@/lib/i18n/dates";
import type { Locale } from "@/lib/i18n/locales";

type Words = {
  label: string;
  redeem: string;
  redeemed: string;
  unknown: string;
  used: string;
  failed: string;
  tooMany: string;
};

/**
 * Redeem a pass code (`lib/pay/codes.ts`).
 *
 * One short field and one button. The field is a plain input and has no
 * microphone on purpose: a code is sixteen characters read off an email, not
 * words, and dictation would write "zero" where the code has a 0.
 *
 * The server decides everything. This only says which of its four answers
 * came back, and refreshes the page so the pass line above shows the new
 * date.
 */
export function RedeemCode({ locale, words, initial = "" }: { locale: Locale; words: Words; /** A code that came in the link (a gift's): the field starts filled. */ initial?: string }) {
  const router = useRouter();
  const id = useId();
  const [code, setCode] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function redeem(event: React.FormEvent) {
    event.preventDefault();
    if (!code.trim() || busy) return;
    setBusy(true);
    setError(null);
    setDone(null);
    try {
      const response = await fetch("/api/pay/redeem", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const body = (await response.json().catch(() => null)) as { expiresAt?: string; error?: string } | null;
      if (response.ok && body?.expiresAt) {
        setDone(fill(words.redeemed, { date: formatDate(body.expiresAt, locale) }));
        setCode("");
        router.refresh();
      } else if (response.ok && body?.error === "unknown-code") setError(words.unknown);
      else if (response.status === 409) setError(words.used);
      else if (response.status === 429) setError(words.tooMany);
      else setError(words.failed);
    } catch {
      setError(words.failed);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={redeem} className="mt-6 max-w-md">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-fg-primary">
        {words.label}
      </label>
      <input
        id={id}
        name="code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        autoComplete="off"
        autoCapitalize="characters"
        autoCorrect="off"
        spellCheck={false}
        maxLength={40}
        placeholder="XXXX-XXXX-XXXX-XXXX"
        className="min-h-12 w-full min-w-0 rounded-control border border-border-subtle bg-surface-card px-3 font-mono text-base text-fg-primary focus:border-border-strong"
      />
      <button
        type="submit"
        disabled={busy || !code.trim()}
        aria-busy={busy}
        className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-control border border-border-strong px-5 font-medium text-fg-primary hover:bg-fg-primary hover:text-surface-page disabled:opacity-60 disabled:hover:bg-transparent disabled:hover:text-fg-primary"
      >
        {words.redeem}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-sm leading-relaxed text-danger">
          {error}
        </p>
      )}
      {done && (
        <p role="status" className="mt-3 text-sm leading-relaxed text-fg-primary">
          {done}
        </p>
      )}
    </form>
  );
}
