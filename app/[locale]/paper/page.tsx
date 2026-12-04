import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { PAPER } from "@/lib/config/paper";
import { sectorLocale } from "@/lib/config/sectors";
import { SOURCES } from "@/lib/research/sources";
import { SourceList } from "../_components/shared/source-list";
import { PageHeader, Shell } from "../_components/shell/page-shell";
import { HeaderPhoto } from "../_components/shared/scene";
import { OtherLanguage } from "../_components/shared/other-language";
import { SectionNav, SectionNavLayout } from "../_components/shared/section-nav";
import { pageMetadata } from "@/lib/config/seo";
import { PAPER_FIGURES } from "@/lib/config/paper-figures";
import { INVENTORY } from "@/lib/domain/inventory/current";
import { DISPLAY } from "@/lib/variety/display";
import { CheckFigure, DataFigure, FileFigure, GateFigure, RefuseFigure, SentenceFigure, StatStrip } from "../_components/paper/figures";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const lang = sectorLocale(locale);
  const paper = PAPER[lang];
  return pageMetadata(raw, "paper", { title: paper.title, description: paper.lead });
}

/**
 * The white paper — the argument for why the software is shaped like this.
 *
 * WHAT IT IS NOT. It is not a summary of the site. `/method` already answers
 * "why these teaching choices" with the research; `/technology` answers "what
 * can a machine do with this language" with the numbers; `/about` says who
 * made it. The question none of them answers is "why is the SOFTWARE built
 * like this", and that is where the actual argument lives — the gate, the
 * variety as data, the four guards, the overclaim register.
 *
 * THE CONTENTS RAIL STAYS ON SCREEN. It was a flat list at the top, which is
 * a list you scroll past once and then cannot reach again from four screens
 * down — reported as exactly that, about this page and two others. `PageToc`
 * is sticky on a wide screen, marks the section being read, and folds into a
 * `<details>` on a phone, where a sticky column two words wide would be worse
 * than nothing.
 *
 * EVERY SECTION ENDS IN A DOOR. That is the one structural rule here, enforced
 * by the shape of `PaperSection` rather than by memory: `check` is where a
 * reader goes to verify the section instead of believing it. A section with no
 * door is an assertion, and this document is specifically about not making
 * those.
 */
