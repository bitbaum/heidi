import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { DISPLAY } from "@/lib/variety/display";
import { BandHeader, Shell } from "../_components/shell/page-shell";
import { DialectReader } from "../_components/dialect/dialect-reader";

/**
 * The essay this page hands its hardest question to.
 *
 * A constant with a test behind it rather than a string in the JSX: a slug
 * typed inline is a 404 the day somebody renames the piece, and this is the
 * only link on the site that points at a specific essay.
 */
const WHY_MANY = "warum-die-schweiz-ihre-mundarten-behalten-hat";
import { DialectFigure } from "../_components/dialect/dialect-figure";
import { pageMetadata } from "@/lib/config/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "dialect", { title: dict.dialect.title, description: dict.dialect.lead });
}

/**
 * What Swiss German is, and where each dialect is spoken.
 *
 * Three facts carry the page, and each is one a German speaker gets wrong
 * before somebody tells them: it is spoken rather than written, it has no
 * correct spelling, and it is not one language. All three are already load-
 * bearing elsewhere in the product — the orthography note is why the checker
 * never says "wrong", and the diglossia is why Heidi produces Swiss Standard
 * German at all — so this page states them once where a reader can find them
 * rather than leaving them implicit in the behaviour.
 *
 * Below that, the map and every area, each linking to its own page.
 */
export default async function DialectPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.dialect;

  /**
   * Grouped by branch, which is the page's third fact made visible.
   *
   * "Swiss German is not one language" was argued in a paragraph and then
   * illustrated with eleven names in a flat grid — which reads as eleven
   * flavours of one thing, the opposite of the claim. The branches are the
   * structure, they are not ours (the atlas draws them), and they turn the
   * list into something a reader can hold: three groups, one line between
   * each, and Basel alone on the far side of the first.
   *
   * The order is the pack's, so the headings run north to south as the sound
   * changes do. Areas that belong to no single branch come last under their
   * own heading rather than being quietly filed under one of the three.
   */
  const byTown = (a: (typeof DISPLAY.areas)[number], b: (typeof DISPLAY.areas)[number]) =>
    Number(b.taught) - Number(a.taught) || a.town.localeCompare(b.town);

  const grouped = DISPLAY.dialectGroups.map((group) => ({
    id: group.id,
    words: t.groups[group.id as keyof typeof t.groups],
    areas: DISPLAY.areas.filter((a) => a.group === group.id).sort(byTown),
  }));
  const ungrouped = DISPLAY.areas.filter((a) => !a.group).sort(byTown);

  return (
    <Shell>
      <BandHeader title={t.title} lead={t.lead} />

      {/* Three columns only once there is room for three measures. At `sm` they
          were four words wide and read as a poem. */}
      <div className="grid gap-8 border-t border-border-subtle pt-10 lg:grid-cols-3 lg:gap-10">
        {[
          { title: t.spokenTitle, body: t.spokenBody },
          { title: t.noStandardTitle, body: t.noStandardBody },
          { title: t.notOneTitle, body: t.notOneBody },
        ].map((fact) => (
          <section key={fact.title}>
            <h2 className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
              {fact.title}
            </h2>
            <p className="mt-2 text-base leading-relaxed text-fg-secondary">{fact.body}</p>
          </section>
        ))}
      </div>

      {/* The practical question: a message arrived, where is it from and what
          does it say. Placed before the map because it is the one thing on this
          page a visitor can DO. */}
      <section aria-labelledby="reader" className="mt-14 border-t border-border-subtle pt-10">
        <h2
          id="reader"
          className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary"
        >
          {t.reader.title}
        </h2>
        <p className="mb-6 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary sm:text-lg">{t.reader.lead}</p>
        <DialectReader t={t.reader} locale={locale} />
      </section>

      {/* The question a visitor actually arrives with, answered where they are
          rather than left implicit in a map of eleven dots. The page states the
          shape of the answer in two sentences and hands the argument — with its
          sources — to the piece that can carry it. */}
      <section aria-labelledby="why" className="mt-14 border-t border-border-subtle pt-10">
        <h2
          id="why"
          className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary"
        >
          {t.whyManyTitle}
        </h2>
        <p className="mt-3 max-w-measure text-base leading-relaxed text-fg-secondary sm:text-lg">{t.whyManyBody}</p>
        <Link
          href={`${href(locale, "essays")}/${WHY_MANY}`}
          className="mt-4 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent"
        >
          {t.whyManyLink} →
        </Link>
      </section>

      <section aria-labelledby="areas" className="mt-14 border-t border-border-subtle pt-10">
        <h2
          id="areas"
          className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary"
        >
          {t.areasTitle}
        </h2>
        <p className="mb-6 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{t.areasLead}</p>

        <div className="mb-8">
          <DialectFigure plannedLabel={dict.home.dialectPlanned} othersLabel={dict.home.dialectOthers} />
        </div>

        <p className="mb-8 max-w-measure text-base leading-relaxed text-fg-secondary">{t.groupsLead}</p>

        <div className="flex flex-col gap-10">
          {grouped.map((group) => (
            <section key={group.id} aria-labelledby={`group-${group.id}`}>
              <h3
                id={`group-${group.id}`}
                className="font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary"
              >
                {group.words.name}
              </h3>
              <p className="mb-4 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">
                {group.words.body}
              </p>
              <AreaCards areas={group.areas} locale={locale} taughtLabel={t.taught} />
            </section>
          ))}

          {ungrouped.length > 0 && (
            <section aria-labelledby="group-spans">
              <h3
                id="group-spans"
                className="font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary"
              >
                {t.groupSpansTitle}
              </h3>
              <p className="mb-4 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{t.groupSpans}</p>
              <AreaCards areas={ungrouped} locale={locale} taughtLabel={t.taught} />
            </section>
          )}
        </div>
      </section>
    </Shell>
  );
}

/**
 * The area cards, written once and used by every branch on the page.
 *
 * Four call sites now — the three branches plus the areas that straddle a
 * line — which is the point at which the same markup copied four times starts
 * disagreeing with itself about what a taught area looks like.
 */
function AreaCards({
  areas,
  locale,
  taughtLabel,
}: {
  areas: readonly (typeof DISPLAY.areas)[number][];
  locale: Locale;
  taughtLabel: string;
}) {
  return (
    <ul className="grid grid-cols-safe gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {areas.map((area) => (
        <li key={area.id}>
          <Link
            href={`${href(locale, "dialect")}/${area.id}`}
            className={`flex h-full flex-col gap-1 rounded-control border p-4 transition-colors hover:border-accent ${
              // The one taught here is marked in the list exactly as it is on
              // the map, so the two say the same thing.
              area.taught ? "border-border-strong bg-surface-raised" : "border-border-subtle"
            }`}
          >
            <span
              lang={DISPLAY.tag}
              className="font-heading text-lg font-semibold leading-snug tracking-display text-dialect"
            >
              {area.endonym}
            </span>
            <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">
              {area.cantons.join(" · ")}
            </span>
            {area.taught && (
              <span className="mt-1 font-mono text-caption uppercase tracking-caps text-fg-muted">{taughtLabel}</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
