import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { orgWords } from "@/lib/i18n/dictionaries/org-course";
import { fill } from "@/lib/i18n/fill";
import { href } from "@/lib/i18n/routes";
import { DecisionFaq } from "../_components/organisations/decision-faq";
import { PilotForm } from "../_components/organisations/pilot-form";
import { PILOT_WORDS } from "@/lib/config/pilot-words";
import { PathSteps } from "../_components/shared/path-steps";
import { DATA_BOUNDARY, HOW_IT_STARTS, SECTOR_PAGE, SECTORS, orgLocale } from "@/lib/config/sectors";
import { moduleOf } from "@/lib/domain/situations/module";
import { sceneById } from "@/lib/situations/display";
import { CONTACT_EMAIL } from "@/lib/config/site";
import { PageHeader, Section, Shell } from "../_components/shell/page-shell";
import { ProblemsSection } from "../_components/home/problems-section";
import { pageMetadata } from "@/lib/config/seo";
import { auth, authEnabled } from "@/lib/auth";
import { CountView } from "../_components/shared/count-view";
import { CTA } from "../_components/shared/cta";
import { organisationCourses, sceneIdsOf, sectorCourses } from "@/lib/domain/orgs/sector-courses";
import { ACTIVE_COURSE } from "@/lib/course/registry";
import { SELF_SEATS } from "@/lib/domain/orgs/self-start";
import { courseName } from "@/lib/course/choice";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "organisations", { title: dict.organisations.title, description: dict.organisations.lead });
}

/**
 * The places where this is somebody else's problem to solve.
 *
 * Every learner Heidi has is one person solving their own. These are the
 * settings where the SAME problem is an operating risk, a training budget or a
 * legal duty — and where the person who suffers it is not the person who can
 * buy the fix. A care assistant does not procure software; a Heimleitung does.
 *
 * WHAT THIS PAGE REFUSES TO DO, and it is the whole design.
 *
 * There are no customers, no pilots, no case studies and no logos, because
 * there are none of those things. So the page does the one honest thing
 * available to a product in that position — which is also, as it happens, the
 * thing that actually opens a conversation with an institution: describe the
 * MOMENT their problem happens in enough detail that a reader who lives it
 * recognises the room, then ask whether we have it right.
 *
 * `unknown` on every row is not modesty. It is the question that turns a page
 * into a meeting, and a test asserts each one is a real question rather than a
 * hedge. A second test forbids the words this kind of page writes by itself —
 * customers, case study, trusted by, proven — in either language.
 *
 * WHAT WAS WRONG WITH IT, AND WHAT CHANGED. The argument was right and the
 * page was unusable: six long cards in one column, no way to reach yours, and
 * a single mail link at the bottom of all six. Reported as "not helpful or
 * actionable — hard to navigate long pages like this", and both halves were
 * fair.
 *
 *   — A reader now PICKS their sector first, from six names. That is the whole
 *     navigation, it is one URL parameter, and `?sector=care` is a link
 *     somebody can send to a colleague who runs a care home.
 *   — Unpicked, the six are an INDEX — name and the one line that makes
 *     somebody recognise their own room — rather than six full cards. Picked,
 *     the one they chose is complete and the others stay one tap away.
 *   — The way to answer is ON EVERY SECTOR, with that sector in the subject
 *     line, instead of once at the end.
 *   — And "what happens if I write" is answered before it is asked, because a
 *     mail link to a product with no customers is otherwise a leap.
 *
 * NO LIBRARY FOR THE FILTER, DELIBERATELY. The fleet has `listkit` and it was
 * the first thing checked, which is the rule. But the register describes 0.1.0
 * — a headless URL codec — and npm now serves 5.0.1, a React list view with
 * data adapters, pagination and an export dialog. That is the right tool for a
 * thousand rows behind a filter sidebar and the wrong one for six cards and
 * one parameter. Written down here so the next person does not re-run the
 * check.
 *
 * The organisation content uses the page locale. The Zurich dialect
 * interface uses Swiss Standard German for these documents.
 */