export default async function PaperPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const lang = sectorLocale(locale);
  const paper = PAPER[lang];

  /**
   * ONE FIGURE PER SECTION THAT HAS AN ARGUMENT TO DRAW, after its first
   * paragraph: the claim is read, then seen, then argued. Numbered in page
   * order, so a figure can be cited like a section.
   */
  const fig = PAPER_FIGURES[lang];
  const drawn: Record<string, (number: number) => React.ReactNode> = {
    ...(DISPLAY.showcase
      ? {
          hard: (number: number) => (
            <SentenceFigure
              number={number}
              label={fig.figure}
              t={fig.sentence}
              // The showcase line and its Standard German reading, as the home page shows them.
              standard={getDictionary("de").home.demo.meaning}
              dialect={DISPLAY.showcase!.line}
              dialectTag={DISPLAY.tag}
            />
          ),
        }
      : {}),
    variety: (number) => <FileFigure number={number} label={fig.figure} t={fig.file} />,
    gate: (number) => <GateFigure number={number} label={fig.figure} t={fig.gate} caught={DISPLAY.caught} dialectTag={DISPLAY.tag} />,
    refuse: (number) => <RefuseFigure number={number} label={fig.figure} t={fig.refuse} />,
    privacy: (number) => <DataFigure number={number} label={fig.figure} t={fig.data} />,
    check: (number) => <CheckFigure number={number} label={fig.figure} t={fig.check} />,
  };
  const figureNumber = new Map(paper.sections.filter((section) => drawn[section.id]).map((section, index) => [section.id, index + 1]));

  /** Cited once at the foot, in the order the sections use them. */
  const cited = [...new Set(paper.sections.flatMap((section) => section.sources ?? []))];

  return (
    <Shell>
      {/* `note` is the standfirst: what this document is and is not, before
          the argument rather than after it. A reader who finds out on page
          four that this is a working note has been managed. */}
      <PageHeader
        aside={<HeaderPhoto light="townHallDay" photos={dict.photos} creditHref={`${href(locale, "impressum")}#photos`} />}
        eyebrow={dict.nav.paper}
        title={paper.title}
        lead={paper.lead}
        note={paper.standfirst}
        lang={lang}
        measure="24ch"
      >
        {/* Romansh chrome around an English argument, with nothing saying
            why, was the reported defect. One component says it on every
            surface with this shape. */}
        <OtherLanguage asked={locale} got={lang} reason="byDesign" t={dict.language} />
      </PageHeader>

      {/* The course in four counted numbers, before the argument: what exists today. */}
      <div lang={lang}>
        <StatStrip
          locale={locale}
          t={fig.stats}
          counts={{
            topics: INVENTORY.grammar.topics,
            words: INVENTORY.vocabulary.words,
            scenes: INVENTORY.situations.scenes,
            questions: INVENTORY.questions,
          }}
        />
      </div>

      <SectionNavLayout
        nav={
          <SectionNav
            label={dict.nav.contents}
            sections={paper.sections.map((section) => ({ id: section.id, label: section.short }))}
          />
        }
      >
      {paper.sections.map((section, index) => (
        <section
          key={section.id}
          id={section.id}
          lang={lang}
          className="border-b border-border-subtle py-10 sm:py-12"
        >
          <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">
            {String(index + 1).padStart(2, "0")}
          </p>
          <h2 className="mt-2 max-w-[26ch] font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">
            {section.title}
          </h2>

          <div className="mt-5 flex flex-col gap-4">
            {section.body.map((paragraph, at) => (
              <div key={paragraph.slice(0, 40)} className="contents">
                <p className="max-w-measure text-base leading-relaxed text-fg-secondary">{paragraph}</p>
                {at === 0 && drawn[section.id]?.(figureNumber.get(section.id) ?? 0)}
              </div>
            ))}
          </div>

          {/* The door out of the section: where to go and check it. Set apart
              and in the accent, because it is the only part of a paragraph of
              prose that the reader is being asked to ACT on. */}
          {section.check && section.check.length > 0 && (
            <div className="mt-6 border-l-2 border-accent pl-4">
              <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">{dict.paper.checkLabel}</p>
              <ul className="mt-2 flex flex-col gap-1">
                {section.check.map((door) => (
                  <li key={door.segment + door.label}>
                    <Link
                      href={href(locale, door.segment)}
                      className="inline-flex min-h-11 items-center wrap-anywhere text-sm text-link underline underline-offset-4 hover:text-accent"
                    >
                      {door.label} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {section.sources && section.sources.length > 0 && (
            <p className="mt-5 flex flex-wrap gap-x-4 gap-y-1">
              {section.sources.map((id) => (
                <a
                  key={id}
                  href={SOURCES[id].url}
                  rel="noreferrer"
                  className="font-mono text-caption text-link underline underline-offset-4 hover:text-accent"
                >
                  {SOURCES[id].authors} {SOURCES[id].year}
                </a>
              ))}
            </p>
          )}
        </section>
      ))}

      {/* The references. `SourceList` renders these on all six pages that
          carry them — this page's copy had already lost `text-link`. */}
      <SourceList locale={locale} title={dict.paper.sourcesTitle} ids={cited} className="py-10" />

      </SectionNavLayout>

      {/* Where the argument continues, for a reader who got to the end. The
          three pages this one deliberately does not repeat. */}
      <nav aria-label={dict.nav.groupAbout} className="flex flex-wrap gap-x-6 gap-y-2 border-t border-border-subtle pt-6">
        {(["method", "technology", "roadmap", "changelog"] as const).map((key) => (
          <Link
            key={key}
            href={href(locale, key)}
            className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent"
          >
            {dict.nav[key]}
          </Link>
        ))}
      </nav>
    </Shell>
  );
}
