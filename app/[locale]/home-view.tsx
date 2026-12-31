import { chromeWords } from "@/lib/i18n/chrome-words";
import { textIn } from "@/lib/i18n/hand-written";
import { HomePath } from "./_components/lessons/home-path";
import { WorkDoor } from "./_components/home/work-door";
import Link from "next/link";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href, WELCOME } from "@/lib/i18n/routes";
import { Chat } from "./_components/home/chat";
import { CorrespondenceFigure } from "./_components/dialect/correspondence-figure";
import { Shell } from "./_components/shell/page-shell";
import { AppGroup, AppRow } from "./_components/shell/app-rows";
import { Dashboard } from "./_components/dashboard/dashboard";
import { ProblemsSection } from "./_components/home/problems-section";
import { WelcomeBack } from "./_components/home/welcome-back";
import { situationKit } from "./_components/situations/situation-kit";
import { Scene, SCENE_ACTION, leadParts } from "./_components/shared/scene";
import { RowLink, RowList } from "./_components/shared/rows";
import { SectionHeading } from "./_components/shared/section-heading";
import { PathSteps } from "./_components/shared/path-steps";
import { auth, authEnabled } from "@/lib/auth";
import { JOINED_PARAM } from "@/lib/auth/paths";
import { CONTACT_EMAIL } from "@/lib/config/site";
import { TrustSection } from "./_components/home/trust-section";
import { TogetherSection } from "./_components/home/together-section";
import { HideForChild } from "./_components/social/adult-only";
import { CountView } from "./_components/shared/count-view";
import { homePhotos } from "@/lib/config/photos";
import { DEFAULT_COURSE } from "@/lib/course/registry";
import { SECTORS, orgLocale } from "@/lib/config/sectors";
import { courseOptions } from "@/lib/course/choice";
import { deviceNamesCourse, pageCourseData, pageDictionary, requestAccess } from "@/lib/course/request";
import { INDUSTRY_IDS, INDUSTRY_NAMES } from "@/lib/situations/industries/names";
import { SHARED_DOMAINS } from "@/lib/situations/moments/domains";
import { FrontDoor } from "./_components/home/front-door";
import { courseOffers } from "@/lib/course/offers";
import { unwrittenIn } from "@/lib/course/read-in";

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
export type HomeProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ via?: string | string[]; joined?: string | string[] }>;
};

