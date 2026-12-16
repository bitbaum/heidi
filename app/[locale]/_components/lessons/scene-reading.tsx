import type { ReadingPoint } from "@/lib/domain/lessons/reading";

/** A situation lesson's reading (`lessons/reading.ts`): each word, its meaning, and the line it is said in beside its German. */
export function SceneReading({ points, tag, bridgeTag }: { points: readonly ReadingPoint[]; tag: string; bridgeTag: string }) {
  return (
    <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
      {points.map((p) => (
        <li key={p.word} className="py-4">
          <p className="mb-1 font-heading text-lg font-semibold text-fg-primary">
            <span lang={tag}>{p.word}</span> <span className="font-normal text-fg-secondary">=</span> <span lang={bridgeTag}>{p.means}</span>
          </p>
          <p className="mb-0 text-dialect" lang={tag}>«{p.target}»</p>
          <p className="mb-0 text-sm text-fg-secondary" lang={bridgeTag}>{p.bridge}</p>
        </li>
      ))}
    </ul>
  );
}
