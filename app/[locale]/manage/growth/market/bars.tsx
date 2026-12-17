import Link from "next/link";

export type Bar = { key: string; label: string; value: number; shown: string; href?: string };

/**
 * A ranked list with a bar per row: one series, one colour, the value
 * written beside each label so nothing is read off the bar alone. Bars
 * are scaled to the largest row; the row's full text is also its hover
 * title. Server-rendered, no script.
 */
export function Bars({ rows, label }: { rows: readonly Bar[]; label: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul aria-label={label} className="m-0 grid list-none gap-3 p-0">
      {rows.map((r) => {
        const text = (
          <span className="flex min-w-0 items-baseline justify-between gap-4 text-sm">
            <span className="min-w-0 truncate text-fg-primary">{r.label}</span>
            <span className="shrink-0 tabular-nums text-fg-secondary">{r.shown}</span>
          </span>
        );
        return (
          <li key={r.key} title={`${r.label}: ${r.shown}`} className="min-w-0">
            {r.href ? (
              <Link href={r.href} prefetch={false} className="block hover:underline">
                {text}
              </Link>
            ) : (
              text
            )}
            <span aria-hidden="true" className="mt-1 block h-2 w-full overflow-hidden rounded-full bg-border-subtle">
              <span className="block h-full rounded-full bg-fg-primary" style={{ width: `${Math.max(r.value > 0 ? 2 : 0, (100 * r.value) / max)}%` }} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
