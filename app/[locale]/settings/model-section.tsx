"use client";

import { useEffect, useState } from "react";
import { DEFAULT_OWN_CAP_USD, OWN_CAP_RANGE_USD } from "@/lib/domain/spend/own-key-limits";
import type { Dictionary } from "@/lib/i18n";
import type { ByokConfig } from "@/lib/domain/model/byok";
import { useByok } from "../_components/byok/use-byok";
import { ModelSheet } from "../_components/byok/model-sheet";

/**
 * The model, from the settings page rather than from the attach button.
 *
 * Before this existed the only way to connect a key was to click the paperclip
 * — so anyone who wanted better answers rather than picture-reading had no
 * path at all, and anyone who had connected one had no way to see or change it
 * except by going back through an attachment they did not want to make.
 */
export function ModelSection({
  t,
  model,
  passHref,
}: {
  t: Dictionary["settings"];
  model: Dictionary["model"];
  /** `/pass`, the third way in the sheet. */
  passHref?: string;
}) {
  const byok = useByok();
  const [open, setOpen] = useState(false);

  return (
    <div>
      <p className="max-w-measure text-base leading-relaxed text-fg-secondary">{t.modelBody}</p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {byok.config ? (
          <span className="inline-flex items-center gap-2 border border-border-strong px-3 py-1.5 font-mono text-sm">
            <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-accent" />
            {byok.config.model}
          </span>
        ) : (
          <span className="font-mono text-sm text-fg-muted">{t.modelNone}</span>
        )}

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-11 items-center border border-border-strong px-5 text-sm font-medium text-fg-primary transition-colors hover:bg-fg-primary hover:text-surface-page"
        >
          {byok.config ? model.connectTitle : model.open}
        </button>
      </div>

      {byok.config && <OwnCap t={t} config={byok.config} onSave={byok.save} />}

      {open && (
        <ModelSheet
          t={model}
          passHref={passHref}
          current={byok.config}
          onSave={byok.save}
          onClear={byok.clear}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

const usd = (value: number) => new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(value);

/**
 * The reader's own limit for their key (`lib/domain/spend/own-key.ts`): what
 * Heidi may spend on it in thirty days, and what it has spent. Kept with the
 * key in this browser and sent with it, so the server holds every call
 * against it before it is made.
 */
function OwnCap({ t, config, onSave }: { t: Dictionary["settings"]; config: ByokConfig; onSave: (next: ByokConfig) => void }) {
  const cap = config.capUsd ?? DEFAULT_OWN_CAP_USD;
  const [value, setValue] = useState(String(cap));
  const [saved, setSaved] = useState(false);
  const [spent, setSpent] = useState<number | null>(null);
  useEffect(() => {
    let gone = false;
    fetch("/api/model/own-spend", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ byok: config }) })
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { spentUsd?: unknown } | null) => {
        if (!gone && typeof body?.spentUsd === "number") setSpent(body.spentUsd);
      })
      .catch(() => undefined);
    return () => {
      gone = true;
    };
  }, [config]);
  const asked = Number(value);
  const valid = Number.isFinite(asked) && asked >= OWN_CAP_RANGE_USD.min && asked <= OWN_CAP_RANGE_USD.max;

  return (
    <section data-own-cap className="mt-6 max-w-measure border-t border-border-subtle pt-4">
      <h3 className="text-sm font-semibold text-fg-primary">{t.ownCapTitle}</h3>
      <p className="mt-1 text-sm leading-relaxed text-fg-secondary">{t.ownCapBody}</p>
      <form
        className="mt-3 flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!valid) return;
          onSave({ ...config, capUsd: asked });
          setSaved(true);
        }}
      >
        <label className="flex flex-col gap-1 text-sm text-fg-secondary">
          {t.ownCapLabel}
          <input
            type="number"
            inputMode="decimal"
            min={OWN_CAP_RANGE_USD.min}
            max={OWN_CAP_RANGE_USD.max}
            step="0.5"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setSaved(false);
            }}
            className="min-h-11 w-32 border border-border-strong bg-surface-page px-3 font-mono text-base text-fg-primary"
          />
        </label>
        <button
          type="submit"
          disabled={!valid}
          className="inline-flex min-h-11 items-center border border-border-strong px-5 text-sm font-medium text-fg-primary transition-colors hover:bg-fg-primary hover:text-surface-page disabled:opacity-50"
        >
          {t.ownCapSave}
        </button>
        {saved && <span className="text-sm text-fg-secondary">{t.ownCapSaved}</span>}
      </form>
      {spent !== null && <p className="mt-2 text-sm text-fg-secondary">{t.ownCapUsed.replace("{spent}", usd(spent)).replace("{cap}", usd(cap))}</p>}
    </section>
  );
}
