import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { BRIEF, BRIEF_ANSWERS } from "@/lib/config/brief";
import { DATA_BOUNDARY, SECTOR_PAGE, sectorLocale, type Copy } from "@/lib/config/sectors";
import { CONTACT_EMAIL } from "@/lib/config/site";
import { pageMetadata, pageUrl } from "@/lib/config/seo";
import { moduleOf, statusFigures, type StatusFigure } from "@/lib/domain/situations/module";
import { sceneById } from "@/lib/situations/display";
import { OtherLanguage } from "../../_components/shared/other-language";
import { PrintButton } from "../../_components/groups/print-button";
import { CountView } from "../../_components/shared/count-view";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const lang = sectorLocale(raw);
  return pageMetadata(raw, "organisations/brief", { title: BRIEF.title[lang], description: BRIEF.lead[lang] });
}

/** The module's size in one line, each number once (`statusFigures`), in the sector page's words. */
const FIGURE_LABEL = {
  situations: SECTOR_PAGE.statusSituations,
  allOwn: SECTOR_PAGE.statusAllOwn,
  own: SECTOR_PAGE.statusOwn,
  lines: SECTOR_PAGE.statusLines,
  reviewed: SECTOR_PAGE.statusReviewed,
  recorded: SECTOR_PAGE.statusRecorded,
} satisfies Record<StatusFigure["key"], Copy>;

/**
 * «For your management»: one A4 sheet a training lead prints or saves as a
 * PDF for whoever signs (`lib/config/brief.ts` says why, and where every
 * line comes from).
 *
 * ON PAPER, ONLY THE SHEET. `[data-brief]` in globals.css hides the site's
 * header, footer and bars when printing, names an A4 page for it and sets
 * its print type (`data-print` marks the three smaller kinds); the buttons
 * and the language note are for the screen. A source prints as its
 * full address, since a hostname cannot be followed on paper.
 */
export default async function BriefPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const lang = sectorLocale(locale);
  const b = BRIEF;
  const care = b.sector;
  const scenes = care.scenes.map((id) => sceneById(id)).filter((scene) => scene !== undefined);
  const figures = statusFigures(moduleOf(care.id, scenes, []).status)
    .map((figure) => `${figure.value} ${FIGURE_LABEL[figure.key][lang]}`)
    .join(" · ");
  const carePage = pageUrl(locale, `organisations/${care.id}`);
  const heading = "m-0 font-heading text-lg font-semibold leading-snug text-fg-primary";
  const body = "m-0 mt-1 text-base leading-relaxed text-fg-secondary";

  return (
    <div className="mx-auto w-full max-w-[46rem] px-5 py-10 sm:px-8 print:max-w-none print:p-0">
      <CountView step="org:brief" />
      <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3 print:hidden">
        <PrintButton label={b.print[lang]} />
        <Link href={href(locale, "organisations")} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
          ← {b.back[lang]}
        </Link>
      </div>
      <div className="mb-8 print:hidden">
        <OtherLanguage asked={locale} got={lang} reason="byDesign" t={dict.language} />
      </div>

      <article lang={lang} data-brief className="flex flex-col gap-6 print:gap-[2.5mm]">
        <header className="border-b border-border-strong pb-5 print:pb-[3mm]">
          <p className="kicker m-0">{b.kicker[lang]} · Heidi</p>
          <h1 className="m-0 mt-2 font-heading text-3xl font-semibold leading-tight tracking-display text-fg-primary">{b.title[lang]}</h1>
          <p className="m-0 mt-2 text-lead leading-relaxed text-fg-secondary" data-print="lead">{b.lead[lang]}</p>
        </header>

        <section>
          <h2 className={heading}>{b.whatTitle[lang]}</h2>
          <p className={body}>{b.what[lang]}</p>
          <p className="m-0 mt-1 text-sm text-fg-muted" data-brief-figures>{figures}</p>
        </section>

        <section>
          <h2 className={heading}>{b.problemTitle[lang]}</h2>
          <p className={`${body} font-medium text-fg-primary`}>{b.problemLead[lang]}</p>
          <ol className="m-0 mt-2 flex list-decimal flex-col gap-2 pl-5 print:gap-[1.2mm]" data-brief-facts>
            {b.facts.map((fact) => (
              <li key={fact.sources[0]} className="text-base leading-relaxed text-fg-secondary marker:text-fg-muted">
                {fact.text[lang]}{" "}
                {fact.sources.map((source) => (
                  <a key={source} href={source} target="_blank" rel="noopener noreferrer" className="mr-2 text-sm text-fg-muted underline underline-offset-4 hover:text-fg-primary print:block print:leading-[1.2] print:no-underline">
                    <span className="print:hidden">{new URL(source).hostname}</span>
                    <span className="hidden break-all print:inline" data-print="source">{source}</span>
                  </a>
                ))}
              </li>
            ))}
          </ol>
        </section>

        <div className="grid grid-cols-safe gap-6 sm:grid-cols-2 print:grid-cols-2 print:gap-x-[6mm] print:gap-y-[3mm]">
          <section className="min-w-0">
            <h2 className={heading}>{b.pilotTitle[lang]}</h2>
            <p className={body}>{care.pilot[lang]}</p>
          </section>
          <section className="min-w-0">
            <h2 className={heading}>{b.seeTitle[lang]}</h2>
            <p className={body}>{BRIEF_ANSWERS.see[lang]}</p>
          </section>
          <section className="min-w-0">
            <h2 className={heading}>{b.costTitle[lang]}</h2>
            <p className={body}>{BRIEF_ANSWERS.cost[lang]}</p>
          </section>
          <section className="min-w-0">
            <h2 className={heading}>{DATA_BOUNDARY.title[lang]}</h2>
            <p className={body}>{DATA_BOUNDARY.body[lang]}</p>
          </section>
        </div>

        {/* A div, not a <footer>: on paper the site's footers are hidden. */}
        <div className="grid grid-cols-safe gap-6 border-t border-border-strong pt-4 sm:grid-cols-2 print:grid-cols-2 print:gap-x-[6mm] print:pt-[3mm]">
          <section className="min-w-0">
            <h2 className={heading}>{b.whoTitle[lang]}</h2>
            <p className={body}>{BRIEF_ANSWERS.who[lang]}</p>
          </section>
          <section className="min-w-0">
            <h2 className={heading}>{b.next[lang]}</h2>
            <p className={`${body} flex flex-col`}>
              <a href={carePage} className="break-all text-link underline underline-offset-4">{carePage.replace(/^https?:\/\//, "")}</a>
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-link underline underline-offset-4">{CONTACT_EMAIL}</a>
            </p>
            <p className="m-0 mt-2 text-sm text-fg-muted" data-print="small">{b.sourcesNote[lang]}</p>
          </section>
        </div>
      </article>
    </div>
  );
}
