import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, LOCALES, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { DATA_BOUNDARY, HOW_IT_STARTS, SECTORS, SECTOR_PAGE, sectorLocale } from "@/lib/config/sectors";
import { CONTACT_EMAIL } from "@/lib/config/site";
import { pageMetadata } from "@/lib/config/seo";
import { sceneById } from "@/lib/situations/display";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";
import { OtherLanguage } from "../../_components/shared/other-language";
import { RowLink, RowList } from "../../_components/shared/rows";
import { PilotForm } from "../../_components/organisations/pilot-form";
import { CountView } from "../../_components/shared/count-view";

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => SECTORS.map((sector) => ({ locale, sector: sector.id })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; sector: string }> }): Promise<Metadata> {
  const { locale: raw, sector: id } = await params;
  const sector = SECTORS.find((s) => s.id === id);
  const lang = sectorLocale(raw);
  if (!sector) return pageMetadata(raw, null, { noindex: true });
  return pageMetadata(raw, `organisations/${sector.id}`, { title: sector.name[lang], description: sector.moment[lang] });
}

/**
 * One sector, as a page somebody can be sent to: "this is your room, this is
 * what exists for it today, this is what trying it looks like, ask here".
 *
 * ONE TEMPLATE FOR ALL SIX, decided on 2026-11-28: every business type gets a
 * real page that looks and works the same, and care homes, where selling
 * starts, simply have the most behind theirs (14 situations). A page per
 * sector rather than a section of `/organisations`, so a link can be sent to
 * a Heimleitung or an HR lead and open on their room and nothing else.
 *
 * Nothing here is new prose about a sector: the moment, the stake, the offer
 * and the question are the rows of `sectors.ts`, checked there; the
 * situations are read from the pack.
 */
export default async function SectorPage({ params }: { params: Promise<{ locale: string; sector: string }> }) {
  const { locale: raw, sector: id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const sector = SECTORS.find((s) => s.id === id);
  if (!sector) notFound();
  const dict = getDictionary(locale);
  const t = dict.organisations;
  const lang = sectorLocale(locale);
  const p = SECTOR_PAGE;
  const base = href(locale, "organisations");
  const scenes = sector.scenes.map((sceneId) => sceneById(sceneId)).filter((scene) => scene !== undefined);

  return (
    <Shell>
      <CountView step={`org:${sector.id}`} />
      <div className="pt-6">
        <Link href={base} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
          ← {p.back[lang]}
        </Link>
      </div>
      <div lang={lang}>
        <PageHeader eyebrow={dict.nav.organisations} title={sector.name[lang]} lead={sector.moment[lang]} />
      </div>
      <div lang={lang} className="pt-6">
        <a href="#pilot" className="inline-flex min-h-12 items-center rounded-control bg-action px-6 font-semibold text-on-action hover:opacity-90" data-sector-cta>
          {p.formTitle[lang]} ↓
        </a>
      </div>
      <div className="pt-6">
        <OtherLanguage asked={locale} got={lang} reason="byDesign" t={dict.language} />
      </div>

      <div lang={lang}>
        <Section>
          <div className="grid grid-cols-safe gap-8 lg:grid-cols-2">
            <div className="min-w-0">
              <h2 className="kicker">{t.stakeLabel}</h2>
              <p className="mt-2 text-lg leading-relaxed text-fg-primary">{sector.stake[lang]}</p>
            </div>
            <div className="min-w-0">
              <h2 className="kicker">{t.offerLabel}</h2>
              <p className="mt-2 text-lg leading-relaxed text-fg-primary">{sector.offer[lang]}</p>
            </div>
          </div>
          {sector.fact && (
            <p className="mt-6 max-w-measure text-sm leading-relaxed text-fg-muted">
              {sector.fact.text[lang]}{" "}
              <a href={sector.fact.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-fg-primary">
                {new URL(sector.fact.source).hostname}
              </a>
            </p>
          )}
        </Section>

        <Section>
          <h2 className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{p.situationsTitle[lang]}</h2>
          <p className="mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{p.situationsLead[lang]}</p>
          <RowList className="mt-6" data-sector-scenes>
            {scenes.map((scene) => {
              const words = dict.situations.scenes[scene.id as keyof typeof dict.situations.scenes];
              return (
                <RowLink
                  key={scene.id}
                  href={`${href(locale, "situations")}/${scene.id}`}
                  title={words?.title ?? scene.id}
                  meta={`${scene.phrases.length} ${p.lines[lang]}`}
                />
              );
            })}
          </RowList>
          <Link href={href(locale, "chat")} className="mt-5 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {p.tryChat[lang]} →
          </Link>
        </Section>

        <Section>
          <h2 className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{p.pilotTitle[lang]}</h2>
          <p className="mt-3 max-w-measure text-lg leading-relaxed text-fg-primary">{sector.pilot[lang]}</p>
          <ol className="mt-6 flex flex-col gap-5 p-0">
            {HOW_IT_STARTS.map((entry, index) => (
              <li key={entry.step[lang]} className="flex list-none gap-4">
                <span aria-hidden="true" className="mt-0.5 shrink-0 font-mono text-caption text-fg-muted">{index + 1}</span>
                <div className="min-w-0">
                  <h3 className="font-heading text-lg font-semibold leading-snug text-fg-primary">{entry.step[lang]}</h3>
                  <p className="mt-1 max-w-measure text-base leading-relaxed text-fg-secondary">{entry.detail[lang]}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8 max-w-measure border-l-2 border-border-strong pl-4">
            <h3 className="kicker">{t.unknownLabel}</h3>
            <p className="mt-1 text-base leading-relaxed text-fg-secondary">{sector.unknown[lang]}</p>
          </div>
        </Section>

        <Section>
          <h2 id="pilot" className="scroll-mt-anchor font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{p.formTitle[lang]}</h2>
          <p className="mb-6 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{p.formLead[lang]}</p>
          <PilotForm sector={sector.id} lang={lang} locale={locale} micT={dict.chat} contact={CONTACT_EMAIL} />
          <div className="mt-10 max-w-measure border-l-2 border-border-strong pl-4">
            <h3 className="font-heading text-lg font-semibold text-fg-primary">{DATA_BOUNDARY.title[lang]}</h3>
            <p className="mt-1 text-base leading-relaxed text-fg-secondary">{DATA_BOUNDARY.body[lang]}</p>
            <Link href={href(locale, "privacy")} className="mt-2 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
              {DATA_BOUNDARY.link[lang]}
            </Link>
          </div>
        </Section>

        <Section>
          <h2 className="kicker">{p.others[lang]}</h2>
          <ul className="mt-3 flex flex-wrap gap-2 p-0">
            {SECTORS.filter((s) => s.id !== sector.id).map((other) => (
              <li key={other.id} className="list-none">
                <Link href={`${base}/${other.id}`} className="inline-flex min-h-11 items-center rounded-control border border-border-subtle px-4 text-sm text-fg-secondary hover:border-border-strong hover:text-fg-primary">
                  {other.name[lang]}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </Shell>
  );
}
