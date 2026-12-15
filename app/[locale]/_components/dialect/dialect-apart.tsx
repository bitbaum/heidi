import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { LOCALE_TAGS } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { href } from "@/lib/i18n/routes";
import { DISPLAY } from "@/lib/variety/display";
import { GRID } from "@/lib/dialects/grid-active";
import { apartness } from "@/lib/dialects/grid";
import { guessRounds } from "@/lib/dialects/guess";
import { SOURCES, type SourceId } from "@/lib/research/sources";
import { GuessDialect } from "./guess-dialect";

/** «Guess the dialect», fed from the atlas on the server. */
export function GuessSection({ t, className }: { t: Dictionary["dialect"]["grid"]; className: string }) {
  if (!GRID) return null;
  const names = Object.fromEntries(DISPLAY.areas.map((a) => [a.id, a.endonym]));
  const rounds = guessRounds(GRID, DISPLAY.areas.map((a) => a.id));
  return (
    <section id="guess" aria-labelledby="guess-heading" className={className}>
      <h2 id="guess-heading" className="subhead">
        {t.guessTitle}
      </h2>
      <div className="mt-6 max-w-xl">
        <GuessDialect rounds={rounds} names={names} tag={DISPLAY.tag} bridgeTag={DISPLAY.bridgeTag} t={t} />
      </div>
    </section>
  );
}

/**
 * «Which dialect is the most different?», answered by measuring: for every
 * area, how often its commonest form differs from each other area's, over
 * every map of the atlas, averaged. A ranking anyone can recompute
 * (`scripts/atlas-grid.ts`), not an opinion poll.
 */
export function ApartSection({ locale, t, className }: { locale: Locale; t: Dictionary["dialect"]["grid"]; className: string }) {
  if (!GRID) return null;
  const rows = apartness(GRID);
  const max = rows[0]?.share ?? 1;
  const pct = (v: number) => new Intl.NumberFormat(LOCALE_TAGS[locale], { maximumFractionDigits: 0 }).format(v * 100);
  const name = (id: string) => DISPLAY.areas.find((a) => a.id === id)?.endonym ?? id;
  const source = SOURCES[GRID.atlas.source as SourceId];
  return (
    <section id="apart" aria-labelledby="apart-heading" data-dialect-apart className={className}>
      <h2 id="apart-heading" className="subhead">
        {t.apartTitle}
      </h2>
      <p className="mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{fill(t.apartLead, { maps: String(GRID.atlas.mapsRead) })}</p>
      <ol className="mt-6 flex max-w-xl flex-col gap-2">
        {rows.map((row) => (
          <li key={row.area} className="flex items-center gap-3">
            <Link href={`${href(locale, "dialect")}/${row.area}`} lang={DISPLAY.tag} dir={DISPLAY.dir} className="w-48 shrink-0 text-link underline underline-offset-4 hover:text-accent">
              {name(row.area)}
            </Link>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-page">
              <span className="block h-full rounded-full bg-fg-primary" style={{ width: `${Math.round((row.share / max) * 100)}%` }} />
            </span>
            <span className="w-12 text-right font-mono text-caption text-fg-muted">{pct(row.share)} %</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 max-w-measure text-sm text-fg-muted">
        {t.source}:{" "}
        <a href={source.url} rel="noreferrer" className="underline underline-offset-4 hover:text-fg-primary">
          {source.title}
        </a>{" "}
        · {t.atlasNote}
      </p>
    </section>
  );
}
