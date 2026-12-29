"use client";

import { useMemo, useState } from "react";
import { RULE_FIELDS, RULE_GROUPS, ruleAt, withRule, type RuleField, type RuleValue, type Rulebook } from "@/lib/domain/stammtisch/rulebook";
import type { OperatorWords } from "@/lib/i18n/dictionaries/operator";

// Restated from `../frame`: that is a server module (it reads the session), and a client file must not pull it in.
const BUTTON = "inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-50";
const PRIMARY = "inline-flex min-h-11 items-center rounded-control bg-action px-5 text-sm font-semibold text-on-action hover:opacity-90 disabled:opacity-50";

type Words = OperatorWords["stammtisch"];
type Pair = readonly [string, string] | readonly string[];

const FLAGS = ["ok", "insult", "sexual", "threat", "hate"] as const;

type Trial = {
  text: string | null;
  reading: { kind: "own" | "not" | "unknown" } | null;
  plan: { kind: "refuse" | "ask" | "send" } | null;
  outcome: { kind: "retry" } | { kind: "suggest" } | { kind: "deliver"; treatment: string; shown: string | null; nudge: boolean } | null;
};

/**
 * THE RULEBOOK, AS A SCREEN. Drawn from `RULE_FIELDS`: a choice is a row of
 * cards that each say what they do, a number is a stepper inside its bounds,
 * a switch is a switch. A rule added to the rulebook appears here with no
 * change to this file; only its two labels are written (the operator's words).
 *
 * Nothing is saved until «Save»: the changes are held here, counted, and can
 * be tried against a message first (the panel below reads the EDITED rules).
 */
