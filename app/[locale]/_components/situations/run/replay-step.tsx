"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { ReplayStep as Step, RunOutcome } from "@/lib/domain/situations/run";
import type { RunLine } from "@/lib/domain/situations/scene";
import { useDisplay } from "../../course/use-display";
import { Actions, PRIMARY, QUIET } from "../../exercises/actions";
import { Meaning } from "../../shared/meaning";
import { PlayLine } from "../line-voices";

/** How long a line stands alone before the next arrives: a base, and more for a longer line. */
const paceMs = (line: string) => 900 + Math.min(1800, line.length * 28);

/**
 * The whole exchange once more, in order, without the German.
 *
 * WHO SPEAKS IS WHERE THE LINE STANDS: the other person's lines on the left,
 * the learner's own on the right, as in any conversation on a phone — and
 * each side is named where it first speaks, because a side is not a label.
 *
 * PACED, LINE BY LINE. The lines arrive one after another at reading speed,
 * so the exchange is followed rather than scanned; a tap on the screen's one
 * quiet button shows the rest at once, and a reader who asked for less motion
 * gets all of it at once to begin with. A new beat of the scene opens with a
 * little more room.
 *
 * HEARD WHERE A PERSON SAID IT. A line with an approved recording has its
 * play button under it (`PlayLine`); a line without keeps the text alone.
 *
 * NO GERMAN, UNTIL ASKED. That is the point of the replay. A line can still
 * be tapped to see what it means — the learner's own lines beyond the two
 * they built are met here for the first time (`met`).
 */
export function ReplayStep({
  step,
  lines,
  t,
  onDone,
}: {
  step: Step;
  /** The scene's lines, for the meaning a tapped line opens. */
  lines: readonly RunLine[];
  t: Dictionary["situationRun"];
  onDone: (outcome: RunOutcome) => void;
}) {
  const display = useDisplay();
  const total = step.lines.length;
  const [shown, setShown] = useState(1);
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set());
  const last = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (shown >= total) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const all = window.setTimeout(() => setShown(total), 0);
      return () => window.clearTimeout(all);
    }
    const timer = window.setTimeout(() => setShown((n) => n + 1), paceMs(step.lines[shown - 1]!.target));
    return () => window.clearTimeout(timer);
  }, [shown, total, step.lines]);

  // Keep the newest line on the screen while the exchange is arriving.
  useEffect(() => {
    if (shown > 1 && shown <= total) last.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [shown, total]);

  const toggle = (index: number) =>
    setOpen((before) => {
      const next = new Set(before);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  return (
    <div data-run-step="replay">
      <p className="kicker mb-0">{t.replay.title}</p>
      <p className="mb-0 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{t.replay.lead}</p>

      <ol aria-live="polite" className="mt-6 flex flex-col gap-2 pb-4">
        {step.lines.slice(0, shown).map((line, at) => {
          const before = step.lines[at - 1];
          const mine = line.speaker === "learner";
          const names = !before || before.speaker !== line.speaker;
          const newBeat = before !== undefined && before.beat !== line.beat;
          const german = lines[line.index]?.bridge;
          return (
            <li
              key={line.index}
              ref={at === shown - 1 ? last : undefined}
              className={`oc-verdict flex min-w-0 flex-col ${mine ? "items-end" : "items-start"} ${newBeat ? "mt-6" : names && at > 0 ? "mt-2" : ""}`}
            >
              {names && <span className="kicker mb-1">{t.speakers[line.speaker]}</span>}
              <button
                type="button"
                data-bubble
                aria-pressed={open.has(line.index)}
                onClick={() => toggle(line.index)}
                className={`min-h-11 max-w-[86%] rounded-control px-4 py-2.5 text-left ${mine ? "bg-action text-on-action" : "border border-border-subtle bg-surface-page text-fg-primary"}`}
              >
                <span lang={display.tag} dir={display.dir} className="block wrap-anywhere font-heading text-lg font-semibold leading-snug tracking-display">
                  {line.target}
                </span>
                {open.has(line.index) && german && (
                  <span lang={display.bridgeTag} className={`mt-1 block wrap-anywhere text-sm leading-snug ${mine ? "opacity-80" : "text-fg-secondary"}`}>
                    <Meaning text={german} />
                  </span>
                )}
              </button>
              {/* A person saying this line, where one has and it was approved: replay by ear (S04). None: the text alone. */}
              <PlayLine line={line.index} label={t.heard.play} />
            </li>
          );
        })}
      </ol>

      <Actions>
        <button type="button" onClick={() => onDone("done")} className={PRIMARY}>
          {t.replay.done}
        </button>
        {shown < total && (
          <button type="button" onClick={() => setShown(total)} className={QUIET}>
            {t.replay.all}
          </button>
        )}
      </Actions>
    </div>
  );
}