export default async function OrganisationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.organisations;
  const lang = orgLocale(locale);

  /**
   * Which sector, from the URL.
   *
   * An id nothing recognises is no selection rather than an error — a
   * hand-edited or truncated link should show the index, which is a page, not
   * a 404 about a query parameter.
   */
  const query = await searchParams;
  const asked = (Array.isArray(query.sector) ? query.sector[0] : query.sector)?.trim();
  const chosen = SECTORS.find((sector) => sector.id === asked);
  // Each sector has its own page now (`[sector]/page.tsx`); a link shared with
  // `?sector=care` before that still opens the right room.
  if (chosen) redirect(`${href(locale, "organisations")}/${chosen.id}`);

  const base = href(locale, "organisations");
  const groups = `${href(locale, "together")}#groups`;
  const session = authEnabled ? await auth() : null;
  const teamsHref = session?.actorId ? groups : `${href(locale, "sign-up")}?next=${encodeURIComponent(groups)}`;

  return (
    <Shell>
      <CountView step="org:hub" />
      {/*
        THE FIRST SCREEN SAYS THE OFFER (walk as a training lead, 2026-12-17).
        It said «Heidi for organisations» and a general lead; what a pilot is
        sat 7,800px down a phone, and the two buttons on the way were a
        self-service team and a mail link. Now the first screen holds what
        Heidi does for a team, the pilot in one line, and one door to the
        form; the card beside it (under it on a phone) spells the pilot out.
        Every clause is a fact the care page already states (`sectors.ts`
        `pilot`, `HOW_IT_STARTS`, `DECISION_FAQ`), in the reader's language.
      */}
      <PageHeader
        eyebrow={t.title}
        title={t.heroTitle}
        lead={t.heroLead}
        measure="24ch"
        aside={<PilotFacts t={t} />}
      >
        {/* The open courses, from the registry: a course that opens is named here by itself. */}
        <p className="mb-5 mt-0 text-base font-medium text-fg-primary" data-org-courses>
          {organisationCourses().map((course) => courseName(course, locale)).join(" · ")}
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <a href="#pilot" className={CTA} data-org-cta>
            {t.pilotCta} ↓
          </a>
          <Link href={`${base}/brief`} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent" data-org-brief>
            {t.briefLink}
          </Link>
          <Link href={`${base}/demo`} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent" data-org-demo>
            {orgWords(locale).demo.link}
          </Link>
        </div>
        {/* The pilot in one line for a phone, where the card comes after the
            fold; on a laptop the card stands beside it and says it in full. */}
        <p className="mb-0 mt-3 text-sm text-fg-muted lg:hidden">{t.pilotTerms}</p>
      </PageHeader>

      <Section>
        {/*
          THE INDEX. An organisation arrives with one question, «is this for
          us?», and the answer is its own sector: name, the moment that makes
          somebody recognise their own room (`moment`), and where its module
          stands.
        */}
        <h2 className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{SECTOR_PAGE.chooseTitle[lang]}</h2>
        <p lang={lang} className="mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{SECTOR_PAGE.chooseLead[lang]}</p>
        <ul
          lang={lang}
          className="grid-cols-safe mt-8 grid gap-px overflow-hidden rounded-control border border-border-subtle bg-border-subtle sm:grid-cols-2"
          data-org-sectors
        >
          {SECTORS.map((sector) => {
            // The module at a glance (`domain/situations/module.ts`): what exists, never what is planned.
            const scenes = sceneIdsOf(sector, ACTIVE_COURSE.id).map((id) => sceneById(id)).filter((scene) => scene !== undefined);
            const m = moduleOf(sector.id, scenes, []).status;
            // The richest language's count: a bank whose dialect module is small has the whole one in English.
            const courses = sectorCourses(sector);
            const situations = Math.max(...courses.map((c) => c.situations));
            return (
              <li key={sector.id} className="relative flex min-w-0 flex-col bg-surface-page p-4 sm:p-6">
                <h3 className="m-0 font-heading text-lg font-semibold leading-tight tracking-display text-fg-primary sm:text-section sm:font-normal">
                  {/* On a phone the whole row is the link; the moment is on the sector's own page. */}
                  <Link href={`${base}/${sector.id}`} className="hover:underline hover:underline-offset-4 max-sm:after:absolute max-sm:after:inset-0">
                    {sector.name[lang]}
                  </Link>
                </h3>
                <p className="mt-3 max-w-measure text-base leading-relaxed text-fg-secondary max-sm:hidden">{sector.moment[lang]}</p>
                {/* A real space between the badge and the count: a margin
                    alone read «Own module14 Situations» to a screen reader
                    and to a copy-paste (walk, 2026-12-17). */}
                <p className="mb-0 mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-fg-primary sm:mb-4 sm:mt-4" data-module-glance>
                  <span className={`inline-block rounded-control border px-2 py-0.5 text-caption font-medium ${m.own > 0 || sector.industries ? "border-border-strong" : "border-border-subtle text-fg-secondary"}`}>
                    {m.own > 0 || sector.industries ? SECTOR_PAGE.glanceOwn[lang] : SECTOR_PAGE.glanceShared[lang]}
                  </span>{" "}
                  <span className="text-fg-secondary">
                    {fill(SECTOR_PAGE.glanceSituations[lang], { n: String(situations) })}{courses.length > 1 && ` · ${fill(SECTOR_PAGE.glanceLanguages[lang], { n: String(courses.length) })}`}
                  </span>
                </p>
                <Link
                  href={`${base}/${sector.id}`}
                  className="mt-auto inline-flex min-h-11 items-center pt-3 text-sm text-link underline underline-offset-4 hover:text-accent max-sm:hidden"
                >
                  {t.readMore} →
                </Link>
              </li>
            );
          })}
        </ul>
        {/* No list holds every job: theirs, tried at once with its own description (`lib/domain/made/`). */}
        <div lang={lang} className="mt-8 max-w-measure" data-org-own-job>
          <h3 className="m-0 font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">{SECTOR_PAGE.missingTitle[lang]}</h3>
          <p className="mb-0 mt-2 text-base leading-relaxed text-fg-secondary">{SECTOR_PAGE.missingBody[lang]}</p>
          <Link href={`${href(locale, "practice/path")}#choose`} className="mt-2 inline-flex min-h-11 items-center text-base font-medium text-link underline underline-offset-4 hover:text-accent">
            {SECTOR_PAGE.missingLink[lang]} →
          </Link>
        </div>
      </Section>

      {/*
        THE FORM, second, where the first screen's button lands, and beside
        it what happens next. «What happens if you write» used to come after
        everything else; a reader deciding whether to write needs it now.
        The sector is the form's first field here, since no page chose it.
      */}
      <div lang={lang}>
        <Section>
          <div className="grid grid-cols-safe gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
            <div className="min-w-0">
              <h2 id="pilot" className="scroll-mt-anchor font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{SECTOR_PAGE.formTitle[lang]}</h2>
              <p className="mb-6 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{PILOT_WORDS[lang].formLead}</p>
              <PilotForm
                sector={SECTORS[0]!.id}
                choices={SECTORS.map((sector) => ({ id: sector.id, name: sector.name[lang] }))}
                lang={lang}
                locale={locale}
                micT={dict.chat}
                contact={CONTACT_EMAIL}
              />
            </div>
            <div className="min-w-0">
              <h2 id="start" className="scroll-mt-anchor font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
                {t.startTitle}
              </h2>
              <div className="mt-6">
                <PathSteps steps={HOW_IT_STARTS.map((entry) => ({ title: entry.step[lang], body: entry.detail[lang] }))} />
              </div>
              {/* The limit, beside the offer: see `DATA_BOUNDARY`. */}
              <div className="mt-10 max-w-measure border-l-2 border-border-strong pl-4">
                <h3 className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
                  {DATA_BOUNDARY.title[lang]}
                </h3>
                <p className="mt-1 text-base leading-relaxed text-fg-secondary">{DATA_BOUNDARY.body[lang]}</p>
                <Link
                  href={href(locale, "privacy")}
                  className="mt-2 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent"
                >
                  {DATA_BOUNDARY.link[lang]}
                </Link>
              </div>
            </div>
          </div>
        </Section>
      </div>

      <Section>
        {/* How an organisation works with Heidi besides a pilot: three things that exist, side by side. */}
        <h2 className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{SECTOR_PAGE.howTitle[lang]}</h2>
        <div className="grid-cols-safe mt-6 grid gap-4 lg:grid-cols-3" data-org-ways>
        {/* What an organisation can do today, first: a team with a focus,
            members who choose what they show, certificates anyone can check.
            Every clause is a feature that exists — see `lib/domain/teams`. */}
        <div className="flex min-w-0 flex-col rounded-control border border-border-subtle bg-surface-raised p-5">
          <h3 className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
            {t.teamsTitle}
          </h3>
          <p className="mb-4 mt-2 text-base leading-relaxed text-fg-secondary">{t.teamsBody}</p>
          {/* To where a team is made: the «Lerngruppen» section of one's own
              page — through sign-up first for somebody without an account.
              It used to open the home page and say nothing (2026-11-28).
              Outlined, not filled: the pilot is the page's one main action. */}
          <Link
            href={teamsHref}
            prefetch={false}
            data-org="teams"
            className="mt-auto inline-flex min-h-11 items-center self-start border border-border-strong px-5 text-sm font-medium text-fg-primary transition-colors hover:bg-fg-primary hover:text-surface-page"
          >
            {t.teamsCta} →
          </Link>
        </div>

        {/* The second thing an organisation can do today, in the same frame:
            passes for its people, issued as codes (`lib/pay/codes.ts`). No
            price is printed, because none is decided for organisations; the
            sentence says how one is reached, and the button asks. */}
        <div className="flex min-w-0 flex-col rounded-control border border-border-subtle bg-surface-raised p-5">
          <h3 className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
            {t.passesTitle}
          </h3>
          <p className="mb-4 mt-2 text-base leading-relaxed text-fg-secondary">{t.passesBody}</p>
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Heidi — ${t.passesTitle}`)}`}
            data-org="passes"
            className="mt-auto inline-flex min-h-11 items-center self-start border border-border-strong px-5 text-sm font-medium text-fg-primary transition-colors hover:bg-fg-primary hover:text-surface-page"
          >
            {t.passesCta} →
          </a>
        </div>

        {/* The third, and the one no course can offer: the organisation's own
            Zurich German speakers read the lines their colleagues will learn
            (`line_reviews`). It also answers the first objection out loud:
            the scenes say that no native speaker has read them yet. */}
        <div className="flex min-w-0 flex-col rounded-control border border-border-subtle bg-surface-raised p-5">
          <h3 className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
            {dict.nativeReview.orgTitle}
          </h3>
          {/* No link: the owner sends the organisation its own invitation from /manage. */}
          <p className="mb-0 mt-2 text-base leading-relaxed text-fg-secondary">{dict.nativeReview.orgBody}</p>
        </div>

        </div>

        {/* What it costs a society when people cannot follow — moved here
            from the home page, where it came between a learner and the
            exercises. This is the page that argues it. */}
        <ProblemsSection locale={locale} dict={dict} scales={["society"]} compact closing={false} />

        <section className="mt-14 border-t border-border-subtle pt-10">
          <DecisionFaq locale={locale} lang={lang} impressum={dict.impressum.title} />
          {/* The same one door at the end of the questions, and the plain
              address beside it for whoever would rather write a mail. */}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href="#pilot" className={CTA}>
              {t.pilotCta} ↑
            </a>
            <MailLink t={t} />
          </div>
        </section>
      </Section>
    </Shell>
  );
}

