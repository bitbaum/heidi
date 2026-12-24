import type { Dictionary } from "@/lib/i18n";
import { byLine, type ReadingPoint } from "@/lib/domain/lessons/reading";
import { Meaning } from "../shared/meaning";
import { ListenLine } from "../voice/listen-line";

/**
 * A situation lesson's reading (`lessons/reading.ts`): each line beside its
 * German, under the words it carries and their meaning, and «Listen» where
 * the course's voice speaks the course's language (`ListenLine`).
 */
export function SceneReading({ points, tag, bridgeTag, voiceT }: { points: readonly ReadingPoint[]; tag: string; bridgeTag: string; voiceT: Dictionary["voice"] }) {
  return (
    <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
      {byLine(points).map((line, index) => (
        <li key={line.target} className="py-4">
          {line.words.map((w) => (
            <p key={w.word} className="mb-1 font-heading text-lg font-semibold text-fg-primary">
              <span lang={tag}>{w.word}</span> <span className="font-normal text-fg-secondary">=</span> <span lang={bridgeTag}><Meaning text={w.means} /></span>
            </p>
          ))}
          <p className="mb-0 text-dialect" lang={tag}>«{line.target}»</p>
          <p className="mb-0 text-sm text-fg-secondary" lang={bridgeTag}><Meaning text={line.bridge} /></p>
          <ListenLine line={line} t={voiceT} labelled={index === 0} />
        </li>
      ))}
    </ul>
  );
}
