"use client";

import { useState } from "react";
import { FIELDS, MONTHS, project, START, subscribersNeeded, type ModelInputs } from "@/lib/config/investor-model";

const GROUPS = ["Learners", "Organisations", "Costs"] as const;
const whole = (n: number) => Math.round(n).toLocaleString("en-US");
const chf = (n: number) => (Math.round(n) < 0 ? `− CHF ${whole(-n)}` : `CHF ${whole(Math.abs(n))}`);

/** The 24-month model with its inputs open (`lib/config/investor-model.ts` does the arithmetic). */
export function Calculator() {
  const [typed, setTyped] = useState<Partial<Record<keyof ModelInputs, string>>>({});
  const inputs = { ...START };
  for (const field of FIELDS) {
    const text = typed[field.id];
    if (text !== undefined) inputs[field.id] = Math.max(0, Number(text) || 0);
  }
  const { months, breakEven, lowest } = project(inputs);
  const last = months[MONTHS - 1]!;
  const needed = subscribersNeeded(inputs);
  const results = [
    { label: `Result in month ${MONTHS}`, value: chf(last.result) },
    { label: "First month that covers its costs", value: breakEven ? `Month ${breakEven}` : `Not in ${MONTHS} months` },
    { label: "Money needed until then", value: chf(-lowest) },
    { label: "Subscribers that cover the monthly costs", value: needed === null ? "None would" : whole(needed) },
  ];

  return (
    <>
      <dl aria-live="polite" className="m-0 mt-6 grid grid-cols-safe gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        {results.map((result) => (
          <div key={result.label} className="flex min-w-0 flex-col-reverse justify-end">
            <dt className="mt-1 text-sm leading-snug text-fg-secondary">{result.label}</dt>
            <dd className="m-0 font-heading text-2xl font-semibold tabular-nums text-fg-primary">{result.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-10 grid grid-cols-safe gap-10 lg:grid-cols-3">
        {GROUPS.map((group) => (
          <fieldset key={group} className="m-0 grid min-w-0 content-start gap-5 border-0 p-0">
            <legend className="mb-3 font-heading text-xl font-semibold text-fg-primary">{group}</legend>
            {FIELDS.filter((field) => field.group === group).map((field) => (
              <label key={field.id} className="block text-sm text-fg-secondary">
                <span className="text-base text-fg-primary">{field.label}</span> · {field.unit} · {field.decided ? "decided" : "estimate"}
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={typed[field.id] ?? String(START[field.id])}
                  onChange={(event) => setTyped({ ...typed, [field.id]: event.target.value })}
                  aria-describedby={`why-${field.id}`}
                  className="mt-1 block min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-3 py-2 text-base tabular-nums text-fg-primary"
                />
                <span id={`why-${field.id}`} className="mt-1 block">{field.why}</span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      <div className="mt-10 overflow-x-auto" tabIndex={0} role="region" aria-label="Every third month">
        <table className="w-full border-collapse text-right text-sm tabular-nums">
          <thead>
            <tr className="border-b border-border-strong text-fg-secondary">
              {["Month", "Subscribers", "Places", "Revenue", "Costs", "Result", "Cash"].map((head) => (
                <th key={head} scope="col" className="px-2 py-2 font-medium first:pl-0 first:text-left">{head}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {months.filter((m) => m.month % 3 === 0).map((m) => (
              <tr key={m.month} className="border-b border-border-subtle">
                <th scope="row" className="py-2 pr-2 text-left font-medium">{m.month}</th>
                {[m.learners, m.seats, m.revenue, m.costs, m.result, m.cash].map((n, i) => (
                  <td key={i} className="px-2 py-2">{whole(n)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
