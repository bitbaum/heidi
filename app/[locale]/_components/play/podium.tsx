import type { Dictionary } from "@/lib/i18n";
import type { BoardLine } from "@/lib/domain/play/view";
import { Board } from "./board";

/**
 * The end of a live round: the first three on steps, the rest as the board.
 * Steps in the order a podium has them (second, first, third), from the
 * phone's narrowest width up: three columns of a third each, names wrapping
 * inside their own step.
 */
export function Podium({ t, board, mine }: { t: Dictionary["play"]; board: readonly BoardLine[]; mine?: string }) {
  const top = board.slice(0, 3);
  const order = [top[1], top[0], top[2]];
  const heights = ["h-20", "h-28", "h-14"];
  return (
    <section aria-labelledby="podium" className="flex min-w-0 flex-col gap-5" data-podium>
      <h2 id="podium" className="mb-0 font-heading text-2xl font-semibold text-fg-primary">
        {t.podium}
      </h2>
      <ol className="grid grid-cols-3 items-end gap-2">
        {order.map((line, i) =>
          line ? (
            <li key={`${line.rank}-${line.nickname}`} className="flex min-w-0 flex-col items-center gap-1 text-center">
              <span className={`min-w-0 max-w-full wrap-anywhere text-base ${line.nickname === mine ? "font-semibold text-fg-primary" : "text-fg-primary"}`}>{line.nickname}</span>
              <span className="font-mono text-sm tabular-nums text-fg-secondary">{line.score}</span>
              <span className={`flex w-full ${heights[i]} items-start justify-center rounded-t-control bg-surface-raised pt-2 font-heading text-2xl font-semibold text-fg-primary`}>
                {line.rank}
              </span>
            </li>
          ) : (
            <li key={`empty-${i}`} aria-hidden="true" />
          ),
        )}
      </ol>
      {board.length > 3 && (
        <Board
          t={t}
          lines={board.slice(3).map((b) => ({ rank: b.rank, nickname: b.nickname, value: String(b.score), mine: b.nickname === mine }))}
          valueLabel={t.colPoints}
        />
      )}
    </section>
  );
}