export function RuleEditor({ initial, defaults, w }: { initial: Rulebook; defaults: Rulebook; w: Words }) {
  const [saved, setSaved] = useState(initial);
  const [rules, setRules] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "failed" | "invalid">("idle");

  const changes = useMemo(() => {
    const out: Record<string, RuleValue> = {};
    for (const f of RULE_FIELDS) if (ruleAt(rules, f.path) !== ruleAt(saved, f.path)) out[f.path] = ruleAt(rules, f.path);
    return out;
  }, [rules, saved]);
  const pending = Object.keys(changes).length;

  const set = (path: string, value: RuleValue) => {
    const next = withRule(rules, path, value);
    if (next) {
      setRules(next);
      setState("idle");
    }
  };

  async function post(body: unknown) {
    setState("saving");
    try {
      const response = await fetch("/api/owner/stammtisch/rules", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const parsed = (await response.json().catch(() => null)) as { rules?: Rulebook; error?: string } | null;
      if (response.ok && parsed?.rules) {
        setSaved(parsed.rules);
        setRules(parsed.rules);
        setState("saved");
      } else setState(parsed?.error === "invalid" ? "invalid" : "failed");
    } catch {
      setState("failed");
    }
  }

  const label = (field: RuleField, value: RuleValue): string => {
    if (field.kind === "switch") return value ? w.on : w.off;
    if (field.kind === "choice") return ((w.options as Record<string, Record<string, Pair>>)[field.path]?.[String(value)]?.[0] as string) ?? String(value);
    return String(value);
  };

  return (
    <section aria-labelledby="st-rules" data-stammtisch-rules>
      <h2 id="st-rules" className="mb-1 font-heading text-2xl font-semibold text-fg-primary">{w.rulesTitle}</h2>
      <p className="mb-0 max-w-measure text-sm leading-relaxed text-fg-secondary">{w.rulesLead}</p>

      {RULE_GROUPS.map((group) => {
        const [title, lead] = w.groups[group];
        return (
          <fieldset key={group} className="m-0 mt-8 min-w-0 border-0 p-0" data-rule-group={group}>
            <legend className="p-0 font-heading text-xl font-semibold text-fg-primary">{title}</legend>
            <p className="mb-0 mt-1 max-w-measure text-sm text-fg-secondary">{lead}</p>
            <div className="mt-3 flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
              {RULE_FIELDS.filter((f) => f.path.startsWith(`${group}.`)).map((field) => {
                const value = ruleAt(rules, field.path);
                const standard = ruleAt(defaults, field.path);
                const [name, help] = (w.fields as Record<string, Pair>)[field.path] ?? [field.path, ""];
                const dirty = field.path in changes;
                return (
                  <div key={field.path} id={`rule-${field.path}`} className="scroll-mt-24 py-4" data-rule={field.path} data-dirty={dirty || undefined}>
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <p className="mb-0 min-w-0 font-medium text-fg-primary" id={`label-${field.path}`}>{name}</p>
                      {dirty && <span className="rounded-full bg-accent-tint px-2 py-0.5 text-xs font-medium text-accent">{w.changed}</span>}
                    </div>
                    {help && <p className="mb-0 mt-1 max-w-measure text-sm leading-relaxed text-fg-secondary">{help}</p>}
                    <div className="mt-3">
                      {field.kind === "choice" && (
                        <div role="radiogroup" aria-labelledby={`label-${field.path}`} className="grid-cols-safe grid gap-2 sm:grid-cols-2">
                          {field.options.map((option) => {
                            const [optionName, optionHelp] = (w.options as Record<string, Record<string, Pair>>)[field.path]?.[option] ?? [option, ""];
                            const on = value === option;
                            return (
                              <button
                                key={option}
                                type="button"
                                role="radio"
                                aria-checked={on}
                                onClick={() => set(field.path, option)}
                                className={`min-h-11 min-w-0 rounded-control border p-3 text-left ${on ? "border-accent bg-accent-tint" : "border-border-subtle hover:border-border-strong"}`}
                              >
                                <span className="block font-medium text-fg-primary">{optionName}</span>
                                {optionHelp && <span className="mt-1 block text-sm leading-relaxed text-fg-secondary">{optionHelp}</span>}
                              </button>
                            );
                          })}
                        </div>
                      )}
                      {field.kind === "number" && (
                        <div className="flex flex-wrap items-center gap-2">
                          <button type="button" aria-label={`${name}: ${w.less}`} className={`${BUTTON} w-11 justify-center px-0`} disabled={(value as number) - field.step < field.min} onClick={() => set(field.path, (value as number) - field.step)}>−</button>
                          <input
                            type="number"
                            inputMode="numeric"
                            aria-labelledby={`label-${field.path}`}
                            className="min-h-11 w-24 rounded-control border border-border-strong bg-surface-page px-3 text-center font-mono text-base text-fg-primary"
                            min={field.min}
                            max={field.max}
                            step={field.step}
                            value={value as number}
                            onChange={(e) => {
                              const n = Number(e.target.value);
                              if (e.target.value !== "" && Number.isFinite(n)) set(field.path, Math.min(field.max, Math.max(field.min, n)));
                            }}
                          />
                          <button type="button" aria-label={`${name}: ${w.more}`} className={`${BUTTON} w-11 justify-center px-0`} disabled={(value as number) + field.step > field.max} onClick={() => set(field.path, (value as number) + field.step)}>+</button>
                          <span className="text-sm text-fg-muted">{field.min}–{field.max}</span>
                        </div>
                      )}
                      {field.kind === "switch" && (
                        <button
                          type="button"
                          role="switch"
                          aria-checked={value === true}
                          aria-labelledby={`label-${field.path}`}
                          onClick={() => set(field.path, value !== true)}
                          className={`inline-flex min-h-11 items-center gap-3 rounded-control border px-4 font-medium ${value ? "border-accent bg-accent-tint text-fg-primary" : "border-border-subtle text-fg-secondary"}`}
                        >
                          <span aria-hidden className={`inline-block h-3 w-3 rounded-full ${value ? "bg-accent" : "border border-border-strong"}`} />
                          {value ? w.on : w.off}
                        </button>
                      )}
                    </div>
                    <p className="mb-0 mt-2 text-sm text-fg-muted">
                      {w.standard.replace("{v}", label(field, standard))}
                      {value !== standard && (
                        <>
                          {" · "}
                          <button type="button" className="text-link underline underline-offset-4" onClick={() => set(field.path, standard)}>{w.back}</button>
                        </>
                      )}
                    </p>
                  </div>
                );
              })}
            </div>
          </fieldset>
        );
      })}

      {/* Stays in reach while somebody scrolls the rules: the count of what is not saved yet, and the two answers. */}
      <div className="sticky bottom-0 z-10 -mx-5 mt-6 flex flex-wrap items-center gap-3 border-t border-border-subtle bg-surface-page px-5 py-3 sm:mx-0 sm:px-0" data-rule-save>
        <button type="button" className={PRIMARY} disabled={pending === 0 || state === "saving"} onClick={() => post({ changes })}>
          {state === "saving" ? w.saving : w.save}
        </button>
        {pending > 0 && (
          <>
            <button type="button" className={BUTTON} onClick={() => { setRules(saved); setState("idle"); }}>{w.discard}</button>
            <span className="text-sm font-medium text-fg-primary">{w.unsaved.replace("{n}", String(pending))}</span>
          </>
        )}
        <p role="status" className={`mb-0 text-sm ${state === "failed" || state === "invalid" ? "font-medium text-danger" : "text-fg-secondary"}`}>
          {state === "saved" ? w.saved : state === "failed" ? w.failed : state === "invalid" ? w.invalid : ""}
        </p>
        <button type="button" className="ml-auto min-h-11 text-sm text-link underline underline-offset-4" onClick={() => post({ reset: true })}>{w.resetAll}</button>
      </div>

      <TryMessage rules={rules} w={w.try} />
    </section>
  );
}

/** What would happen to a message under the rules as they stand in the editor. No table, no model. */
function TryMessage({ rules, w }: { rules: Rulebook; w: Words["try"] }) {
  const [text, setText] = useState("");
  const [flag, setFlag] = useState<(typeof FLAGS)[number]>("ok");
  const [mouth, setMouth] = useState(true);
  const [ears, setEars] = useState(true);
  const [alone, setAlone] = useState(false);
  const [down, setDown] = useState(false);
  const [trial, setTrial] = useState<Trial | null>(null);

  async function run() {
    try {
      const response = await fetch("/api/owner/stammtisch/try", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ rules, text, flag, mouth, readersFiltered: ears, alone, heidiDown: down }),
      });
      setTrial(response.ok ? ((await response.json()) as Trial) : null);
    } catch {
      setTrial(null);
    }
  }

  const outcome = (t: Trial): string => {
    if (!t.text) return w.outcomes.empty;
    if (t.plan?.kind === "refuse") return w.outcomes.refuse;
    const o = t.outcome;
    if (!o || o.kind === "retry") return w.outcomes.retry;
    if (o.kind === "suggest") return w.outcomes.suggest;
    if (o.treatment === "filtered") return o.shown ? w.outcomes.replaced : w.outcomes.dropped;
    if (o.treatment === "own") return w.outcomes.own;
    if (o.treatment === "auto") return w.outcomes.auto;
    return o.nudge ? w.outcomes.nudge : w.outcomes.plain;
  };

  const check = (on: boolean, set: (v: boolean) => void, label: string) => (
    <label className="flex min-h-11 items-center gap-3 text-fg-primary">
      <input type="checkbox" className="h-5 w-5" checked={on} onChange={(e) => set(e.target.checked)} />
      {label}
    </label>
  );

  return (
    <div className="mt-10 max-w-measure" data-rule-try>
      <h3 className="mb-1 font-heading text-xl font-semibold text-fg-primary">{w.title}</h3>
      <p className="mb-0 text-sm leading-relaxed text-fg-secondary">{w.lead}</p>
      <form
        className="mt-4 flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          void run();
        }}
      >
        <label className="flex flex-col gap-1 text-sm font-medium text-fg-primary">
          {w.text}
          <input
            className="min-h-11 rounded-control border border-border-strong bg-surface-page px-3 text-base font-normal text-fg-primary"
            value={text}
            maxLength={400}
            placeholder={w.placeholder}
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-fg-primary">
          {w.flag}
          <select className="min-h-11 rounded-control border border-border-strong bg-surface-page px-3 text-base font-normal text-fg-primary" value={flag} onChange={(e) => setFlag(e.target.value as (typeof FLAGS)[number])}>
            {FLAGS.map((f) => (
              <option key={f} value={f}>{w.flags[f]}</option>
            ))}
          </select>
        </label>
        <div className="flex flex-col">
          {check(mouth, setMouth, w.mouth)}
          {check(ears, setEars, w.ears)}
          {check(alone, setAlone, w.alone)}
          {check(down, setDown, w.down)}
        </div>
        <button type="submit" className={`${BUTTON} self-start`}>{w.run}</button>
      </form>
      {trial && (
        <div role="status" className="mt-4 rounded-control border border-border-subtle bg-surface-raised p-4" data-rule-trial>
          <p className="mb-0 font-medium text-fg-primary">{outcome(trial)}</p>
          {trial.reading && <p className="mb-0 mt-2 text-sm text-fg-secondary">{w.reading[trial.reading.kind]}</p>}
          {trial.plan && trial.plan.kind !== "refuse" && <p className="mb-0 mt-1 text-sm text-fg-secondary">{trial.plan.kind === "ask" ? w.call : w.noCall}</p>}
        </div>
      )}
    </div>
  );
}
