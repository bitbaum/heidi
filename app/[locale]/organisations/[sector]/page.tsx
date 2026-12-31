import type { Metadata } from "next";
import Link from "next/link";
import { fill } from "@/lib/i18n/fill";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, LOCALES, isLocale, type Locale } from "@/lib/i18n/locales";
import { orgWords } from "@/lib/i18n/dictionaries/org-course";
import { href } from "@/lib/i18n/routes";
import { DATA_BOUNDARY, FIGURE_LABEL, HOW_IT_STARTS, SECTORS, SECTOR_PAGE, orgLocale, type SectorId } from "@/lib/config/sectors";
import type { PhotoId } from "@/lib/config/photos";
import { CONTACT_EMAIL } from "@/lib/config/site";
import { pageMetadata } from "@/lib/config/seo";
import { sceneById } from "@/lib/situations/display";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";
import { RowLink, RowList } from "../../_components/shared/rows";
import { HeaderPhoto } from "../../_components/shared/scene";
import { PathSteps } from "../../_components/shared/path-steps";
import { DecisionFaq } from "../../_components/organisations/decision-faq";
import { PassOn } from "../../_components/organisations/pass-on";
import { PILOT_WORDS } from "@/lib/config/pilot-words";
import { runPath } from "@/lib/domain/progress/links";
import { PilotForm } from "../../_components/organisations/pilot-form";
import { CountView } from "../../_components/shared/count-view";
import { moduleOf, statusFigures } from "@/lib/domain/situations/module";
import { DISPLAY } from "@/lib/variety/display";
import { wordPath } from "@/lib/domain/practice/slug";
import { CTA } from "../../_components/shared/cta";
import { CourseRowLink } from "../../_components/course/course-row-link";
import { sceneIdsOf, sectorCourses, sectorSamples } from "@/lib/domain/orgs/sector-courses";
import { explainedIn } from "@/lib/course/explained";
import { courseName } from "@/lib/course/choice";
import { Meaning } from "../../_components/shared/meaning";
import { ACTIVE_COURSE, courseById } from "@/lib/course/registry";

/**
 * Where each sector's page opens: a place its people know, from the catalogue
 * (`lib/config/photos.ts`). A sector page was a title and a rule; the six
 * looked like one page with the words swapped.
 */
const SECTOR_PHOTO: Partial<Record<SectorId, { light: PhotoId; position?: string }>> = {
  care: { light: "lakeDay" },
  hospitals: { light: "courtyardDay", position: "40% 50%" },
  schools: { light: "badiDay", position: "50% 60%" },
  languageSchools: { light: "townHallDay" },
  relocation: { light: "stationDay", position: "70% 50%" },
  employers: { light: "guildHousesDay", position: "72% 50%" },
  finance: { light: "zurichDay" },
  tech: { light: "limmatNight" },
  pharma: { light: "luzernDay", position: "52% 50%" },
  retail: { light: "bakeryDay" },
  logistics: { light: "postDay" },
  public: { light: "bernDay" },
  hospitality: { light: "luganoLake" },
  construction: { light: "lausanneOldTown", position: "35% 50%" },
};

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => SECTORS.map((sector) => ({ locale, sector: sector.id })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; sector: string }> }): Promise<Metadata> {
  const { locale: raw, sector: id } = await params;
  const sector = SECTORS.find((s) => s.id === id);
  const lang = orgLocale(isLocale(raw) ? raw : DEFAULT_LOCALE);
  if (!sector) return pageMetadata(raw, null, { noindex: true });
  return pageMetadata(raw, `organisations/${sector.id}`, { title: sector.name[lang], description: sector.moment[lang] });
}

