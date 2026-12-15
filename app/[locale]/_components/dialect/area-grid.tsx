import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { LOCALE_TAGS } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { href } from "@/lib/i18n/routes";
import { DISPLAY } from "@/lib/variety/display";
import { GRID } from "@/lib/dialects/grid-active";
import { differingWords, headline, neighboursOf, share } from "@/lib/dialects/grid";
import { factsOf, factText } from "@/lib/dialects/facts";
import { SOURCES, type SourceId } from "@/lib/research/sources";
import { LEXICON, REFERENCE_PLACE } from "@/lib/lexicon/all";
import { conceptsFor, shippable } from "@/lib/lexicon/forms";

const H2 = "font-heading text-section font-semibold leading-tight tracking-display text-fg-primary";

/**
 * What the atlas and the facts say about one area, for its page.
 *
 * ORDER FOR A VISITOR, NOT FOR A LINGUIST. The surprising things first (good
 * to know), then the words that would trip a Zurich learner, then the
 * numbers; the history sits behind a tap. A page someone enjoys is one they
 * finish, and the depth is there for whoever opens it.
 */
export function AreaGrid({ area, locale, t }: { area: string; locale: Locale; t: Dictionary["dialect"]["grid"] }) {
  const facts = factsOf(area);
  const quick = facts.filter((f) => f.kind === "fact");
  const history = facts.filter((f) => f.kind === "history");
  const name = (id: string) => DISPLAY.areas.find((a) => a.id === id)?.endonym ?? id;
  const pct = (value: number) => new Intl.NumberFormat(LOCALE_TAGS[locale], { maximumFractionDigits: 0 }).format(value * 100);

  return (
    <>
      {facts.length > 0 && (
        <section aria-labelledby="facts" data-area-facts className="mt-12 border-t border-border-subtle pt-10">
          <h2 id="facts" className={H2}>
            {t.factsTitle}
          </h2>
          <ul className="mt-4 flex flex-col gap-4">
            {quick.map((fact) => {
              const { text, lang } = factText(fact, locale);
              return (
                <li key={fact.text.de} className="max-w-measure">
                  <p lang={lang} className="text-base leading-relaxed text-fg-primary">
                    {text}
                  </p>
                  <SourceLink id={fact.source} label={t.source} />
                </li>
              );
            })}
          </ul>
          {history.length > 0 && (
            <details className="mt-6 max-w-measure rounded-control border border-border-subtle p-4">
              <summary className="cursor-pointer font-medium text-fg-primary">{t.historyTitle}</summary>
              {history.map((fact) => {
                const { text, lang } = factText(fact, locale);
                return (
                  <div key={fact.text.de} className="mt-3">
                    <p lang={lang} className="text-base leading-relaxed text-fg-secondary">
                      {text}
                    </p>
                    <SourceLink id={fact.source} label={t.source} />
                  </div>
                );
              })}
            </details>
          )}
        </section>
      )}

      {GRID && !GRID.atlas.distances[area] && area !== GRID.atlas.reference && <RecordedWords area={area} locale={locale} t={t} />}
      {GRID && <AtlasSections area={area} locale={locale} t={t} name={name} pct={pct} />}
    </>
  );
}

/**
 * WORDS FOR AN AREA THE ATLAS DOES NOT COVER (Liechtenstein): the shared word
 * list's forms (`lib/lexicon`), as the sources write them, the reference
 * place first and the others as notes, each word with the source it was read
 * in. A few here; every word, with the recordings, on the vocabulary page.
 */
function RecordedWords({ area, locale, t }: { area: string; locale: Locale; t: Dictionary["dialect"]["grid"] }) {
  const rows = conceptsFor(LEXICON, area)
    .map(({ concept, forms }) => ({ concept, forms: forms.filter(shippable) }))
    .filter((r) => r.forms.length > 0);
  if (rows.length === 0) return null;
  const [ref, ...rest] = REFERENCE_PLACE[area] ?? [];
  const SHOWN = 6;
  return (
    <section aria-labelledby="recorded" data-area-recorded className="mt-12 border-t border-border-subtle pt-10">
      <h2 id="recorded" className={H2}>
        {t.recorded.title}
      </h2>
      <p className="mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">
        {fill(t.recorded.lead, { ref: ref ?? "", others: rest.join(", ") })}
      </p>
      <ul className="mt-4 flex flex-col gap-2">
        {rows.slice(0, SHOWN).map(({ concept, forms }) => {
          const main = ref ? forms.filter((f) => f.place === ref) : forms;
          const others = rest.flatMap((place) => forms.filter((f) => f.place === place).map((f) => `${place}: ${f.text}`));
          const cite = [...new Set(forms.flatMap((f) => f.evidence.map((e) => e.source)))].filter((id): id is SourceId => id in SOURCES);
          return (
            <li key={concept.id} className="grid grid-cols-safe gap-1 rounded-control border border-border-subtle p-3 sm:grid-cols-[1fr_auto] sm:gap-4">
              <div className="min-w-0">
                <p className="m-0">
                  <span lang={DISPLAY.tag} className="font-heading text-lg font-semibold text-dialect">
                    {main.map((f) => f.text).join(", ")}
                  </span>
                  {others.length > 0 && (
                    <span lang={DISPLAY.tag} className="ml-3 text-sm text-fg-muted">
                      {others.join(" · ")}
                    </span>
                  )}
                </p>
                <p className="mb-0 mt-1 text-xs text-fg-muted">
                  {t.source}:{" "}
                  {cite.map((id, i) => (
                    <span key={id}>
                      {i > 0 && " · "}
                      <SourceInline id={id} />
                    </span>
                  ))}
                </p>
              </div>
              <span lang={DISPLAY.bridgeTag} className="text-sm text-fg-secondary">
                {concept.meaning}
              </span>
            </li>
          );
        })}
      </ul>
      <Link href={`${href(locale, "vocabulary")}/dialects/${area}`} className="mt-4 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
        {fill(t.recorded.all, { count: String(rows.length) })} →
      </Link>
    </section>
  );
}