/**
 * What a pilot is, in four rows: how long, what it costs, what it measures,
 * and what happens after. Beside the title on a laptop, under the button on
 * a phone, so the offer is read before anything else.
 *
 * How many people it holds is the number a pilot really gets (`SELF_SEATS`),
 * filled in here. The row said ten to fifteen while the sector pages, the
 * mail and the team's own page said up to twelve, which is what the product
 * gives: a home that counted on fifteen would have met the limit on its
 * first day.
 */
function PilotFacts({ t }: { t: ReturnType<typeof getDictionary>["organisations"] }) {
  return (
    <div className="rounded-control border border-border-subtle bg-surface-raised p-6 sm:p-8" data-org-pilot>
      <h2 className="kicker m-0">{t.pilotLabel}</h2>
      <dl className="m-0 mt-5 flex flex-col divide-y divide-border-subtle">
        {t.pilotFacts.map((fact) => (
          <div key={fact.term} className="grid grid-cols-safe gap-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6">
            <dt className="font-heading text-base font-semibold leading-snug text-fg-primary">{fact.term}</dt>
            <dd className="m-0 text-base leading-relaxed text-fg-secondary">{fill(fact.body, { seats: String(SELF_SEATS) })}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * The plain address, beside the form's door, for whoever would rather write
 * a mail. Read from `site.ts`, never typed here: two hand-written copies once
 * published two different addresses (`site.test.ts`).
 */
function MailLink({ t }: { t: ReturnType<typeof getDictionary>["organisations"] }) {
  return (
    <a
      href={`mailto:${CONTACT_EMAIL}`}
      className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent"
    >
      {t.talk}
    </a>
  );
}
