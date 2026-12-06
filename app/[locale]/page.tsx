import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { DISPLAY } from "@/lib/variety/display";
import { Chat } from "./_components/home/chat";
import { CorrespondenceFigure } from "./_components/dialect/correspondence-figure";
import { Shell } from "./_components/shell/page-shell";
import { Dashboard } from "./_components/dashboard/dashboard";
import { ProblemsSection } from "./_components/home/problems-section";
import { WelcomeBack } from "./_components/home/welcome-back";
import { situationKit } from "./_components/situations/situation-kit";
import { Scene, SCENE_ACTION, leadParts } from "./_components/shared/scene";
import { RowLink, RowList } from "./_components/shared/rows";
import { SectionHeading } from "./_components/shared/section-heading";
import { PathSteps } from "./_components/shared/path-steps";
import { auth, authEnabled } from "@/lib/auth";
import { ASSISTANT_NAME, CONTACT_EMAIL } from "@/lib/config/site";
import { DOMAINS } from "@/lib/situations/display";
import { TrustSection } from "./_components/home/trust-section";
import { TogetherSection } from "./_components/home/together-section";
import { CountView } from "./_components/shared/count-view";
import { SECTORS, sectorLocale } from "@/lib/config/sectors";

/**
 * Dynamic, and EXPLICITLY so rather than by consequence.
 *
 * This page reads the session, which would normally opt it out of static
 * rendering on its own — except that `authEnabled` is false when no OIDC
 * secrets are present, so `auth()` is never called and Next sees no dynamic
 * API. The build output then depends on whether a secret happened to be set
 * when the build ran: static locally, dynamic on the box, or the reverse.
 *
 * A page that is static in one environment and dynamic in another is the same
 * shape of bug as the middleware rewrite that took production down — green
 * everywhere it was checked, wrong where it ran. So it is declared.
 */
export const dynamic = "force-dynamic";

/**
 * The tool is the page. Not a marketing page with the product behind a button:
 * someone arriving with a message they cannot read should be able to paste it
 * without signing up, clicking through, or reading anything first.
 *
 * The argument for the product sits underneath, for the visit where they are
 * deciding whether to trust it rather than trying to get through a Tuesday.
 *
 * SIGNED IN, THIS IS THE DASHBOARD — and it was the chat for a while, which
 * was a mistake reported by a reader in four words: "start and chat show the
 * same thing."
 *
 * They did. The bar named both, and pressing either rendered the identical
 * `ChatWorkspace`. Two doors onto one room is worse than one door, because a
 * reader reasonably concludes one of them must do something else and goes
 * looking for the difference.
 *
 * The argument for chat-at-root was that "a conversation beats a summary of
 * conversations", and it is a good argument that answered the wrong question.
 * The chat is not hard to reach — it is the second item on the bar, always
 * visible, never inside a panel. What the root should do is the thing no other
 * page does: say where this learner is and what is worth doing next. That is
 * the dashboard, which already existed and was one redirect away.
 *
 * `/portal` now redirects here rather than rendering the same dashboard at a
 * second address, because the duplicate pair was the whole complaint.
 *
 * THE COST, STATED: reading the session here opts this route into dynamic
 * rendering for everyone, and it is the `priority: 1` page a search engine
 * fetches. Paid deliberately. The alternative was a middleware rewrite, which
 * is what took production down for every signed-in visitor — `nextUrl.clone()`
 * inherits the external protocol behind Caddy and Next dialled TLS at an http
 * socket. A correct dynamic page beats a statically rendered 500, and crawlers
 * are always signed out so the HTML they get is unchanged.
 */
