"use client";

import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { countdownSeconds } from "@/lib/domain/speaking/recording";
import { NavIcon } from "../shell/nav-icon";
import type { TakeState } from "./use-take";

type T = Dictionary["speaking"];

const BUTTON = "group flex min-w-32 flex-col items-center gap-3 rounded-card disabled:cursor-not-allowed";
const DISC = "flex h-24 w-24 items-center justify-center rounded-full transition-transform";

/**
 * The control. One big target, centred, reachable with a thumb: a microphone,
 * and its word under it. The word used to stand IN the circle, where
 * «Aufnehmen» filled it from edge to edge and read as a label, not a button.
 */
export function RecordControl({ t, take }: { t: T; take: TakeState }) {
  const { recorder, supported, busy, num, beginTake } = take;
  return (
    <div className="flex flex-col items-center gap-4">
      {recorder.state !== "recording" && (
        <button type="button" onClick={beginTake} disabled={!supported || busy} className={BUTTON}>
          <span className={`${DISC} bg-accent text-on-accent group-active:scale-95 group-disabled:bg-surface-sunk group-disabled:text-fg-muted`}>
            <NavIcon route="speaking" className="h-9 w-9" />
          </span>
          <span className="text-base font-semibold text-fg-primary group-disabled:text-fg-muted">
            {busy ? t.recordWait : recorder.state === "done" || recorder.state === "error" ? t.again : t.record}
          </span>
        </button>
      )}

      {recorder.state === "recording" && (
        <>
          {/* The same button in the same place ends the take, as a phone's own
              recorder does. The level is the ring: a dead microphone has to be
              visible in the first second, not after the take. */}
          <button type="button" onClick={recorder.stop} className={BUTTON}>
            <span className="relative">
              <span aria-hidden="true" className="absolute inset-0 rounded-full bg-accent/25" style={{ transform: `scale(${1 + recorder.level * 0.4})`, transition: "transform 80ms linear" }} />
              <span className={`${DISC} relative border-2 border-accent bg-surface-page`}>
                <span className="h-7 w-7 rounded-sm bg-accent" />
              </span>
            </span>
            <span className="text-base font-semibold text-fg-primary">{t.stop}</span>
          </button>
          <p className="mb-0 font-mono text-sm tabular-nums text-fg-muted" aria-live="polite">
            {t.recordingNow} · {num(Math.floor(recorder.elapsedMs / 1000))} {t.seconds}
            {countdownSeconds(recorder.elapsedMs, recorder.limitMs) !== null && <> · {fill(t.stopsIn, { n: num(countdownSeconds(recorder.elapsedMs, recorder.limitMs) ?? 0) })}</>}
          </p>
        </>
      )}

      {!supported && <p className="text-center text-sm text-fg-muted">{t.micUnsupported}</p>}
      {recorder.error === "denied" && <p role="alert" className="text-center text-sm text-danger">{t.micDenied}</p>}
      {recorder.error === "unsupported" && <p role="alert" className="text-center text-sm text-danger">{t.micUnsupported}</p>}
      {recorder.error === "failed" && <p role="alert" className="text-center text-sm text-danger">{t.failed}</p>}
      {recorder.processed && recorder.error === null && <p className="mb-0 text-center text-sm text-fg-secondary">{t.processingNote}</p>}
    </div>
  );
}
