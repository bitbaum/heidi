import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import type { MapShapeId } from "@/lib/geo/language-map";
import { LanguageMap } from "./language-map";

/**
 * The top of an area's page — a dialect or a national language: where you
 * came from, what it is called by its speakers, and where it is, on the same
 * map the area was opened from, filled in red.
 *
 * ONE HEADER FOR BOTH KINDS. A reader who taps Bern and then the Romandie on
 * the same map should land on two pages that look like the same kind of
 * thing, because they are; the page below decides what there is to say.
 */
export function AreaHeader({
  locale,
  back,
  kicker,
  title,
  titleLang,
  lead,
  facts,
  selected,
  map,
  children,
}: {
  locale: Locale;
  back: { href: string; label: string };
  kicker: string;
  title: string;
  titleLang: string;
  /** One sentence under the title, when the page has one. */
  lead?: string;
  /** Small facts under it: what it is called here, the cantons. */
  facts: readonly string[];
  selected: MapShapeId;
  map: Dictionary["dialects"]["map"];
  children?: React.ReactNode;
}) {
  return (
    <header className="border-b border-border-subtle pb-10 pt-6 sm:pb-12 sm:pt-8">
      <div className="grid grid-cols-safe items-center gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="min-w-0">
          <Link data-page-back href={back.href} className="inline-flex min-h-11 items-center font-mono text-caption uppercase tracking-caps text-link hover:text-accent">
            ← {back.label}
          </Link>
          <p className="kicker mb-0 mt-4">{kicker}</p>
          <h1 lang={titleLang} className="headline mt-2 text-title">
            {title}
          </h1>
          {lead && <p className="mb-0 mt-4 max-w-measure text-lead leading-relaxed text-fg-secondary">{lead}</p>}
          {facts.map((fact) => (
            <p key={fact} className="mb-0 mt-3 font-mono text-caption uppercase tracking-caps text-fg-muted">
              {fact}
            </p>
          ))}
          {children && <div className="mt-5">{children}</div>}
        </div>
        <div className="mx-auto w-full min-w-0 max-w-md lg:max-w-none">
          <LanguageMap locale={locale} t={map} selected={selected} list={false} labels={false} />
        </div>
      </div>
    </header>
  );
}
