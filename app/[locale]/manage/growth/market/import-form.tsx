"use client";

import { useActionState, useState } from "react";
import { FIELDS } from "@/lib/kits/crm/columns";
import type { CrmWords } from "@/lib/i18n/dictionaries/crm";
import { EMPTY, type ImportState } from "../states";
import { marketImport } from "./market-action";

const FIELD = "mt-1 block min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";
const LABEL = "block min-w-0 text-sm text-fg-secondary";

/**
 * Import a list into the market: choose the file, read it, check what each
 * column holds and what would change, import. One form, one action; the
 * rows travel back hidden so the file is read once.
 */
export function ImportForm({ words: w, segments, primary, button }: { words: CrmWords; segments: { id: string; label: string }[]; primary: string; button: string }) {
  const [state, act, pending] = useActionState<ImportState, FormData>(marketImport, EMPTY);
  const [chosen, setChosen] = useState("");
  const read = state.header.length > 0 && !state.imported;
  const error = state.error ? ((w.errors as Record<string, string>)[state.error] ?? state.error) : null;
  return (
    <form action={act} className="grid gap-4">
      {state.imported ? (
        <p role="status" className="m-0 font-medium text-fg-primary">
          {w.imported.replace("{added}", String(state.imported.added)).replace("{changed}", String(state.imported.changed))}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="m-0 font-medium text-danger">
          {error}
        </p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={LABEL}>
          {w.segment}
          <select name="segment" defaultValue={state.segment || segments[0]?.id} key={state.segment} className={FIELD} required>
            {segments.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className={LABEL}>
          {w.kind}
          <input name="kind" defaultValue={state.kind} key={`k${state.file}`} maxLength={40} autoComplete="off" className={FIELD} />
          <span className="mt-1 block text-xs">{w.kindHint}</span>
        </label>
        <label className={LABEL}>
          {w.source}
          <input name="source" defaultValue={state.source} key={`s${state.file}`} maxLength={160} autoComplete="off" className={FIELD} />
          <span className="mt-1 block text-xs">{w.sourceHint}</span>
        </label>
        <label className={LABEL}>
          {w.url}
          <input name="url" type="url" inputMode="url" defaultValue={state.url} key={`u${state.file}`} placeholder="https://" className={FIELD} />
        </label>
      </div>

      {!read ? (
        <div className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
          <label className={LABEL}>
            {w.file}
            <span className="mt-1 flex min-h-11 min-w-0 items-center gap-3 rounded-control border border-border-strong bg-surface-page px-3">
              <span className={button}>{w.choose}</span>
              <span className="min-w-0 truncate text-fg-primary">{chosen || w.noFile}</span>
            </span>
            <input name="file" type="file" accept=".xlsx,.csv,text/csv" className="sr-only" onChange={(e) => setChosen(e.target.files?.[0]?.name ?? "")} />
          </label>
          <button name="do" value="read" disabled={pending} className={primary}>
            {w.read}
          </button>
        </div>
      ) : (
        <>
          <input type="hidden" name="rows" value={JSON.stringify([state.header, ...state.rows])} />
          <fieldset className="m-0 grid min-w-0 gap-3 rounded-control border border-border-subtle p-4">
            <legend className="px-1 text-sm font-medium text-fg-primary">
              {w.columns} · {state.file}
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {state.header.map((h, i) => (
                <label key={`${state.file}-${i}`} className={LABEL}>
                  <span className="font-medium text-fg-primary">{h || `#${i + 1}`}</span>
                  <span className="block truncate text-xs">{state.sample.map((r) => r[i]).filter(Boolean).slice(0, 2).join(" · ")}</span>
                  <select name={`col-${i}`} defaultValue={state.columns[i] ?? ""} className={FIELD}>
                    <option value="">{w.ignore}</option>
                    {FIELDS.map((f) => (
                      <option key={f} value={f}>
                        {w.fields[f]}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </fieldset>
          {state.plan ? (
            <div>
              <p className="m-0 text-sm font-medium text-fg-primary">{w.plan}</p>
              <p className="mb-0 mt-1 text-fg-primary">
                <strong>{state.plan.added}</strong> {w.added} · <strong>{state.plan.changed}</strong> {w.changed} · {state.plan.same} {w.same} · {state.plan.skipped} {w.skipped}
              </p>
            </div>
          ) : null}
          <div className="grid gap-2 sm:grid-cols-2">
            <button name="do" value="plan" disabled={pending} className={button}>
              {w.recheck}
            </button>
            <button name="do" value="import" disabled={pending || !state.plan} className={primary}>
              {w.doImport}
            </button>
          </div>
        </>
      )}
      <p className="m-0 text-xs text-fg-secondary">{w.terms}</p>
    </form>
  );
}
