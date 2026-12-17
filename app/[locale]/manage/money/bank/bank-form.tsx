"use client";

import { useActionState, useState } from "react";
import type { BankWords } from "@/lib/i18n/dictionaries/portal-bank";
import { bankAction, type BankState } from "./bank-action";

const PRIMARY = "inline-flex min-h-11 items-center rounded-control bg-action px-5 text-sm font-semibold text-on-action hover:opacity-90 disabled:opacity-60";
const BUTTON = "inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-60";
const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? "");

/** Choose a statement file, see what it holds, take its closing balance as cash. */
export function BankForm({ locale, words: w, presets }: { locale: string; words: BankWords; presets: { key: string; label: string }[] }) {
  const [state, action, pending] = useActionState<BankState, FormData>(bankAction, { view: null, error: null, saved: false });
  const [chosen, setChosen] = useState<string | null>(null);
  const v = state.view;
  const takeable = v && v.currency === "CHF" && v.closingMinor > 0 && v.ties !== false;
  return (
    <div className="grid gap-8">
      <form action={action} className="grid gap-4">
        <input type="hidden" name="locale" value={locale} />
        <div className="grid gap-1 text-sm text-fg-secondary">
          <span id="bank-file-label">{w.file}</span>
          {/* The browser's own button speaks the browser's language, not the page's: ours is a label for the hidden input. */}
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <label className={`${BUTTON} cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2`}>
              {w.choose}
              <input
                name="file"
                type="file"
                accept=".xml,application/xml,text/xml"
                required
                aria-labelledby="bank-file-label"
                aria-describedby="bank-file-hint"
                className="sr-only"
                onChange={(e) => setChosen(e.currentTarget.files?.[0]?.name ?? null)}
              />
            </label>
            <span className="min-w-0 wrap-anywhere text-fg-primary">{chosen ?? w.noFile}</span>
          </div>
          <span id="bank-file-hint" className="text-xs">
            {w.fileHint}
          </span>
        </div>
        <div>
          <button className={v ? BUTTON : PRIMARY} disabled={pending || (!chosen && !v)}>
            {w.read}
          </button>
        </div>
      </form>

      <div aria-live="polite" className="grid min-w-0 gap-6">
        {state.error ? (
          <p role="alert" className="m-0 text-sm text-danger">
            {state.error}
          </p>
        ) : null}
        {v ? (
          <section className="grid min-w-0 gap-5 rounded border border-border-subtle p-4 sm:p-5">
            <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 text-sm">
              <dt className="text-fg-secondary">{w.account}</dt>
              <dd className="m-0 min-w-0 wrap-anywhere text-fg-primary">
                {v.accountName ? <span className="block">{v.accountName}</span> : null}
                {v.iban ? <span className="block tabular-nums">{v.iban}</span> : null}
              </dd>
              {v.opening ? (
                <>
                  <dt className="text-fg-secondary">{w.opening}</dt>
                  <dd className="m-0 tabular-nums text-fg-primary">{v.opening}</dd>
                </>
              ) : null}
              <dt className="text-fg-secondary">{w.entries}</dt>
              <dd className="m-0 tabular-nums text-fg-primary">
                {v.count}
                <span className="block text-xs text-fg-secondary">
                  {w.credits} {v.credits}
                </span>
                <span className="block text-xs text-fg-secondary">
                  {w.debits} {v.debits}
                </span>
              </dd>
              <dt className="font-semibold text-fg-primary">{w.closing}</dt>
              <dd className="m-0 font-semibold tabular-nums text-fg-primary">
                {v.closing}
                <span className="block text-xs font-normal text-fg-secondary">{v.closingDay}</span>
              </dd>
            </dl>

            <p className={`m-0 text-sm ${v.ties === false ? "font-medium text-danger" : "text-fg-secondary"}`}>
              <span aria-hidden="true">{v.ties === true ? "✓ " : v.ties === false ? "✕ " : "○ "}</span>
              {v.ties === true ? w.ties : v.ties === false ? w.tiesNot : w.tiesUnknown}
            </p>

            {state.saved ? (
              <p role="status" className="m-0 font-medium text-fg-primary">
                ✓ {w.saved}
              </p>
            ) : v.currency !== "CHF" ? (
              <p className="m-0 text-sm text-fg-secondary">{fill(w.otherCurrency, { currency: v.currency })}</p>
            ) : v.closingMinor <= 0 ? (
              <p className="m-0 text-sm text-fg-secondary">{w.overdrawn}</p>
            ) : takeable ? (
              <form action={action} className="grid gap-2">
                <input type="hidden" name="locale" value={locale} />
                <div>
                  <button name="do" value="take" className={PRIMARY} disabled={pending}>
                    {w.use}
                  </button>
                </div>
                <p className="m-0 text-xs text-fg-secondary">{w.useHint}</p>
              </form>
            ) : null}

            {v.payments.length ? (
              <section aria-labelledby="bank-payments" className="grid min-w-0 gap-3 border-t border-border-subtle pt-5">
                <h3 id="bank-payments" className="m-0 text-base font-semibold text-fg-primary">{w.paymentsTitle}</h3>
                <p className="m-0 text-sm text-fg-secondary">{w.paymentsLead}</p>
                <ul className="m-0 grid list-none gap-0 p-0">
                  {v.payments.map((p) => (
                    <li key={p.index} className="grid min-w-0 gap-2 border-t border-border-subtle py-3">
                      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-4">
                        <span className="min-w-0 wrap-anywhere text-sm font-medium text-fg-primary">{p.who}</span>
                        <span className="whitespace-nowrap text-right text-sm tabular-nums text-fg-primary">{p.amount}</span>
                        <span className="col-span-2 text-xs text-fg-secondary">{p.day}</span>
                      </div>
                      {p.added ? (
                        <p role="status" className="m-0 text-sm font-medium text-fg-primary">✓ {w.added}</p>
                      ) : (
                        <>
                          {p.known ? <p className="m-0 text-xs text-fg-secondary">{fill(w.known, { note: p.known })}</p> : null}
                          <form action={action} className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
                            <input type="hidden" name="locale" value={locale} />
                            <input type="hidden" name="index" value={p.index} />
                            <input type="hidden" name="do" value="cost" />
                            <label className="sr-only" htmlFor={`preset-${p.index}`}>{w.category}</label>
                            <select
                              id={`preset-${p.index}`}
                              name="preset"
                              required
                              defaultValue={p.guess ?? ""}
                              className="col-span-2 min-h-11 min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-sm text-fg-primary sm:col-span-1"
                            >
                              <option value="" disabled>
                                {w.pick}
                              </option>
                              {presets.map((o) => (
                                <option key={o.key} value={o.key}>
                                  {o.label}
                                </option>
                              ))}
                            </select>
                            <button name="how" value="once" className={`${BUTTON} justify-center`} disabled={pending}>
                              {w.addOnce}
                            </button>
                            <button name="how" value="monthly" className={`${BUTTON} justify-center`} disabled={pending}>
                              {w.addMonthly}
                            </button>
                          </form>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {v.rows.length ? (
              <details>
                <summary className="cursor-pointer text-sm text-link underline underline-offset-4">
                  {w.entries} ({v.count})
                </summary>
                <ul className="m-0 mt-3 grid list-none p-0 text-sm">
                  {v.rows.map((r, i) => (
                    <li key={i} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-t border-border-subtle py-2">
                      <span className="min-w-0 wrap-anywhere text-fg-primary">{r.who || r.text || "—"}</span>
                      <span className="whitespace-nowrap text-right tabular-nums text-fg-primary">
                        <span className="sr-only">{r.credit ? w.credits : w.debits} </span>
                        <span aria-hidden="true">{r.credit ? "+" : "−"}</span> {r.amount}
                      </span>
                      <span className="col-span-2 min-w-0 wrap-anywhere text-xs text-fg-secondary">
                        {r.day}
                        {r.who && r.text ? ` · ${r.text}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
                {v.count > v.rows.length ? <p className="mb-0 mt-2 text-xs text-fg-secondary">{fill(w.more, { n: String(v.count - v.rows.length) })}</p> : null}
              </details>
            ) : null}
            <p className="m-0 text-xs text-fg-secondary">{w.stored}</p>
          </section>
        ) : null}
      </div>
    </div>
  );
}
