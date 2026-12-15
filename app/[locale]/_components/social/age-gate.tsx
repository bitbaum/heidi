"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { refusal, send } from "../stammtisch/api";

const PRIMARY = "inline-flex min-h-12 items-center justify-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90 disabled:opacity-50";
const FIELD = "min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base font-normal text-fg-primary";

/**
 * THE ADULT GATE in front of every place where a person meets strangers
 * (X01): the Stammtisch and groups, the exchange's rule (`exchange/age.ts`).
 * A date of birth that is 18 or older today AND the statement, stored once
 * (`/api/stammtisch/adult`) and checked again on every seat and every join.
 */
export function AgeGate({ t, onDone }: { t: Dictionary["stammtisch"]; onDone: () => void }) {
  const [born, setBorn] = useState("");
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setBusy(true);
    const got = await send("/api/stammtisch/adult", { born, adult });
    setBusy(false);
    if (got.ok) return onDone();
    setError(got.code === "dob" || got.code === "minor" || got.code === "statement" ? t.age[got.code] : refusal(t, got.code));
  }

  return (
    <div data-age-gate>
      <label className="mt-5 flex flex-col gap-1 text-sm font-medium text-fg-primary">
        {t.age.born}
        <input type="date" required className={FIELD} value={born} onChange={(e) => setBorn(e.target.value)} />
        <span className="font-normal text-fg-secondary">{t.age.bornHint}</span>
      </label>
      <label className="mt-3 flex min-h-11 items-center gap-3 text-base text-fg-primary">
        <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} className="size-5" />
        {t.adultConfirm}
      </label>
      <button type="button" className={`${PRIMARY} mt-4`} disabled={busy} onClick={confirm}>
        {t.age.go}
      </button>
      {error && <p role="alert" className="mb-0 mt-3 font-medium text-danger">{error}</p>}
    </div>
  );
}
