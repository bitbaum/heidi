"use client";

import type { Dictionary } from "@/lib/i18n";
import type { LeadLine } from "@/lib/domain/situations/run";
import { useDisplay } from "../../course/use-display";
import { useExerciseWords } from "../../exercises/words";
import { Meaning } from "../../shared/meaning";
import { ListenLine } from "../../voice/listen-line";
import { PlayLine } from "../line-voices";

/**
 * The conversation on the way to the next task (`leadOf`, `run.ts`): what the
 * other person said since the last one, each line with its meaning and its
 * voice. It replaces the screens that showed one such line alone and said
 * there was no question about it.
 */
export function LeadLines({ lines, t }: { lines: readonly LeadLine[]; t: Dictionary["situationRun"] }) {
  const display = useDisplay();
  const { voiceT } = useExerciseWords();
  if (lines.length === 0) return null;
  return (
    <section data-run-lead className="mb-8">
      <p className="kicker mb-3">{t.follow.before}</p>
      <ol className="m-0 flex list-none flex-col gap-2 p-0">
        {lines.map((line) => (
          <li key={line.line} className="flex max-w-[92%] items-start gap-3 rounded-card border border-border-subtle bg-surface-card px-3 py-3">
            <ListenLine line={{ target: line.said }} t={voiceT} compact />
            <div className="min-w-0 flex-1">
              <p lang={display.tag} dir={display.dir} className="mb-0 wrap-anywhere text-base font-semibold leading-snug text-fg-primary">
                {line.said}
              </p>
              <p lang={display.bridgeTag} className="mb-0 mt-1 wrap-anywhere text-sm leading-snug text-fg-secondary">
                <Meaning text={line.german} />
              </p>
              <PlayLine line={line.line} label={t.heard.play} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