/**
 * Signed in, this address is the personal page, and its tab says so. Signed
 * out it is the home page and keeps the site's own title (the layout's).
 * `auth()` is read once per request, so asking here costs no second query.
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const session = authEnabled ? await auth() : null;
  if (!session?.actorId) return {};
  // `absolute`, with the brand written out: the layout's title template does
  // not reach a page in the layout's own segment, so the tab read «Mein
  // Bereich» with no site after it.
  return { title: { absolute: `${getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE).auth.portalTitle} · ${ASSISTANT_NAME}` } };
}

export default async function Home({
  params,
  searchParams,
  tour = false,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ via?: string | string[] }>;
  /** Show the public page to a signed-in person too: set by `/welcome`, never by a request. */
  tour?: boolean;
}) {
  // Arrived from an answer somebody shared (`chat/share-target.ts`): counted, so sharing is measured.
  const shared = (await searchParams).via === "share";
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.home;

  // `auth()` rather than a cookie check: this decides what somebody SEES, and
  // the chat reads their conversations. A forged cookie must get the marketing
  // page, not somebody else's page shaped like theirs.
  // `auth()` rather than a cookie check: this decides what somebody SEES, and
  // the dashboard reads their words and their conversations. A forged cookie
  // must get the public page, not somebody else's page shaped like theirs.
  const session = authEnabled ? await auth() : null;
  if (session?.actorId && !tour) return <Dashboard locale={locale} />;

  // The care scenes, counted from the pack: the figure on the page is the figure in the product.
  const care = DOMAINS.find((domain) => domain.id === "care");
  const careLines = care?.scenes.reduce((sum, scene) => sum + scene.phrases.length, 0) ?? 0;
  /** The care sector's recording of the real app (`sectors.ts`), shown where the care scenes are offered. */
  const careVideo = SECTORS.find((sector) => sector.id === "care")?.video;

  // The headline is two sentences on purpose — understand, then write — but
  // they are not one heading. The first is the title. The second is the line
  // under it. Joined, the title wrapped into a paragraph and nothing to press
  // sat next to it.
  // The first sentence is the title. The line under it says WHO this is for —
  // the audience and the pain — which experts reviewing the page on
  // 2026-11-28 judged stronger than the promise "Dann schreiben wie jemand
  // von hier", which moved down to where writing is offered.
  const [headline, subheadline] = leadParts(t.headline);

  return (
    <div data-home>
      <CountView step="home:view" />
      {shared && <CountView step="home:shared" />}
      {/* THE FIRST SCREEN IS WHERE THIS IS, and one thing to do: Zürich on its
          river — by day in the light theme, at blue hour in the dark one — with the headline standing on it and one
          button. For a new visitor that button is ONE way in: the warm-up —
          eight lines, two minutes, no account — whose ending names the
          situation to begin with. The chat, the situations and the rest are
          the next screen, as quieter rows. See `shared/scene.tsx`; credits on
          the Impressum.

          Somebody who has practised here before, signed out, gets their next
          step in the button's place (`WelcomeBack` hides the first-visit one,
          see `data-first-visit` in globals.css). */}
      <Scene
        light="zurichDay"
        dark="zurichNight"
        photos={dict.photos}
        creditHref={`${href(locale, "impressum")}#photos`}
        // The variety alone: the whole eyebrow ran to two lines on a phone.
        kicker={t.eyebrow.split(" · ")[0]}
        title={headline}
        lead={t.sub}
        position="35% 50%"
      >
        <WelcomeBack locale={locale} t={dict.mySituations} streakT={dict.streak} kit={situationKit(locale)} signUpHref={authEnabled ? href(locale, "sign-up") : null} />
        {/* «Talk with Heidi» for somebody who has been here before: their next
            step is the button above, and the conversation is the line under
            it. Drawn only beside `WelcomeBack` (the first-visit block below
            carries its own), so it is on the first screen either way. */}
        <p className="mb-0 mt-3 hidden text-base font-semibold [[data-home]:has([data-welcome-back])_&]:block">
          <Link href={`${href(locale, "chat")}?talk=1`} prefetch={false} className="inline-flex min-h-11 items-center text-fg-primary underline underline-offset-4 hover:text-accent" data-hero-talk="returning">
            {dict.chat.talk.home} <span aria-hidden="true" className="ml-1">→</span>
          </Link>
        </p>
        {/* ONE BUTTON, AND IT IS THE CHAT. Until 2026-11-28 it was the warm-up
            quiz; the plan for launch put the thing people come for first —
            "paste the message you got, understand it, answer it" — and the
            warm-up became the quiet line under it. */}
        <div data-first-visit>
          {/* SHOW, THEN ASK. The transformation itself, in the first screen: a
              real message somebody gets, and what it means. The line is the
              pack's showcase, so it is a line the product teaches. */}
          {DISPLAY.showcase && (
            <div className="mb-5 max-w-md rounded-control border border-border-subtle bg-surface-page/90 px-4 py-3 backdrop-blur-sm" data-hero-demo>
              <p className="kicker mb-1">{t.demo.got}</p>
              <p lang={DISPLAY.tag} className="mb-0 font-heading text-lg font-semibold leading-snug text-dialect">«{DISPLAY.showcase.line}»</p>
              <p className="mb-0 mt-1 text-base leading-snug text-fg-primary">
                <span className="text-fg-muted">{t.demo.means}</span> {t.demo.meaning}
              </p>
            </div>
          )}
          {/* ONE PRIMARY, and it is the plans page: what Heidi costs (free to
              start) and where an account is made. Trying the chat is the quiet
              link under it, one screen down. */}
          <Link href={href(locale, "plans")} className={SCENE_ACTION} data-hero-plans>
            {t.ctaPlans}
          </Link>
          {/* «Talk with Heidi», on the FIRST screen (QA, 2026-12-06: it sat one
              screen down, in the rows). Directly under the one filled button,
              as a link: the button stays the only primary. */}
          <p className="mb-0 mt-2 text-base font-semibold">
            <Link href={`${href(locale, "chat")}?talk=1`} prefetch={false} className="inline-flex min-h-11 items-center text-fg-primary underline underline-offset-4 hover:text-accent" data-hero-talk>
              {dict.chat.talk.home} <span aria-hidden="true" className="ml-1">→</span>
            </Link>
          </p>
          <p className="mb-0 mt-1 text-sm font-medium">
            <a href="#try" className="text-fg-primary underline underline-offset-4 hover:text-accent" data-hero-try>
              {t.ctaTry} <span aria-hidden="true">↓</span>
            </a>
          </p>
          <p className="mb-0 mt-3 text-sm text-fg-secondary">{t.trustLine}</p>
          {/* The second door, for whoever buys for a team: one quiet link, so a
              Heimleitung sent here does not have to scroll past the chat. */}
          <p className="mb-0 mt-1 text-sm font-medium">
            <Link href={href(locale, "organisations")} className="text-fg-primary underline underline-offset-4 hover:text-accent" data-hero-orgs>
              {t.forTeams} →
            </Link>
          </p>
          <p className="mb-0 mt-1 text-sm text-fg-secondary">
            <Link href={`${href(locale, "warmup")}/session`} prefetch={false} className="underline underline-offset-4 hover:text-fg-primary">
              {dict.warmup.inviteTitle}
            </Link>
          </p>
        </div>
      </Scene>

      <Shell>
        {/* THE SECOND SCREEN IS HEIDI HERSELF: a small chat to try with a tap
            or a sentence, one press from full screen — and beside it (under
            it on a phone) who it is for and the other ways in, as rows.
            Practice is not a row here: «Üben» is in the bar at the foot of
            every screen, and a third door to the same room on one page is how
            a page stops saying where to start. */}
        {/* NOT `reveal`. That animation leaves a transform on the section, and a
            transformed ancestor becomes the containing block of every `fixed`
            child: the chat's full-screen panel (`FocusSurface`) was then
            positioned inside this section and the sections after it painted
            over it. Seen in a recording on a phone, 2026-11-28. */}
        <section className="grid grid-cols-safe items-start gap-x-16 gap-y-10 py-14 sm:py-24 lg:grid-cols-[1fr_1.05fr]" data-home-chat>
          <div id="try" className="scroll-mt-anchor lg:col-start-2 lg:row-start-1">
            <Chat locale={locale} dict={dict} dialect={{ tag: DISPLAY.tag, showcase: DISPLAY.showcase?.line }} />
          </div>
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <p className="mb-0 max-w-[28ch] font-heading text-2xl font-semibold leading-snug tracking-display text-fg-primary sm:text-3xl">{subheadline}</p>
            <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{t.then}</p>
            <RowList className="mt-8 max-w-measure">
              {/* The other ways in, quietly: the scene above has the one button. */}
              <RowLink href={href(locale, "situations")} title={t.ctaSituations} />
              <RowLink href={href(locale, "reading")} title={dict.reading.home} />
              <RowLink href={href(locale, "listen")} title={dict.nav.listen} />
              <RowLink href={href(locale, "speaking")} title={dict.nav.speaking} />
              {/* The map of the country's languages and dialects: every area opens its page. */}
              <RowLink href={href(locale, "dialect")} title={dict.dialects.title} />
            </RowList>
          </div>
        </section>

        {/* HOW IT GOES, as a path: five stops from a message you cannot read
            to meeting its words outside without help. The page said what
            Heidi is and why to trust her, and nowhere what happens to a
            person who uses her. The words are the method page's own, so the
            two cannot tell different stories. */}
        <section className="reveal border-t border-border-subtle py-14 sm:py-24" aria-labelledby="loop" data-home-loop>
          <SectionHeading id="loop" kicker={dict.nav.method} title={dict.method.loopTitle} />
<div className="mt-10">
            <PathSteps across steps={dict.method.loopSteps.map((body) => ({ body }))} />
          </div>
          <p className="mb-0 mt-8">
            <Link href={href(locale, "method")} className="inline-flex min-h-11 items-center text-sm font-medium text-link underline underline-offset-4 hover:text-accent">
              {dict.nav.method} →
            </Link>
          </p>
        </section>

        {/* WHY BELIEVE IT, straight after trying it: the checker between the
            model and the reader, the people who read the lines, and the page
            where the numbers are. This is the difference from asking a
            general chatbot, and it was nowhere on this page. */}
        <TrustSection locale={locale} t={t.trust} />

        {/* WITH OTHER PEOPLE: a round against somebody and the Stammtisch,
            which nothing on this page named (`together-section.tsx`). */}
        <TogetherSection locale={locale} dict={dict} />

        {/* What it is FOR: concrete moments a reader recognises, each answered
            by a page that exists today. */}
        <ProblemsSection locale={locale} dict={dict} scales={["people"]} compact limit={3} />

        <section className="reveal py-14 sm:py-24" aria-labelledby="rules">
          <SectionHeading id="rules" title={t.correspondencesTitle} />
          <div className="mt-8">
            <CorrespondenceFigure />
          </div>
        </section>

        {/* FOR ORGANISATIONS, as a section and not a footnote: the care
            scenes are the deepest content the product has, and the people
            who buy for a care home will land here first. Numbers counted
            from the pack. */}
        <section className="reveal border-t border-border-subtle py-14 sm:py-24" aria-labelledby="orgs" data-home-orgs>
          <div className={`grid grid-cols-safe gap-10 lg:gap-12 ${careVideo ? "lg:grid-cols-[minmax(0,15rem)_1fr_1fr]" : "lg:grid-cols-[1fr_1fr]"}`}>
            {/* THE PRODUCT, MOVING: the care page's own screen recording of a
                handover being practised. This page showed a river and words
                about the product, and not once the product on a phone. After
                the text on a phone, beside it on a desk. */}
            {careVideo && (
              <figure className="order-last m-0 min-w-0 lg:order-none" data-home-video>
                <video
                  className="mx-auto block w-full max-w-60 rounded-control border border-border-subtle bg-surface-raised"
                  src={careVideo.src}
                  poster={careVideo.poster}
                  controls
                  muted
                  playsInline
                  preload="none"
                  width={390}
                  height={844}
                />
                <figcaption lang={sectorLocale(locale)} className="mx-auto mt-2 max-w-60 text-caption leading-snug text-fg-muted">
                  {careVideo.caption[sectorLocale(locale)]}
                </figcaption>
              </figure>
            )}
            <div className="min-w-0">
              <SectionHeading id="orgs" kicker={dict.nav.organisations} title={t.orgTitle} lead={dict.situations.domains.care.lead} />
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link href={href(locale, "organisations")} className="inline-flex min-h-12 items-center rounded-control bg-action px-6 font-semibold text-on-action hover:opacity-90">
                  {t.orgCta} →
                </Link>
                <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Heidi — ${t.orgTitle}`)}`} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
                  {dict.organisations.talk}
                </a>
              </div>
            </div>
            <ul className="m-0 flex list-none flex-col gap-5 p-0">
              {[
                { title: t.orgPoints.scenes.replace("{scenes}", String(care?.scenes.length ?? 0)).replace("{lines}", String(careLines)), body: t.orgPoints.scenesBody, href: href(locale, "situations") },
                { title: t.orgPoints.team, body: t.orgPoints.teamBody, href: href(locale, "organisations") },
                { title: t.orgPoints.review, body: t.orgPoints.reviewBody, href: `${href(locale, "situations")}/review` },
              ].map((point) => (
                <li key={point.title} className="min-w-0 border-l-2 border-border-strong pl-4">
                  <Link href={point.href} className="font-heading text-lg font-semibold leading-snug text-fg-primary hover:text-accent">
                    {point.title}
                  </Link>
                  <p className="mb-0 mt-1 text-base leading-relaxed text-fg-secondary">{point.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </Shell>
    </div>
  );
}