function AtlasSections({
  area,
  locale,
  t,
  name,
  pct,
}: {
  area: string;
  locale: Locale;
  t: Dictionary["dialect"]["grid"];
  name: (id: string) => string;
  pct: (v: number) => string;
}) {
  const grid = GRID!;
  const ref = grid.atlas.reference;
  const source = grid.atlas.source;
  const own = area === ref;
  const row = grid.atlas.distances[area]?.[ref];
  // An area the atlas never surveyed (Liechtenstein: not in the SDS) says so
  // instead of showing an empty distance with the atlas cited under it.
  if (!own && !grid.atlas.distances[area]) {
    return (
      <section aria-labelledby="distance" data-area-distance className="mt-12 border-t border-border-subtle pt-10">
        <h2 id="distance" className={H2}>{fill(t.distanceTitle, { ref: name(ref) })}</h2>
        <p className="mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{t.notInAtlas}</p>
      </section>
    );
  }
  const nearest = neighboursOf(grid, area).slice(0, 3);
  const words = own ? [] : differingWords(grid, area, source).filter(({ map }) => !/[-[]/.test(map.title));
  const SHOWN = 8;

  return (
    <>
      {words.length > 0 && (
        <section aria-labelledby="differ" data-area-differ className="mt-12 border-t border-border-subtle pt-10">
          <h2 id="differ" className={H2}>
            {t.differTitle}
          </h2>
          <p className="mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{fill(t.differLead, { ref: name(ref) })}</p>
          <WordList items={words.slice(0, SHOWN)} refName={name(ref)} />
          {words.length > SHOWN && (
            <details className="mt-3">
              <summary className="cursor-pointer text-link underline underline-offset-4">{fill(t.differMore, { count: String(words.length) })}</summary>
              <WordList items={words.slice(SHOWN)} refName={name(ref)} />
            </details>
          )}
        </section>
      )}

      <section aria-labelledby="distance" data-area-distance className="mt-12 border-t border-border-subtle pt-10">
        <h2 id="distance" className={H2}>
          {own ? t.nearest : fill(t.distanceTitle, { ref: name(ref) })}
        </h2>
        {row && (
          <>
            <p className="mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">
              {fill(t.distanceLead, { ref: name(ref), words: pct(share(row.words)), sounds: pct(share(row.sounds)) })}
            </p>
          </>
        )}
        {!own && <h3 className="mt-6 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.nearest}</h3>}
        <ul className="mt-3 flex flex-col gap-2">
          {nearest.map((n) => (
            <li key={n.area} className="flex items-center gap-3">
              <Link href={`${href(locale, "dialect")}/${n.area}`} lang={DISPLAY.tag} dir={DISPLAY.dir} className="w-44 shrink-0 text-link underline underline-offset-4 hover:text-accent">
                {name(n.area)}
              </Link>
              <Bar value={n.share} label={`${pct(n.share)} %`} />
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-measure text-sm text-fg-muted">
          {t.source}: <SourceInline id={source} /> · {t.atlasNote}
        </p>
      </section>
    </>
  );
}

function WordList({ items, refName }: { items: ReturnType<typeof differingWords>; refName: string }) {
  return (
    <ul className="mt-4 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
      {items.map(({ map, theirs, ours }) => (
        <li key={map.id} className="border-b border-border-subtle py-2">
          <span lang={DISPLAY.tag} dir={DISPLAY.dir} className="font-heading text-lg font-semibold text-dialect">
            {theirs.kind === "forms" ? headline(theirs.forms[0]!.form, 1) : ""}
          </span>{" "}
          <span lang={DISPLAY.bridgeTag} className="text-sm text-fg-secondary">
            {map.title}
          </span>
          <span className="block text-caption text-fg-muted">
            <span lang={DISPLAY.tag} dir={DISPLAY.dir}>
              {refName}: {ours.kind === "forms" ? headline(ours.forms[0]!.form, 1) : ""}
            </span>{" "}
            · SDS {map.id}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** A plain bar: the share it shows is printed beside it, so it is never the only carrier. */
function Bar({ value, label }: { value: number; label: string }) {
  return (
    <span className="flex flex-1 items-center gap-3" aria-hidden="false">
      <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-page">
        <span className="block h-full rounded-full bg-fg-primary" style={{ width: `${Math.round(value * 100)}%` }} />
      </span>
      <span className="w-12 text-right font-mono text-caption text-fg-muted">{label}</span>
    </span>
  );
}

function SourceLink({ id, label }: { id: string; label: string }) {
  const source = SOURCES[id as SourceId];
  if (!source) return null;
  return (
    <p className="mt-1 text-caption text-fg-muted">
      {label}:{" "}
      <a href={source.url} rel="noreferrer" className="underline underline-offset-4 hover:text-fg-primary">
        {source.title}
      </a>
    </p>
  );
}

function SourceInline({ id }: { id: string }) {
  const source = SOURCES[id as SourceId];
  return source ? (
    <a href={source.url} rel="noreferrer" className="underline underline-offset-4 hover:text-fg-primary">
      {source.title}
    </a>
  ) : null;
}
