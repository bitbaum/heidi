import type { WritingPoint } from "@/lib/domain/lessons/writing";

/** A writing lesson's reading (`lessons/writing.ts`): the region's form, the other one, the source's own words, and where to read them. */
export function WritingReading({ points, t, lang }: { points: readonly WritingPoint[]; t: { swiss: string; other: string; source: string }; lang: string }) {
  return (
    <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0" lang={lang}>
      {points.map((p) => (
        <li key={p.form} className="py-4">
          <p className="mb-1 text-fg-primary">
            <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.swiss}</span>{" "}
            <span className="font-heading text-lg font-semibold">{p.form}</span>
          </p>
          {p.other && (
            <p className="mb-1 text-fg-secondary">
              <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.other}</span> {p.other}
            </p>
          )}
          {p.quote && <p className="mb-1 text-sm italic text-fg-secondary">«{p.quote}»</p>}
          <p className="mb-0 text-sm text-fg-muted">
            {t.source}: {p.url ? <a href={p.url} className="underline underline-offset-4" target="_blank" rel="noopener noreferrer">{p.source}</a> : p.source}
          </p>
        </li>
      ))}
    </ul>
  );
}
