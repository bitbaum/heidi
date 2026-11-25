import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { DISPLAY } from "@/lib/variety/display";
import { Chat } from "./_components/home/chat";
import { DialectFigure } from "./_components/dialect/dialect-figure";
import { CorrespondenceFigure } from "./_components/dialect/correspondence-figure";
import { Shell } from "./_components/shell/page-shell";
import { Dashboard } from "./_components/dashboard/dashboard";
import { SwissScene } from "./_components/home/swiss-scene";
import { WarmupInvite } from "./_components/warmup/warmup-invite";
import { ProblemsSection } from "./_components/home/problems-section";
import { WelcomeBack } from "./_components/home/welcome-back";
import { HeroPhoto } from "./_components/shared/hero-photo";
import { LanguagesSection } from "./_components/languages/languages-section";
import { fill } from "@/lib/i18n/fill";
import { PHOTOS } from "@/lib/config/photos";
import { auth, authEnabled } from "@/lib/auth";
import { ASSISTANT_NAME } from "@/lib/config/site";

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

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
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
  if (session?.actorId) return <Dashboard locale={locale} />;

  const steps = [
    { ...t.steps[0], href: href(locale, "situations"), n: "01" },
    { ...t.steps[1], href: href(locale, "practice"), n: "02" },
    { ...t.steps[2], href: href(locale, "chat"), n: "03" },
  ];

  // The headline is two sentences on purpose — understand, then write — but
  // they are not one heading. The first is the title. The second is the line
  // under it. Joined, the title wrapped into a paragraph and nothing to press
  // sat next to it.
  const [headline, ...headlineRest] = t.headline.split(/(?<=\.)\s+/);
  const subheadline = headlineRest.join(" ");

  return (
    <Shell>
      {/* The sky holds the greeting too: a returning learner's card lies in
          the same light as the headline under it. */}
      <div data-home className="-mx-5 bg-sky px-5 sm:-mx-8 sm:px-8">
      {/* THE FIRST THING ON THE PAGE IS WHERE THIS IS: Zürich, its water and
          the Alps behind it — by day in the light theme, at blue hour in the
          dark one. Edge to edge, and it fades into the sky ground the
          headline stands on. See `hero-photo.tsx`; credits on the Impressum. */}
      <HeroPhoto
        light="zurichDay"
        dark="zurichNight"
        alt={dict.photos.alt}
        className="-mx-5 h-44 xs:h-52 sm:-mx-8 sm:h-64 lg:h-72"
      />
      {/* Somebody who has practised here before, signed out: their next step
          before the introduction. Renders nothing on a first visit. */}
      <WelcomeBack
        locale={locale}
        t={dict.mySituations}
        streakT={dict.streak}
        signUpHref={authEnabled ? href(locale, "sign-up") : null}
      />
      {/* THE FOLD, in two columns: what Heidi is on the left, Heidi herself on
          the right — a small chat to try with a tap or a sentence, one press
          from full screen. The argument lives on /method, where a reader who
          wants it goes looking.

          Three blocks, in PHONE order: what it is, Heidi, the other ways in.
          The headline block carries one button, "try it", which jumps to the
          chat. The other ways in stay in the third block, under the chat on
          a phone: a whole screen of buttons above it hid the thing the page
          is for. On a wide screen the grid puts the chat in the second column
          across both rows. */}
      {/* THE OPENING, UNDER A SKY. The tinted ground runs edge to edge and
          fades into the page, so the headline sits in light rather than in a
          box, under the photograph that fades into it. One button here and
          only one — the chat, which is the thing the page is for. */}
      <section className="grid grid-cols-safe items-start gap-x-12 gap-y-7 pb-10 pt-6 sm:pb-14 sm:pt-8 lg:grid-cols-[1fr_1.05fr] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.eyebrow}</p>
          <h1
            id="headline"
            className="mt-4 max-w-measure font-heading text-hero font-extrabold leading-[1.02] tracking-display text-fg-primary lg:text-title"
          >
            {headline}
          </h1>
          {subheadline ? (
            <p className="mt-3 max-w-measure font-heading text-xl font-medium leading-snug tracking-display text-fg-secondary sm:text-2xl">
              {subheadline}
            </p>
          ) : null}
          <p className="mt-5 max-w-measure text-lead leading-relaxed text-fg-secondary">{t.sub}</p>
          {/* Phones only, and only on a first visit (see `data-first-visit` in
              globals.css). It jumps to the chat, which on a phone is under the
              fold; from `lg` the chat IS the column beside it. Full width: on a
              phone the one thing to press is as wide as the thumb's reach. */}
          <div data-first-visit className="lg:hidden">
            <a
              href="#try"
              className="mt-7 flex min-h-14 w-full items-center justify-between rounded-control bg-action px-6 text-lg font-semibold text-on-action shadow-card hover:opacity-90"
            >
              {t.ctaTry}
              <span aria-hidden="true">↓</span>
            </a>
            <p className="mb-0 mt-3 text-sm text-fg-muted">{t.trustLine}</p>
          </div>
        </div>
        {/* On a wide screen the chat is lifted onto the photograph: the card
            overlaps the picture's lower edge, which is the depth the page has
            no other way to show. `relative` puts it above the fade. */}
        <div id="try" className="relative scroll-mt-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:-mt-36">
          <Chat
            locale={locale}
            dict={dict}
            dialect={{ tag: DISPLAY.tag, showcase: DISPLAY.showcase?.line }}
          />
        </div>
        {/* THE OTHER WAYS IN, as one list. They were two buttons and a box —
            three shapes for things of the same kind, the first of them a
            second black button a thumb's width under the first. One card,
            each row a whole-row target. Practice is not a row here: «Üben» is
            in the bar at the foot of every screen, and a third door to the
            same room on one page is how a page stops saying where to start. */}
        <div className="lg:col-start-1 lg:row-start-2">
          <ul className="card max-w-measure divide-y divide-border-subtle">
            <li>
              <Link href={href(locale, "situations")} className="group flex min-h-14 items-center justify-between gap-4 px-4 py-3 hover:bg-surface-raised">
                <span className="min-w-0 font-medium text-fg-primary">{t.ctaSituations}</span>
                <span aria-hidden="true" className="shrink-0 text-fg-muted transition-transform group-hover:translate-x-0.5 group-hover:text-fg-primary">
                  →
                </span>
              </Link>
            </li>
            <li>
              {/* The third way in, for somebody who does not have a message to
                  paste yet: find out what already lands. See `warmup-invite.tsx`. */}
              <WarmupInvite t={dict.warmup} locale={locale} variant="hero" />
            </li>
          </ul>
          <p className="mb-0 mt-4 hidden text-sm text-fg-muted lg:block">{t.trustLine}</p>
          {/* Who took the picture above, for the theme that shows it. */}
          <p className="mb-0 mt-1 text-sm text-fg-muted">
            <Link href={`${href(locale, "impressum")}#photos`} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-fg-primary">
              {(["zurichDay", "zurichNight"] as const).map((id) => (
                <span key={id} className={id === "zurichDay" ? "only-light" : "only-dark"}>
                  {fill(dict.photos.credit, { author: PHOTOS[id].author, licence: PHOTOS[id].licence })}
                </span>
              ))}
            </Link>
          </p>
        </div>
      </section>
      </div>

      {/* What it is FOR, straight under the fold: concrete moments a reader
          recognises, each answered by a page that exists today. Before the
          three ways in, because "which way in" assumes you already know why
          you would come. See `problems-section.tsx`. */}
      <ProblemsSection locale={locale} dict={dict} scales={["people"]} compact />

      {/* The three ways in, beside the cow — the picture moved here when the
          chat took the fold's second column, so the page keeps its Swiss face. */}
      <section
        className="grid grid-cols-safe items-center gap-8 border-t border-border-subtle py-10 sm:py-14 lg:grid-cols-[1.2fr_1fr] lg:gap-12"
        aria-labelledby="steps"
      >
        <div>
          <h2 id="steps" className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">
            {t.stepsTitle}
          </h2>
          <ol className="mt-6 grid grid-cols-safe gap-3">
            {steps.map((step) => (
              <li key={step.n}>
                <Link
                  href={step.href}
                  className="card group flex h-full flex-col p-5 transition-colors hover:border-border-strong"
                >
                  <span className="font-mono text-caption uppercase tracking-caps text-accent">{step.n}</span>
                  <span className="mt-2 font-heading text-xl font-semibold tracking-display text-fg-primary">{step.title}</span>
                  <span className="mt-2 flex-1 text-base leading-relaxed text-fg-secondary">{step.body}</span>
                  <span className="mt-4 text-sm font-medium text-fg-primary underline underline-offset-4 group-hover:text-accent">
                    {step.cta} →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
        {/* The mascot, small and lower down: the page opens with a photograph. */}
        <div className="mx-auto w-full max-w-[15rem] lg:max-w-xs">
          <SwissScene label={t.illustration} bubble={t.bubble} />
        </div>
      </section>

      <section className="border-t border-border-subtle py-10 sm:py-12" aria-labelledby="rules">
        <h2 id="rules" className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">
          {t.correspondencesTitle}
        </h2>
        <div className="mt-6">
          <CorrespondenceFigure />
        </div>
      </section>

      <section className="border-t border-border-subtle py-10 sm:py-12" aria-labelledby="dialect">
        <div className="grid grid-cols-safe gap-8 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16">
          <div>
            <h2
              id="dialect"
              className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary"
            >
              {t.dialectTitle}
            </h2>
            <p className="mt-3 max-w-measure text-base leading-relaxed text-fg-secondary sm:text-lg">{t.dialectLead}</p>
            <Link
              href={href(locale, "dialect")}
              className="mt-4 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent"
            >
              {dict.nav.dialect} →
            </Link>
          </div>
          {DISPLAY.family && <DialectFigure plannedLabel={t.dialectPlanned} othersLabel={t.dialectOthers} />}
        </div>
      </section>

      {/* Where this is going, said as plainly as where it is: the languages
          of the country, one available and the rest planned, no dates. */}
      <LanguagesSection locale={locale} dict={dict} />

      <section className="my-10 flex flex-col gap-4 rounded-control bg-surface-raised p-6 sm:my-14 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-xl font-semibold tracking-display text-fg-primary">{t.orgTitle}</h2>
          <p className="mt-1 max-w-measure text-base leading-relaxed text-fg-secondary">{t.orgBody}</p>
        </div>
        <Link
          href={href(locale, "organisations")}
          className="inline-flex min-h-11 shrink-0 items-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90"
        >
          {t.orgCta} →
        </Link>
      </section>
    </Shell>
  );
}
