"use client";

import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { countdownSeconds } from "@/lib/domain/speaking/recording";
import type { TakeState } from "./use-take";

type T = Dictionary["speaking"];

/** The control. One big target, centred, reachable with a thumb. */
export function RecordControl({ t, take }: { t: T; take: TakeState }) {
  const { recorder, supported, busy, num, beginTake } = take;
  return (
    <div className="flex flex-col items-center gap-4">
      {recorder.state !== "recording" && (
        <button
          type="button"
          onClick={beginTake}
          disabled={!supported || busy}
          /* h-24 w-24, not `min-h-20 min-w-20 px-6`. The old pair gave the
             padding the last word, so a circle with "Nochmals" in it came
             out as a lozenge — the one control on the page, misshapen.
             Fixed dimensions and a wrapped label keep it round at every
             word length in all seven languages. */
          className="flex h-24 w-24 items-center justify-center rounded-full bg-accent px-2 text-center text-base font-semibold leading-tight text-on-accent transition-opacity disabled:bg-surface-sunk disabled:text-fg-muted"
        >
          {busy ? t.recordWait : recorder.state === "done" || recorder.state === "error" ? t.again : t.record}
        </button>
      )}

      {recorder.state === "recording" && (
        <>
          {/* The level is the point of this element: a dead microphone has
              to be visible in the first second, not after the take. */}
          <div
            aria-hidden="true"
            className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-accent"
            style={{ transform: `scale(${1 + recorder.level * 0.25})`, transition: "transform 80ms linear" }}
          >
            <span className="h-3 w-3 rounded-full bg-accent" />
          </div>
          <p className="font-mono text-sm text-fg-muted" aria-live="polite">
            {t.recordingNow} · {num(Math.floor(recorder.elapsedMs / 1000))} {t.seconds}
            {countdownSeconds(recorder.elapsedMs, recorder.limitMs) !== null && <> · {fill(t.stopsIn, { n: num(countdownSeconds(recorder.elapsedMs, recorder.limitMs) ?? 0) })}</>}
          </p>
          <button
            type="button"
            onClick={recorder.stop}
            className="min-h-12 rounded-control border border-border-strong px-6 text-base font-semibold text-fg-primary"
          >
            {t.stop}
          </button>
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
