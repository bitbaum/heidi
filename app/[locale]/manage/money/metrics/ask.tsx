"use client";

import { useActionState } from "react";
import { formatValue } from "@bitbaum/adminkit/metrics";
import type { Metric } from "@bitbaum/adminkit/metrics";
import { askWords, type AskWords } from "@/lib/i18n/dictionaries/portal-ask";
import { askAction, type AskState } from "./ask-action";

const PRIMARY = "inline-flex min-h-11 items-center rounded-control bg-action px-5 text-sm font-semibold text-on-action hover:opacity-90 disabled:opacity-60";
const CHIP = "inline-flex min-h-11 items-center rounded-control border border-border-subtle px-3 text-sm text-fg-primary hover:border-fg-primary";

/**
 * "Ask a question": a box, and the one figure it picked, with its history as
 * bars (one series, one hue, no legend), its formula, basis and n, and a
 * table of the same numbers. A question no figure answers gets the closest
 * figures to ask about instead.
 */
export function AskBoard({ locale, tag }: { locale: string; tag: string }) {
  // Looked up here: some of these words are functions, which a server page cannot hand to the browser.
  const words = askWords(locale);
  const [state, action, pending] = useActionState<AskState, FormData>(askAction, { question: "", answer: null, error: false });
  const answer = state.answer;
  return (
    <section className="rounded border border-border-subtle p-4" aria-labelledby="ask-title" data-ask>
      <h2 id="ask-title" className="m-0 font-heading text-lg font-semibold text-fg-primary">{words.title}</h2>
      <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{words.lead}</p>
      <form action={action} className="mt-3 flex flex-wrap items-center gap-3">
        <input type="hidden" name="locale" value={locale} />
        <label className="min-w-0 flex-1 basis-64">
          <span className="sr-only">{words.title}</span>
          <input
            name="question"
            defaultValue={state.question}
            maxLength={500}
            required
            placeholder={words.placeholder}
            className="min-h-11 w-full rounded-control border border-border-subtle bg-surface-page px-3 text-base text-fg-primary"
          />
        </label>
        <button className={PRIMARY} disabled={pending}>
          {pending ? words.working : words.button}
        </button>
      </form>
      <p className="mb-0 mt-2 text-caption text-fg-muted">{words.cost}</p>
      <div aria-live="polite" className={pending ? "opacity-60" : undefined}>
        {state.error ? (
          <p role="alert" className="mb-0 mt-3 text-sm text-danger">{words.error}</p>
        ) : null}
        {answer?.status === "found" ? <Figure metric={answer.metric} currency={answer.currency} tag={tag} words={words} via={answer.via === "model" && answer.model ? words.byModel(answer.model) : words.byWords} /> : null}
        {answer?.status === "unknown" ? (
          <div className="mt-4">
            <p className="m-0 text-sm text-fg-primary">{words.unknown}</p>
            <ul className="m-0 mt-2 flex list-none flex-wrap gap-2 p-0">
              {answer.suggestions.map((s) => (
                <li key={s.id}>
                  <form action={action}>
                    <input type="hidden" name="question" value={s.label} />
                    <button className={CHIP}>{s.label}</button>
                  </form>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function Figure({ metric, currency, tag, words, via }: { metric: Metric; currency: string; tag: string; words: AskWords; via: string }) {
  const fmt = (v: number | null) => formatValue(v, metric.unit, currency, tag);
  const series = metric.series ?? [];
  const known = series.filter((p) => p.value !== null).map((p) => p.value as number);
  const max = Math.max(0, ...known);
  const min = Math.min(0, ...known);
  const span = max - min || 1;
  const W = 100;
  const H = 40;
  const slot = series.length ? W / series.length : W;
  const bar = Math.max(1, slot - 1.5);
  const zero = H - ((0 - min) / span) * H;
  return (
    <div className="mt-4 grid gap-3" data-ask-figure={metric.id}>
      <div>
        <p className="m-0 text-sm text-fg-secondary">{metric.label}</p>
        <p className="m-0 mt-1 font-heading text-3xl font-semibold leading-none tabular-nums text-fg-primary">{metric.value === null ? "–" : fmt(metric.value)}</p>
        {metric.value === null && metric.why ? <p className="mb-0 mt-2 text-sm text-fg-secondary">{words.notYet}: {metric.why}</p> : null}
      </div>
      {known.length > 1 ? (
        <svg viewBox={`0 0 ${W} ${H + 6}`} className="h-28 w-full" role="img" aria-label={`${metric.label}: ${series.map((p) => `${p.month} ${fmt(p.value)}`).join(", ")}`}>
          <line x1="0" x2={W} y1={zero} y2={zero} className="stroke-border-subtle" strokeWidth="0.3" />
          {series.map((p, i) => {
            if (p.value === null) return null;
            const y = H - ((p.value - min) / span) * H;
            const top = Math.min(y, zero);
            return (
              <rect key={p.month} x={i * slot + 0.75} y={top} width={bar} height={Math.max(0.4, Math.abs(zero - y))} rx="0.8" className="fill-action">
                <title>{`${p.month}: ${fmt(p.value)}`}</title>
              </rect>
            );
          })}
          <text x="0" y={H + 5.5} className="fill-fg-muted" fontSize="3.2">{series[0]?.month}</text>
          <text x={W} y={H + 5.5} textAnchor="end" className="fill-fg-muted" fontSize="3.2">{series.at(-1)?.month}</text>
        </svg>
      ) : null}
      <dl className="m-0 grid gap-1 text-sm">
        <div>
          <dt className="inline text-fg-secondary">{words.formula}: </dt>
          <dd className="inline text-fg-primary">{metric.formula}</dd>
        </div>
        <div className="text-fg-secondary">
          {words.basis[metric.basis]}
          {metric.n !== undefined ? ` · ${words.n(metric.n)}` : ""} · {via}
        </div>
      </dl>
      {series.length ? (
        <details>
          <summary className="cursor-pointer text-sm text-fg-secondary">{words.table}</summary>
          <table className="mt-2 w-full text-sm">
            <thead>
              <tr className="text-left text-fg-secondary">
                <th className="py-1 pr-4 font-normal">{words.month}</th>
                <th className="py-1 text-right font-normal">{words.value}</th>
              </tr>
            </thead>
            <tbody>
              {series.map((p) => (
                <tr key={p.month} className="border-t border-border-subtle">
                  <td className="py-1 pr-4 tabular-nums">{p.month}</td>
                  <td className="py-1 text-right tabular-nums">{fmt(p.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      ) : null}
    </div>
  );
}
