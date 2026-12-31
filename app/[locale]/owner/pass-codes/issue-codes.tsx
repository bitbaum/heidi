"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { useClipboard } from "@bitbaum/chatkit/react";
import { SITE_URL } from "@/lib/config/site";
import type { AdminLang } from "@/lib/i18n/admin-lang";
import { toolWords } from "../tool-words";

/** Where a code is redeemed. The bare path picks the reader's language. */
const REDEEM_AT = `${SITE_URL}/plans?code=1`;

const FIELD =
  "min-h-12 w-full min-w-0 rounded-control border border-border-subtle bg-surface-card px-3 text-base text-fg-primary focus:border-border-strong";
const LABEL = "mb-1.5 block text-sm font-medium text-fg-primary";

type Issued = { label: string; days: number; codes: string[] };

/**
 * The owner's form: who the codes are for, how many, how many days.
 *
 * Three short fields, so three plain inputs (a name and two numbers are not
 * prose; there is nothing to dictate). The codes that come back are shown
 * once, as selectable text with one button that copies all of them, because
 * what the owner does next is paste them into a message to whoever paid.
 */
export function IssueCodes({ lang, limits }: { lang: AdminLang; limits: { count: number; days: number; label: number } }) {
  // Looked up here: some of these words are functions, which a server page cannot hand to the browser.
  const w = toolWords(lang).codes;
  const [onceBefore, onceAfter] = w.once.split("{url}");
  const router = useRouter();
  const id = useId();
  const [label, setLabel] = useState("");
  const [count, setCount] = useState("1");
  const [days, setDays] = useState("30");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issued, setIssued] = useState<Issued | null>(null);
  const { copied, copy } = useClipboard(2000);

  async function issue(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/owner/pass-codes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ label, count: Number(count), days: Number(days) }),
      });
      const body = (await response.json().catch(() => null)) as Partial<Issued> | null;
      if (response.ok && body?.codes) {
        setIssued({ label: body.label ?? label, days: body.days ?? Number(days), codes: body.codes });
        router.refresh();
      } else if (response.status === 400) {
        setError(w.errorFields(limits.count, limits.days));
      } else {
        setError(w.errorFailed);
      }
    } catch {
      setError(w.errorConnection);
    }
    setBusy(false);
  }

  return (
    <div className="max-w-md">
      <form onSubmit={issue} className="flex flex-col gap-5">
        <div>
          <label htmlFor={`${id}-label`} className={LABEL}>
            {w.who}
          </label>
          <input
            id={`${id}-label`}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            maxLength={limits.label}
            required
            autoComplete="off"
            className={FIELD}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="min-w-0">
            <label htmlFor={`${id}-count`} className={LABEL}>
              {w.count}
            </label>
            <input
              id={`${id}-count`}
              type="number"
              inputMode="numeric"
              min={1}
              max={limits.count}
              value={count}
              onChange={(e) => setCount(e.target.value)}
              required
              className={FIELD}
            />
          </div>
          <div className="min-w-0">
            <label htmlFor={`${id}-days`} className={LABEL}>
              {w.days}
            </label>
            <input
              id={`${id}-days`}
              type="number"
              inputMode="numeric"
              min={1}
              max={limits.days}
              value={days}
              onChange={(e) => setDays(e.target.value)}
              required
              className={FIELD}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={busy}
          aria-busy={busy}
          className="inline-flex min-h-12 items-center justify-center rounded-control bg-action px-5 font-medium text-on-action hover:opacity-90 disabled:opacity-60"
        >
          {w.issue}
        </button>
        {error && (
          <p role="alert" className="mb-0 text-sm leading-relaxed text-danger">
            {error}
          </p>
        )}
      </form>

      {issued && (
        <div role="status" data-codes="issued" className="mt-8 rounded-control border border-border-strong p-5">
          <p className="wrap-anywhere font-medium text-fg-primary">{w.made(issued.codes.length, issued.label, issued.days)}</p>
          <p className="mt-1 text-sm leading-relaxed text-fg-secondary">
            {onceBefore}
            <span className="wrap-anywhere font-mono">{REDEEM_AT}</span>
            {onceAfter}
          </p>
          <ul className="mt-4 select-all font-mono text-base leading-loose text-fg-primary">
            {issued.codes.map((code) => (
              <li key={code}>{code}</li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => void copy([REDEEM_AT, ...issued.codes].join("\n"))}
            className="mt-4 inline-flex min-h-11 w-full items-center justify-center border border-border-strong px-5 text-sm font-medium text-fg-primary transition-colors hover:bg-fg-primary hover:text-surface-page"
          >
            {copied ? w.copied : w.copy}
          </button>
        </div>
      )}
    </div>
  );
}
