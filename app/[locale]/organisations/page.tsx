import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { DecisionFaq } from "../_components/organisations/decision-faq";
import { DATA_BOUNDARY, HOW_IT_STARTS, SECTOR_PAGE, SECTORS, sectorLocale } from "@/lib/config/sectors";
import { moduleOf } from "@/lib/domain/situations/module";
import { sceneById } from "@/lib/situations/display";
import { CONTACT_EMAIL } from "@/lib/config/site";
import { PageHeader, Section, Shell } from "../_components/shell/page-shell";
import { HeaderPhoto } from "../_components/shared/scene";
import { OtherLanguage } from "../_components/shared/other-language";
import { ProblemsSection } from "../_components/home/problems-section";
import { pageMetadata } from "@/lib/config/seo";
import { auth, authEnabled } from "@/lib/auth";
import { CountView } from "../_components/shared/count-view";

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
 * WHY THE ARGUMENT IS NOT IN SEVEN LANGUAGES while the chrome is. The site is
 * seven because its readers are learners from everywhere; the reader here is a
 * Swiss institution, and Swiss institutions run in German, with English as the
 * second language of every HR department in Zurich. Seven machine-checked
 * translations of an unreviewed sales argument would be six liabilities. The
 * data room made the same call for the same reason.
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
  const lang = sectorLocale(locale);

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
  const groups = `${href(locale, "")}#groups`;
  const session = authEnabled ? await auth() : null;
  const teamsHref = session?.actorId ? groups : `${href(locale, "sign-up")}?next=${encodeURIComponent(groups)}`;

  return (
    <Shell>
      <CountView step="org:hub" />
      <PageHeader title={t.title} lead={t.lead} aside={<HeaderPhoto light="lakeDay" photos={dict.photos} creditHref={`${href(locale, "impressum")}#photos`} />} />

      {/* The sector argument is German and English, for the reason
          `sectors.ts` gives at length. A French reader gets told that
          rather than left to wonder. */}
      <div className="pt-8">
        <OtherLanguage asked={locale} got={lang} reason="byDesign" t={dict.language} />
      </div>

      <Section>
        {/*
          THE INDEX, FIRST. An organisation arrives with one question, «is
          this for us?», and the answer is its own sector: name, the moment
          that makes somebody recognise their own room (`moment`), and where
          its module stands. The ways of working with Heidi come after, for
          a reader who has found themselves.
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
            const scenes = sector.scenes.map((id) => sceneById(id)).filter((scene) => scene !== undefined);
            const m = moduleOf(sector.id, scenes, []).status;
            return (
              <li key={sector.id} className="flex min-w-0 flex-col bg-surface-page p-5 sm:p-6">
                <h3 className="m-0 font-heading text-section leading-tight tracking-display text-fg-primary">
                  <Link href={`${base}/${sector.id}`} className="hover:underline hover:underline-offset-4">
                    {sector.name[lang]}
                  </Link>
                </h3>
                <p className="mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{sector.moment[lang]}</p>
                <p className="mt-4 text-sm text-fg-primary" data-module-glance>
                  <span className={`mr-2 inline-block rounded-control border px-2 py-0.5 text-caption font-medium ${m.own > 0 ? "border-border-strong" : "border-border-subtle text-fg-secondary"}`}>
                    {m.own > 0 ? SECTOR_PAGE.glanceOwn[lang] : SECTOR_PAGE.glanceShared[lang]}
                  </span>
                  <span className="text-fg-secondary">
                    {m.situations} {SECTOR_PAGE.statusSituations[lang]} · {m.lines} {SECTOR_PAGE.statusLines[lang]}
                  </span>
                </p>
                <Link
                  href={`${base}/${sector.id}`}
                  className="mt-auto inline-flex min-h-11 items-center pt-3 text-sm text-link underline underline-offset-4 hover:text-accent"
                >
                  {t.readMore} →
                </Link>
              </li>
            );
          })}
        </ul>

        {/* How an organisation works with Heidi today: three things that exist, side by side. */}
        <h2 className="mt-14 font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{SECTOR_PAGE.howTitle[lang]}</h2>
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
              It used to open the home page and say nothing (2026-11-28). */}
          <Link
            href={teamsHref}
            prefetch={false}
            data-org="teams"
            className="mt-auto inline-flex min-h-11 items-center self-start bg-action px-5 text-sm font-medium text-on-action hover:opacity-90"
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
          <p className="mb-4 mt-2 text-base leading-relaxed text-fg-secondary">{dict.nativeReview.orgBody}</p>
          <Link
            href={`${href(locale, "situations")}/review`}
            data-org="review"
            className="mt-auto inline-flex min-h-11 items-center self-start border border-border-strong px-5 text-sm font-medium text-fg-primary transition-colors hover:bg-fg-primary hover:text-surface-page"
          >
            {dict.nativeReview.orgLink} →
          </Link>
        </div>

        </div>

        {/*
          WHAT HAPPENS IF YOU WRITE, answered before it is asked.

          A mail link to a product with no customers is a leap, and the page
          was asking for it with nothing said about where it lands. Three
          steps, two of which cost nothing — see `HOW_IT_STARTS`.
        */}
        {/* What it costs a society when people cannot follow — moved here
            from the home page, where it came between a learner and the
            exercises. This is the page that argues it. */}
        <ProblemsSection locale={locale} dict={dict} scales={["society"]} />

        <section className="mt-14 border-t border-border-subtle pt-10">
          <DecisionFaq locale={locale} lang={lang} impressum={dict.impressum.title} />
        </section>

        <section aria-labelledby="start" className="mt-14 border-t border-border-subtle pt-10">
          <h2
            id="start"
            className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary"
          >
            {t.startTitle}
          </h2>
          <ol lang={lang} className="mt-6 flex flex-col gap-6">
            {HOW_IT_STARTS.map((entry, index) => (
              <li key={entry.step[lang]} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 font-mono text-caption uppercase tracking-caps text-fg-muted"
                >
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
                    {entry.step[lang]}
                  </h3>
                  <p className="mt-1 max-w-measure text-base leading-relaxed text-fg-secondary">{entry.detail[lang]}</p>
                </div>
              </li>
            ))}
          </ol>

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

          <p className="mt-8">
            <MailLink t={t} />
          </p>
        </section>
      </Section>
    </Shell>
  );
}

/**
 * The mail link, with the sector in the subject when there is one.
 *
 * One component because it appears twice and the subject line is the only
 * difference — and because a second copy is how one of them ends up without
 * the subject, which is the whole point of it.
 */
function MailLink({ t, subject }: { t: ReturnType<typeof getDictionary>["organisations"]; subject?: string }) {
  const to = CONTACT_EMAIL;
  const href = subject ? `mailto:${to}?subject=${encodeURIComponent(`Heidi — ${subject}`)}` : `mailto:${to}`;

  return (
    <a
      href={href}
      className="inline-flex min-h-12 items-center rounded-control bg-action px-5 text-base font-semibold text-on-action"
    >
      {t.talk}
    </a>
  );
}
