import { byLine, type ReadingPoint } from "@/lib/domain/lessons/reading";

/** A situation lesson's reading (`lessons/reading.ts`): each line beside its German, under the words it carries and their meaning. */
export function SceneReading({ points, tag, bridgeTag }: { points: readonly ReadingPoint[]; tag: string; bridgeTag: string }) {
  return (
    <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
      {byLine(points).map((line) => (
        <li key={line.target} className="py-4">
          {line.words.map((w) => (
            <p key={w.word} className="mb-1 font-heading text-lg font-semibold text-fg-primary">
              <span lang={tag}>{w.word}</span> <span className="font-normal text-fg-secondary">=</span> <span lang={bridgeTag}>{w.means}</span>
            </p>
          ))}
          <p className="mb-0 text-dialect" lang={tag}>«{line.target}»</p>
          <p className="mb-0 text-sm text-fg-secondary" lang={bridgeTag}>{line.bridge}</p>
        </li>
      ))}
    </ul>
  );
}
