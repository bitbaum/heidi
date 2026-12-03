import type { Dictionary } from "@/lib/i18n";

export type BoardRow = { rank: number; nickname: string; value: string; extra?: string; mine?: boolean };

/**
 * A board: rank, name, score (and, for a challenge, time). One shape for the
 * challenge's board, the board after each live question and the rest of the
 * podium.
 *
 * A list rather than a table, so a long name wraps inside its own cell on a
 * 320-pixel phone instead of widening the page. Names are what players typed,
 * so they wrap anywhere and are rendered as text.
 */
export function Board({
  t,
  lines,
  valueLabel,
  extraLabel,
}: {
  t: Dictionary["play"];
  lines: readonly BoardRow[];
  valueLabel: string;
  extraLabel?: string;
}) {
  return (
    <ol className="flex min-w-0 max-w-md flex-col" data-board>
      {lines.map((line, i) => (
        <li
          key={`${line.rank}-${line.nickname}-${i}`}
          className={`grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-baseline gap-x-3 border-b border-border-subtle py-2 ${line.mine ? "font-semibold text-fg-primary" : "text-fg-secondary"}`}
        >
          <span className="font-mono text-sm tabular-nums text-fg-muted">{line.rank}.</span>
          <span className="min-w-0 wrap-anywhere text-base">
            {line.nickname}
            {line.mine && <span className="ml-2 text-caption font-normal text-fg-muted">({t.you})</span>}
          </span>
          <span className="whitespace-nowrap text-right font-mono text-sm tabular-nums">
            <span className="sr-only">{valueLabel}: </span>
            {line.value}
            {line.extra !== undefined && (
              <>
                <span className="sr-only">, {extraLabel}: </span>
                <span aria-hidden="true" className="text-fg-muted"> · </span>
                {line.extra}
              </>
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}
