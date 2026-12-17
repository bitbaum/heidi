"use client";

import { useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useDisplay } from "../course/use-display";
import type { CheckForm } from "@/lib/domain/check/forms";
import { Actions, PRIMARY, QUIET } from "../exercises/actions";

/**
 * THE LISTENING CHECK ON SCREEN (`lib/domain/check/listening.ts`).
 *
 * One line at a time: play it, choose what was meant among three. The line
 * is never shown before the answer; the options appear once it has been
 * heard. A second hearing is offered once per line, as in the fide test's
 * listening part, and counted (a replay changes what is measured). At the
 * end, every line as it was said, with what it meant.
 */
type Line = { audio: string; options: string[] };
type Marked = { score: number; total: number; correct: boolean[]; answers: number[]; said: string[]; counted: boolean };

export function ListeningRun({ domain, form, t, failedText }: { domain: string; form: CheckForm; t: Dictionary["progressCheck"]["listen"]; failedText: string }) {
  const display = useDisplay();
  const [lines, setLines] = useState<Line[] | null>(null);
  const [at, setAt] = useState(0);
  const [plays, setPlays] = useState(0);
  const [share, setShare] = useState(false);
  const [done, setDone] = useState<Marked | null>(null);
  const [failed, setFailed] = useState(false);
  const picks = useRef<number[]>([]);
  const replays = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);

  async function start() {
    setFailed(false);
    const response = await fetch(`/api/check/${encodeURIComponent(domain)}/listening?form=${form}`).catch(() => null);
    const body = (await response?.json().catch(() => null)) as { ready?: boolean; lines?: Line[] } | null;
    if (!body?.ready || !body.lines) return setFailed(true);
    setLines(body.lines);
  }

  function play() {
    if (!lines || plays >= 2) return;
    if (plays === 1) replays.current += 1;
    setPlays(plays + 1);
    audio.current?.play().catch(() => setFailed(true));
  }

  async function choose(option: number) {
    if (!lines) return;
    picks.current[at] = option;
    if (at + 1 < lines.length) {
      setAt(at + 1);
      setPlays(0);
      return;
    }
    const response = await fetch(`/api/check/${encodeURIComponent(domain)}/listening`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ form, picks: picks.current, replays: replays.current, share }),
    }).catch(() => null);
    const marked = (await response?.json().catch(() => null)) as Marked | null;
    if (!response?.ok || !marked) return setFailed(true);
    setDone(marked);
  }

  if (done) {
    return (
      <div className="mt-6 flex flex-col gap-4" data-listen-done>
        <p className="mb-0 font-heading text-2xl font-semibold tracking-display text-fg-primary">{fill(t.result, { score: String(done.score), total: String(done.total) })}</p>
        <p className="mb-0 text-sm font-medium text-fg-secondary">{t.said}</p>
        <ol className="m-0 flex list-none flex-col gap-3 p-0">
          {done.said.map((said, i) => (
            <li key={i} className="flex gap-2 text-base" data-listen-line={done.correct[i] ? "right" : "wrong"}>
              <span aria-hidden className={done.correct[i] ? "text-correct" : "text-incorrect-ink"}>
                {done.correct[i] ? "✓" : "✗"}
              </span>
              {/* The line and what it meant: the right answer after every question is what
                  turns a check into learning (Butler & Roediger 2008). */}
              <span className="flex flex-col">
                <span lang={display.tag} className="font-medium text-dialect">
                  {said}
                </span>
                {lines?.[i] && <span className="text-sm text-fg-secondary">{lines[i]!.options[done.answers[i]!]}</span>}
              </span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (!lines) {
    return (
      <div className="mt-6 flex flex-col gap-3">
        <label className="flex items-start gap-3 text-sm text-fg-secondary">
          <input type="checkbox" className="mt-1 h-5 w-5" checked={share} onChange={(e) => setShare(e.target.checked)} data-listen-share />
          <span>{t.share}</span>
        </label>
        <Actions>
          <button type="button" className={PRIMARY} onClick={start} data-listen-start>
            {t.play}
          </button>
        </Actions>
        {failed && <p className="mb-0 text-sm text-fg-primary" data-listen-failed>{failedText}</p>}
      </div>
    );
  }

  const line = lines[at]!;
  return (
    <div className="mt-6 flex flex-col gap-4" data-listen-run data-listen-at={at}>
      {failed && <p className="mb-0 text-sm text-fg-primary" data-listen-failed>{failedText}</p>}
      <p className="mb-0 text-sm text-fg-muted">
        {at + 1} / {lines.length}
      </p>
      {/* Remounted per line, so the next line never starts from the last one's buffer. */}
      <audio key={line.audio} ref={audio} src={line.audio} preload="auto" />
      <Actions>
        <button type="button" className={plays === 0 ? PRIMARY : QUIET} onClick={play} disabled={plays >= 2} data-listen-play>
          {plays === 0 ? t.play : t.again}
        </button>
      </Actions>
      {plays > 0 && (
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-2 font-medium text-fg-primary">{t.choose}</legend>
          {line.options.map((option, i) => (
            <button key={i} type="button" className="min-h-11 rounded-control border border-border-strong bg-surface-card px-4 py-3 text-left text-base text-fg-primary hover:bg-surface-raised" onClick={() => choose(i)} data-listen-option={i}>
              {option}
            </button>
          ))}
        </fieldset>
      )}
    </div>
  );
}
