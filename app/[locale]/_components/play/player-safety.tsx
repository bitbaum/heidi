"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useBrowserStore } from "@/lib/browser/store";
import { playStore } from "@/lib/browser/play-store";
import { hiddenKey, withHidden } from "@/lib/domain/play/device";

type T = Dictionary["play"]["safety"];
const REASONS = ["insult", "sexual", "threat", "hate", "other"] as const;
const LINK = "inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent";

/** The names this device hid in one game: what a board leaves out. */
export function useHiddenNames(game: string): (nickname: string) => boolean {
  const device = useBrowserStore(playStore);
  const hidden = new Set(device?.hidden ?? []);
  return (nickname) => hidden.has(hiddenKey(game, nickname));
}

/**
 * Under a board: report a name to the team, or hide it from this device's
 * boards (PRD T03). Nobody in a game has an account, so «block» is a hide on
 * this device (`play/device.ts`, `hidden`); a report goes to the owner's
 * queue (`/api/play/report`), who can delete the name from the game.
 */
export function PlayerSafety({ t, kind, id, names }: { t: T; kind: "challenge" | "room"; id: string; names: readonly string[] }) {
  const game = `${kind}:${id}`;
  const device = useBrowserStore(playStore);
  const isHidden = useHiddenNames(game);
  const [open, setOpen] = useState<string | null>(null);
  const [reason, setReason] = useState<(typeof REASONS)[number] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const shown = names.filter((n) => !isHidden(n));
  if (shown.length === 0 && !notice) return null;

  async function report(nickname: string) {
    if (!reason) return;
    setBusy(true);
    const response = await fetch("/api/play/report", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind, id, nickname, reason }),
    }).catch(() => null);
    setBusy(false);
    if (response?.ok) {
      playStore.write(withHidden(device, hiddenKey(game, nickname)));
      setOpen(null);
      setNotice(t.reported);
    } else setNotice(t.failed);
  }

  return (
    <details className="text-sm" data-play-safety>
      <summary className="min-h-11 cursor-pointer py-3 text-fg-secondary">{t.title}</summary>
      <p className="mb-2 text-fg-secondary">{t.lead}</p>
      {notice && <p role="status" className="mb-2 text-fg-primary">{notice}</p>}
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {shown.map((nickname) => (
          <li key={nickname} className="flex min-w-0 flex-col gap-1">
            <div className="flex min-w-0 flex-wrap items-center gap-x-4">
              <span className="min-w-0 wrap-anywhere font-medium text-fg-primary">{nickname}</span>
              <button type="button" className={LINK} onClick={() => playStore.write(withHidden(device, hiddenKey(game, nickname)))} data-play-hide>
                {t.hide}
              </button>
              <button type="button" className={LINK} onClick={() => { setOpen(open === nickname ? null : nickname); setReason(null); }} data-play-report>
                {fill(t.report, { name: nickname })}
              </button>
            </div>
            {open === nickname && (
              <fieldset className="m-0 flex min-w-0 flex-col gap-1 border-0 p-0">
                <legend className="mb-1 p-0 font-medium text-fg-primary">{t.why}</legend>
                {REASONS.map((r) => (
                  <label key={r} className="flex min-h-11 items-center gap-3 text-base text-fg-primary">
                    <input type="radio" name={`play-reason-${nickname}`} className="h-5 w-5 shrink-0" checked={reason === r} onChange={() => setReason(r)} />
                    {t.reasons[r]}
                  </label>
                ))}
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center justify-center self-start rounded-control bg-action px-4 font-medium text-on-action hover:opacity-90 disabled:opacity-50"
                  disabled={busy || !reason}
                  onClick={() => report(nickname)}
                >
                  {t.send}
                </button>
              </fieldset>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}
