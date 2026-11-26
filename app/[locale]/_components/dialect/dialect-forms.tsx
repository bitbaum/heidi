import type { Cell } from "@/lib/dialects/register";
import type { Marked } from "@/lib/dialects/pure";

/**
 * One cell of the dialect register, drawn: the form, loud; the part that
 * differs from its neighbour in the site's one red; what else the source
 * shows in the area, small, underneath. An empty cell says «nicht belegt» in
 * the same place and the same size, so a gap reads as a gap and not as a
 * layout fault.
 *
 * Shared by the comparison, the area profiles and the area page — the three
 * places a form is shown — so a form never looks like two different things.
 */
export function Form({
  cell,
  marked,
  tag,
  labels,
  size = "lg",
}: {
  cell: Cell;
  /** The form cut around what differs; absent when nothing is being compared. */
  marked?: Marked;
  /** BCP-47 of the dialect family, for `lang`. */
  tag: string;
  labels: { notAttested: string; also: string };
  size?: "lg" | "md";
}) {
  const scale = size === "lg" ? "text-xl sm:text-2xl" : "text-lg";
  if (cell.form === null) {
    return <span className={`block font-heading ${scale} leading-snug tracking-display text-fg-muted`}>{labels.notAttested}</span>;
  }
  return (
    <span className="block min-w-0">
      <span lang={tag} className={`block font-heading ${scale} font-semibold leading-snug tracking-display text-fg-primary`}>
        {marked ? (
          <>
            {marked[0]}
            <span className="text-accent">{marked[1]}</span>
            {marked[2]}
          </>
        ) : (
          cell.form
        )}
      </span>
      {cell.also.length > 0 && (
        <span className="mt-1 block text-sm leading-snug text-fg-muted">
          {labels.also}{" "}
          {cell.also.map((v, i) => (
            <span key={`${v.form}-${v.place ?? ""}`}>
              {i > 0 && ", "}
              <span lang={tag} className="text-fg-secondary">
                {v.form}
              </span>
              {v.place && ` (${v.place})`}
            </span>
          ))}
        </span>
      )}
    </span>
  );
}

/** Where a cell's form was read: the source, the map or section, and the day. */
export function CellSources({ cell, label }: { cell: Cell; label: string }) {
  if (cell.sources.length === 0) return null;
  return (
    <span className="block text-sm leading-relaxed text-fg-muted">
      {label}:{" "}
      {cell.sources.map((s, i) => (
        <span key={`${s.id}-${s.locator}`}>
          {i > 0 && "; "}
          <a href={s.url} rel="noreferrer" lang="de" className="text-link underline underline-offset-4 hover:text-accent">
            {s.locator}
          </a>
        </span>
      ))}
    </span>
  );
}