/** The welcome route can show the public home to signed-in learners. */
export async function Home({ params, searchParams, tour = false }: HomeProps & { tour?: boolean }) {
  // Arrived from an answer somebody shared (`chat/share-target.ts`): counted, so sharing is measured.
  const query = await searchParams;
  const shared = query.via === "share";
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.home;

  // `auth()` rather than a cookie check: this decides what somebody SEES, and
  // the chat reads their conversations. A forged cookie must get the marketing
  // page, not somebody else's page shaped like theirs.
  // `auth()` rather than a cookie check: this decides what somebody SEES, and
  // the dashboard reads their words and their conversations. A forged cookie
  // must get the public page, not somebody else's page shaped like theirs.
  const session = authEnabled ? await auth() : null;
  // Just signed up (`joinedHome`): the dashboard greets the account once.
  if (session?.actorId && !tour) return <Dashboard locale={locale} joined={query[JOINED_PARAM] === "1"} />;
  const course = await pageCourseData();
  // The course's paths by name only, for the marks on Today (`HomePath`): nothing computed per lesson.
  const sceneTitles = dict.situations.scenes as Record<string, { title: string } | undefined>;
  const homePaths = course.guided.paths
    .filter((path) => path.course === course.course.id)
    .map((path) => {
      const title = textIn(path.title, locale, unwrittenIn(course.course.id, locale));
      return { id: path.id, title: title.text, lang: title.lang, lessons: path.lessons.map((id) => ({ id, title: sceneTitles[id]?.title ?? id })) };
    });
  const offers = courseOffers(course);
  /**
   * NOBODY HAS SAID WHICH LANGUAGE YET: the page speaks for all of them and
   * asks (`FrontDoor`). A crawler is always such a visitor, so what a search
   * engine reads is the whole product too. The tour keeps the course's page.
   */
  const access = await requestAccess();
  const front = !tour && access.multi && access.courses.length > 1 && !(await deviceNamesCourse());
  /**
   * A DIALECT COURSE'S OWN SECTIONS. «Dialect you can rely on», the moments
   * when German is not enough, the care home whose residents keep the dialect
   * of their childhood: all of it is the argument for a course taught beside
   * a language its learner already knows, and all of it stood on the front
   * page of the English, French and Standard German courses too (seen live in
   * Russian, 2026-12-28: «читает каждую цюрихскую строку» over an English
   * course). A course from zero keeps its own headline, the conversation, the
   * path, learning together and the offer to teams.
   */
  const sibling = !front && course.course.entry === "sibling";

  // The care scenes, counted from the VISITOR'S course: the figure on the page is the figure in the product they would open.
  const care = course.domains.find((domain) => domain.id === "care");
  const careLines = care?.scenes.reduce((sum, scene) => sum + scene.phrases.length, 0) ?? 0;
  /** The care sector's recording of the real app (`sectors.ts`), shown where the care scenes are offered. It is a recording of the dialect course. */
  const careVideo = sibling ? SECTORS.find((sector) => sector.id === "care")?.video : undefined;

  // The headline is two sentences on purpose — understand, then write — but
  // they are not one heading. The first is the title. The second is the line
  // under it. Joined, the title wrapped into a paragraph and nothing to press
  // sat next to it.
  // The first sentence is the title. The line under it says WHO this is for —
  // the audience and the pain — which experts reviewing the page on
  // 2026-11-28 judged stronger than the promise "Dann schreiben wie jemand
  // von hier", which moved down to where writing is offered.
  const [headline, subheadline] = leadParts(t.headline);

  const place = homePhotos(front ? DEFAULT_COURSE.id : course.course.id);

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
        // The place the course is spoken in, once one is chosen: the Romansh
        // front page stood on the Limmat until 2026-12-31.
        light={place.light}
        dark={place.dark}
        photos={dict.photos}
        creditHref={`${href(locale, "impressum")}#photos`}
        // The course alone, by name («Zurich German»): the whole eyebrow ran
        // to two lines on a phone, and the H1 says «Swiss German», which is
        // the family, not what is taught.
        kicker={front ? undefined : t.eyebrow.split(" · ")[0]}
        title={front ? t.front.title : headline}
        lead={front ? t.front.lead : t.sub}
        position={place.position}
      >
        <WelcomeBack locale={locale} t={dict.mySituations} streakT={dict.streak} kit={situationKit(locale, course)} signUpHref={authEnabled ? href(locale, "sign-up") : null} />
        {/* «Talk with Heidi» for somebody who has been here before: their next
            step is the button above, and the conversation is the line under
            it. Drawn only beside `WelcomeBack` (the first-visit block below
            carries its own), so it is on the first screen either way. */}
        <p className="mb-0 mt-3 hidden text-base font-semibold [[data-home]:has([data-welcome-back])_&]:block">
          <Link href={`${href(locale, "chat")}?talk=1`} prefetch={false} className="inline-flex min-h-11 items-center text-fg-primary underline underline-offset-4 hover:text-accent" data-hero-talk="returning">
            {dict.chat.talk.home} <span aria-hidden="true" className="ml-1">→</span>
          </Link>
        </p>
        {/* The path, for somebody who has been here before: where they are on it, as ticks (`PathSteps`). */}
        <div className="mt-6 hidden [[data-home]:has([data-welcome-back])_&]:block" data-hero-path>
          <HomePath paths={homePaths} titles={Object.fromEntries(course.scenes.map((s) => [s.id, sceneTitles[s.id]?.title ?? s.id]))} words={{ title: dict.learning.path.title, progress: dict.learning.path.progress }} />
        </div>
        {front ? (
          <div data-first-visit>
            <FrontDoor courses={courseOptions(locale, true, access.courses)} next={href(locale, "practice")} t={t.front} words={dict.settings.course} />
          </div>
        ) : (
        <div data-first-visit>
          {/* SHOW, THEN ASK. The transformation itself, in the first screen: a
              real message somebody gets, and what it means. The line is the
              pack's showcase, so it is a line the product teaches. */}
          {course.display.showcase && (
            <div className="mb-5 max-w-md rounded-control border border-border-subtle bg-surface-page/90 px-4 py-3 backdrop-blur-sm" data-hero-demo>
              <p className="kicker mb-1">{t.demo.got}</p>
              <p lang={course.display.tag} dir={course.display.dir} className="mb-0 font-heading text-lg font-semibold leading-snug text-dialect">«{course.display.showcase.line}»</p>
              <p className="mb-0 mt-1 text-base leading-snug text-fg-primary">
                <span className="text-fg-muted">{t.demo.means}</span> {t.demo.meaning}
              </p>
            </div>
          )}
          {/* ONE PRIMARY, and it is the warm-up: eight lines, two minutes, no
              account, ending on the situation to begin with and «Create
              account». It was the plans page (2026-12-06 to 12-17), where
              three of the four offers said «coming soon»; a first visit read
              «See plans» as «pay first» (content audit, 2026-12-17). Plans
              stays in the header and the footer. */}
          {/* A course without a warm-up ladder (`course/offers.ts`) starts on a
              practice round instead: the warm-up would be an empty page. */}
          <Link
            href={offers.warmup ? `${href(locale, "warmup")}/session` : `${href(locale, "practice")}/session`}
            prefetch={false}
            className={SCENE_ACTION}
            data-hero-warmup={offers.warmup ? "" : undefined}
          >
            {offers.warmup ? t.ctaWarmup : dict.chat.dock.practise}
            <span aria-hidden="true">→</span>
          </Link>
          {/* What it costs, under the button and on a phone's first screen:
              nothing said it was free until the third screen. */}
          <p className="mb-0 mt-2 text-sm text-fg-secondary" data-hero-free>{t.trustLine}</p>
          {/* «Talk with Heidi», on the FIRST screen (QA, 2026-12-06: it sat one
              screen down, in the rows). Under the one filled button, as a
              link: the button stays the only primary. */}
          <p className="mb-0 mt-1 text-base font-semibold">
            <Link href={`${href(locale, "chat")}?talk=1`} prefetch={false} className="inline-flex min-h-11 items-center text-fg-primary underline underline-offset-4 hover:text-accent" data-hero-talk>
              {dict.chat.talk.home} <span aria-hidden="true" className="ml-1">→</span>
            </Link>
          </p>
          {/* FEWER DOORS UNDER THE BUTTON. «Practice» (in the bar at the foot
              of every screen) and «For teams» (in the header on every page)
              were second doors to rooms one tap away; the warm-up is the
              button now. What stays: talking, and pasting a message. */}
          <p className="mb-0 text-sm font-medium">
            <a href="#try" className="inline-flex min-h-11 items-center text-fg-primary underline underline-offset-4 hover:text-accent" data-hero-try>
              {t.ctaTry} <span aria-hidden="true" className="ml-1">↓</span>
            </a>
          </p>
        </div>
        )}
      </Scene>

      <Shell>
        {/* THE BOX THAT MAKES IT THEIRS: their job in, their path out (`made/`). Not on the everyday phone screen of somebody who has begun: their path has the same box. */}
        <section className={`border-b border-border-subtle py-12 sm:py-20 ${front || tour ? "" : "max-md:hidden"}`} aria-labelledby="work" data-home-work>
          <SectionHeading id="work" title={dict.learningPath.made.doorTitle} lead={dict.learningPath.made.doorLead} />
          <WorkDoor locale={locale} next={href(locale, "practice/path")} courses={front ? courseOptions(locale, true, access.courses) : undefined} t={dict.learningPath} micT={dict.chat} pick={t.front.pick} words={dict.settings.course} />
        </section>
        {/* What the languages are learned FOR, in the headings the situations really stand under. */}
        {front && (
          <section className="border-b border-border-subtle py-12 sm:py-20" aria-labelledby="needs" data-home-needs>
            <SectionHeading id="needs" title={t.front.needs} lead={t.front.needsLead} />
            <RowList className="mt-6 max-w-2xl">
              {SHARED_DOMAINS.map((domain) => (
                <RowLink key={domain.id} href={href(locale, "situations")} title={domain.words[locale].title} body={domain.words[locale].lead} />
              ))}
              <RowLink href={href(locale, "organisations")} title={t.front.industries} body={INDUSTRY_IDS.map((id) => INDUSTRY_NAMES[id][locale].name).join(" · ")} />
            </RowList>
          </section>
        )}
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
            <Chat locale={locale} dict={chromeWords(dict)} dialect={{ tag: course.display.tag, showcase: course.display.showcase?.line }} />
          </div>
          <div className={`min-w-0 lg:col-start-1 lg:row-start-1 ${tour ? "" : "max-md:hidden"}`}>
            <p className="mb-0 max-w-[28ch] font-heading text-2xl font-semibold leading-snug tracking-display text-fg-primary sm:text-3xl">{subheadline}</p>
            <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{t.then}</p>
            <RowList className="mt-8 max-w-measure">
              {/* The other ways in, quietly: the scene above has the one button. */}
              <RowLink href={href(locale, "situations")} title={t.ctaSituations} />
              <RowLink href={href(locale, "reading")} title={dict.reading.home} />
              <RowLink href={href(locale, "listen")} title={dict.nav.listen} />
              <RowLink href={href(locale, "speaking")} title={dict.nav.speaking} />
              {/* The map of the country's languages and dialects: every area opens its page. A course without dialects has no such page (`course/offers.ts`). */}
              {offers.dialects && <RowLink href={href(locale, "dialect")} title={dict.dialects.title} />}
            </RowList>
          </div>
        </section>

        {/* ON A PHONE THE START IS AN APP'S FIRST SCREEN: the one thing to do,
            a place to try, and rows. What makes the case for the product is the
            homepage, one tap away and whole (`/welcome`). */}
        {!tour && (
          <div className="pb-10 md:hidden" data-home-rows>
            <AppGroup>
              <AppRow href={href(locale, WELCOME)} icon="welcome" title={dict.nav.welcome} body={sibling ? t.trust.title : dict.nav.blurbs.welcome} />
              <AppRow href={href(locale, "situations")} icon="situations" title={dict.nav.situations} body={dict.nav.blurbs.situations} />
              <AppRow href={href(locale, "organisations")} icon="organisations" title={dict.nav.organisations} body={dict.nav.blurbs.organisations} />
              {authEnabled && <AppRow href={href(locale, "me")} icon="about" title={dict.auth.signInWith} />}
            </AppGroup>
          </div>
        )}
        <div className={tour ? undefined : "max-md:hidden"}>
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
        {sibling && <TrustSection locale={locale} t={t.trust} variety={course.display} />}

        {/* WITH OTHER PEOPLE: a round against somebody and the Stammtisch,
            which nothing on this page named (`together-section.tsx`). */}
        {/* X01: leads to adult social surfaces; not on a child's profile. */}
        <HideForChild>
          <TogetherSection locale={locale} dict={dict} />
        </HideForChild>

        {/* What it is FOR: concrete moments a reader recognises, each answered
            by a page that exists today. */}
        {/* The moments are the dialect course's, and so are the scenes they open. */}
        {sibling && <ProblemsSection locale={locale} dict={dict} scales={["people"]} compact limit={3} />}

        {/* Sound rules against the language the learner knows: only a course that has some. */}
        {course.display.correspondences.length > 0 && (
          <section className="reveal py-14 sm:py-24" aria-labelledby="rules" data-home-rules>
            <SectionHeading id="rules" title={t.correspondencesTitle} />
            <div className="mt-8">
              <CorrespondenceFigure correspondences={course.display.correspondences} />
            </div>
          </section>
        )}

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
                <figcaption lang={orgLocale(locale)} className="mx-auto mt-2 max-w-60 text-caption leading-snug text-fg-muted">
                  {careVideo.caption[orgLocale(locale)]}
                </figcaption>
              </figure>
            )}
            <div className="min-w-0">
              {/* The care home's argument is the dialect's («what is left is the Zurich German of her childhood»); another course says what a team gets. */}
              <SectionHeading id="orgs" kicker={dict.nav.organisations} title={t.orgTitle} lead={sibling ? dict.situations.domains.care.lead : dict.organisations.heroLead} />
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
                // Counted, so only where the course has care scenes to count.
                ...(care && care.scenes.length > 0
                  ? [{ title: t.orgPoints.scenes.replace("{scenes}", String(care.scenes.length)).replace("{lines}", String(careLines)), body: t.orgPoints.scenesBody, href: href(locale, "situations") }]
                  : []),
                { title: t.orgPoints.team, body: t.orgPoints.teamBody, href: href(locale, "organisations") },
                // No link: the review page is reached only by an invitation sent from /manage. It names the dialect's speakers.
                ...(sibling ? [{ title: t.orgPoints.review, body: t.orgPoints.reviewBody, href: undefined }] : []),
              ].map((point) => (
                <li key={point.title} className="min-w-0 border-l-2 border-border-strong pl-4">
                  {point.href ? (
                    <Link href={point.href} className="font-heading text-lg font-semibold leading-snug text-fg-primary hover:text-accent">
                      {point.title}
                    </Link>
                  ) : (
                    <p className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{point.title}</p>
                  )}
                  <p className="mb-0 mt-1 text-base leading-relaxed text-fg-secondary">{point.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
        </div>
      </Shell>
    </div>
  );
}