const LINK = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";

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
export default async function SectorPage({ params, searchParams }: { params: Promise<{ locale: string; sector: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { locale: raw, sector: id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const sector = SECTORS.find((s) => s.id === id);
  if (!sector) notFound();
  const dict = getDictionary(locale);
  const t = dict.organisations;
  const lang = orgLocale(locale);
  const p = SECTOR_PAGE;
  const pilot = PILOT_WORDS[lang];
  const base = href(locale, "organisations");
  // The way back keeps the mail's parameters, so a request still says which mail it came from; `tried` puts the pilot first.
  const query = await searchParams;
  const fromMail = query.utm_medium === "email" && query.tried !== "1";
  const back = `${base}/${sector.id}?${new URLSearchParams([...Object.entries(query).filter((e): e is [string, string] => e[0].startsWith("utm_") && typeof e[1] === "string"), ["tried", "1"]])}`;
  const scenes = sceneIdsOf(sector, ACTIVE_COURSE.id).map((sceneId) => sceneById(sceneId)).filter((scene) => scene !== undefined);
  const mod = moduleOf(sector.id, scenes, DISPLAY.vocabulary, {}, DISPLAY.senses);
  const samples = await sectorSamples(sector, lang);
  // Each number once (`statusFigures`); a zero is said in words below.
  const status = statusFigures(mod.status).map((figure) => ({ label: FIGURE_LABEL[figure.key][lang], value: figure.value }));

  return (
    <Shell>
      <CountView step={`org:${sector.id}`} />
      <div className="pt-6">
        <Link href={base} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
          ← {p.back[lang]}
        </Link>
      </div>
      <div lang={lang}>
        <PageHeader
          eyebrow={dict.nav.organisations}
          title={sector.name[lang]}
          lead={sector.moment[lang]}
          aside={SECTOR_PHOTO[sector.id] && <HeaderPhoto {...SECTOR_PHOTO[sector.id]!} photos={dict.photos} creditHref={`${href(locale, "impressum")}#photos`} />}
        >
          {/* The call to action sits INSIDE the header, so on a phone it comes
              before the photo: one screen, one door to the form, and a second,
              smaller one for whoever wants to see the product first. */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {/* From a mail that said «try one yourself», that is the one filled button. Closing it comes back here, where the pilot is then the button. */}
            {fromMail && scenes[0] ? (
              <>
                <Link href={runPath(locale, scenes[0].id, back)} prefetch={false} className={CTA} data-sector-try>
                  {pilot.tryNow}
                </Link>
                <a href="#pilot" className={LINK} data-sector-cta>
                  {p.formTitle[lang]} ↓
                </a>
              </>
            ) : (
              <>
                <a href="#pilot" className={CTA} data-sector-cta>
                  {p.formTitle[lang]} ↓
                </a>
                {scenes[0] && (
                  <Link href={`${href(locale, "situations")}/${scenes[0].id}`} className={LINK} data-sector-try>
                    {p.tryScene[lang]}
                  </Link>
                )}
              </>
            )}
            <Link href={`${base}/demo`} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent" data-org-demo>
              {orgWords(locale).demo.link}
            </Link>
          </div>
          <p className="mb-0 mt-3 text-sm text-fg-muted">{fromMail && scenes[0] ? pilot.tryTerms : p.terms[lang]}</p>
        </PageHeader>
      </div>
      <div className="pt-6">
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
          <h2 className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{p.coursesTitle[lang]}</h2>
          <p className="mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{p.coursesLead[lang]}</p>
          <RowList className="mt-6" data-sector-courses>
            {sectorCourses(sector).map((row) => (
              <CourseRowLink
                key={row.course}
                course={row.course}
                href={`${href(locale, "situations")}/${row.first}`}
                title={courseName(courseById(row.course)!, lang)}
                body={`${row.entry === "sibling" ? p.courseSibling[lang] : p.courseZero[lang]} ${fill(p.courseExplained[lang], { languages: explainedIn(row.course, lang) })}`}
                meta={[`${row.situations} ${p.statusSituations[lang]}`, `${row.lines} ${p.lines[lang]}`, ...(row.check ? [p.courseCheck[lang]] : [])].join(" · ")}
              />
            ))}
          </RowList>
        </Section>

        {sector.video && (
          <Section>
            <div className="grid grid-cols-safe items-center gap-8 lg:grid-cols-[minmax(0,20rem)_1fr]" data-sector-video>
              <video
                className="mx-auto w-full max-w-[20rem] rounded-control border border-border-subtle bg-surface-raised"
                src={sector.video.src}
                poster={sector.video.poster}
                controls
                muted
                playsInline
                preload="none"
                width={390}
                height={844}
              />
              <div className="min-w-0">
                <h2 className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{p.videoTitle[lang]}</h2>
                <p className="mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{sector.video.caption[lang]}</p>
              </div>
            </div>
          </Section>
        )}

        <Section>
          <h2 className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{p.moduleTitle[lang]}</h2>
          <p className="mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{p.moduleLead[lang]}</p>
          <dl className="m-0 mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5" data-module-status>
            {status.map((row) => (
              <div key={row.label} className="min-w-0">
                <dd className="m-0 font-heading text-3xl font-semibold leading-none text-fg-primary">{row.value}</dd>
                <dt className="mt-1 text-sm leading-snug text-fg-secondary">{row.label}</dt>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex max-w-measure flex-col gap-2 text-base leading-relaxed text-fg-secondary">
            {/* Counted, not claimed: the hospital module has four of its own and six from care and everyday, and said «we write them next». */}
            {mod.status.own < mod.status.situations && (
              <p className="m-0">
                {mod.status.own === 0 ? p.ownNone[lang] : fill(p.ownNext[lang], { own: String(mod.status.own), rest: String(mod.status.situations - mod.status.own) })}
              </p>
            )}
            {mod.status.reviewed === 0 ? (
              <p className="m-0" data-pilot-brings>{p.pilotBrings[lang]}</p>
            ) : (
              mod.status.recorded === 0 && <p className="m-0">{p.recordedNext[lang]}</p>
            )}
          </div>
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
          <h2 className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{p.sampleTitle[lang]}</h2>
          <ul className="m-0 mt-6 flex max-w-measure list-none flex-col gap-4 p-0" data-module-sample>
            {samples.map(({ course, line, meaning }) => (
              <li key={line} className="min-w-0 border-l-2 border-border-subtle pl-4">
                <p className="m-0 text-sm text-fg-muted">{courseName(course, lang)}</p>
                <p lang={course.pack} className="m-0 mt-1 font-heading text-lg font-semibold leading-snug text-fg-primary">«{line}»</p>
                {meaning && <p className="m-0 mt-1 text-base text-fg-secondary">{meaning}</p>}
              </li>
            ))}
          </ul>
          {mod.words.length > 0 && (
            <>
              <h3 className="kicker mt-10">{p.wordsTitle[lang]}</h3>
              <ul className="m-0 mt-3 grid grid-cols-safe list-none gap-x-6 gap-y-2 p-0 sm:grid-cols-2 lg:grid-cols-3" data-module-words>
                {mod.words.map((word) => (
                  <li key={word.target} className="min-w-0">
                    <Link href={`${href(locale, "vocabulary")}/${wordPath(word.target)}`} prefetch={false} className="inline-flex min-h-11 items-baseline gap-2 text-base">
                      <span lang={DISPLAY.tag} dir={DISPLAY.dir} className="font-semibold text-fg-primary underline underline-offset-4">{word.target}</span>
                      <span className="text-fg-secondary"><Meaning text={word.bridge} /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Section>

        {/* What it is, then how a pilot runs, then the questions, then the form: until
            2026-12-24 the form stood before anything a manager could look at. */}
        <Section>
          <h2 className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{p.pilotTitle[lang]}</h2>
          <p className="mt-3 max-w-measure text-lg leading-relaxed text-fg-primary">{sector.pilot[lang]}</p>
          <div className="mt-6">
            <PathSteps steps={HOW_IT_STARTS.map((entry) => ({ title: entry.step[lang], body: entry.detail[lang] }))} />
          </div>
          <div className="mt-8 max-w-measure border-l-2 border-border-strong pl-4">
            <h3 className="kicker">{t.unknownLabel}</h3>
            <p className="mt-1 text-base leading-relaxed text-fg-secondary">{sector.unknown[lang]}</p>
          </div>
        </Section>

        <Section>
          <PassOn sector={sector.id} locale={locale} lang={lang} dict={dict} />
        </Section>

        <Section>
          <DecisionFaq locale={locale} lang={lang} impressum={dict.impressum.title} />
        </Section>

        <Section>
          <h2 id="pilot" className="scroll-mt-anchor font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{p.formTitle[lang]}</h2>
          <p className="mb-6 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{pilot.formLead}</p>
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
