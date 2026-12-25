import type { Metadata } from "next";
import { auth, authEnabled } from "@/lib/auth";
import { getDictionary } from "@/lib/i18n";
import { pageDictionary } from "@/lib/course/request";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { dbConfigured } from "@/lib/db";
import { listTopics, listUpcomingRounds } from "@/lib/domain/speaking/store";
import type { Round, Topic } from "@/lib/domain/speaking/types";
import { Section, Shell } from "../_components/shell/page-shell";
import { Scene, SCENE_ACTION, leadParts } from "../_components/shared/scene";
import { href } from "@/lib/i18n/routes";
import { sceneById } from "@/lib/situations/display";
import { SpeakingPractice } from "../_components/speaking/speaking-practice";
import { RoundList } from "../_components/rounds/round-list";
import { TopicBoard } from "../_components/rounds/topic-board";
import { pageMetadata } from "@/lib/config/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  // Indexed, unlike a study group: a scheduled conversation group is a public
  // thing, and somebody searching for one is looking for exactly this page.
  return pageMetadata(raw, "speaking", { title: dict.speaking.title, description: dict.speaking.lead });
}

/**
 * Speaking.
 *
 * THE ORDER OF THIS PAGE IS THE ORDER OF ITS OWN LEAD SENTENCE — and both were
 * wrong, in the same direction, for the same reason.
 *
 * The lead said rounds first, so the page put rounds first, and the test
 * "read the lead, then look at the page" passed. What that test cannot catch
 * is a lead that describes the wrong product. On a deployment with no rounds
 * yet, rounds-first meant a visitor met: an empty list, a nine-field form for
 * hosting a webinar, a second empty list, a second form — and only then, four
 * scrolls down, the one thing on this page that works alone, signed out, on a
 * phone, today. The practice tool was the feature and it was rendered as a
 * footnote to two things that did not exist.
 *
 * So the lead changed and the page followed it. Practise out loud, now; the
 * rounds are what you do with other people when there are other people. The
 * calendar and the board keep their full weight — they are just no longer the
 * gate in front of the part that always has something in it.
 *
 * "Practice first" is also what the old comment here argued FOR before it was
 * overruled, and the reason it gave was right: it is the half that works
 * signed out and needs no calendar to have anything in it.
 *
 * The lists are queried on the SERVER and passed down, like the groups list:
 * a signed-in visitor should not watch an empty box while a round trip fetches
 * what the session already had the credentials to read. Signed out, the
 * queries still run — the board and the calendar are public, because they are
 * the evidence that there is something here worth an account.
 *
 * With no database configured, the social half is simply absent and the
 * practice half still works, because it has no server side at all.
 */
export default async function SpeakingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw } = await params;
  // `?scene=handover`: the tasks are that situation's lines and no others.
  const wanted = (await searchParams).scene;
  const scene = sceneById(typeof wanted === "string" ? wanted : "")?.id ?? null;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  // The request's course's words (A06): with the deployment's, the Romansh
  // speaking page said «No system writes Zurich German down reliably».
  const dict = await pageDictionary(locale);
  const t = dict.speaking;
  const [leadFirst, leadRest] = leadParts(t.lead);

  const configured = dbConfigured();
  const session = authEnabled && configured ? await auth() : null;
  const actorId = session?.actorId ?? null;

  let rounds: Round[] = [];
  let topics: Topic[] = [];
  if (configured) {
    // One failure here must not take the practice half down with it: the
    // recorder needs no database and a visitor who came to speak should not
    // meet an error page because Postgres is having a moment.
    [rounds, topics] = await Promise.all([
      listUpcomingRounds({ actorId, now: new Date() }).catch(() => []),
      listTopics(actorId).catch(() => []),
    ]);
  }

  return (
    <>
      {/* A valley, the page's name, one line and one thing to do: speak, now.
          On a phone the recorder is on this screen, so the button to it is not. See `shared/scene.tsx`. */}
      <Scene size="band"
        light="lauterbrunnenDay"
        dark="alpsStars"
        photos={dict.photos}
        creditHref={`${href(locale, "impressum")}#photos`}
        kicker={dict.nav.speaking}
        title={t.title}
        lead={leadFirst}
        position="35% 50%"
      >
        <a href="#speak" className={`${SCENE_ACTION} max-md:hidden`}>
          {t.practiceTitle}
          <span aria-hidden="true">↓</span>
        </a>
      </Scene>
    <Shell>
      <Section border="top">
        <div id="speak" className="scroll-mt-anchor">
          <SpeakingPractice
            t={t}
            voiceT={dict.voice}
            locale={locale}
            scene={scene}
            about={scene ? dict.situations.scenes[scene as keyof typeof dict.situations.scenes]?.title : undefined}
          />
        </div>
        {leadRest && <p className="mb-0 mt-12 max-w-measure text-base leading-relaxed text-fg-secondary">{leadRest}</p>}

        {/* Where the other people are. Below the practice, and separated by a
            rule rather than by a scroll, so the shift from "alone, now" to
            "together, later" is visible rather than merely sequential. */}
        <div className="reveal mt-6 border-t border-border-subtle pt-12">
          {configured ? (
            <>
              <RoundList
                t={t}
                micT={dict.chat}
                locale={locale}
                signedIn={Boolean(actorId)}
                actorId={actorId}
                rounds={rounds}
                topics={topics
                  .filter((topic) => !topic.roundId)
                  .map((topic) => ({ id: topic.id, title: topic.title }))}
              />
              <TopicBoard t={t} micT={dict.chat} locale={locale} signedIn={Boolean(actorId)} topics={topics} />
            </>
          ) : (
            <p className="max-w-measure text-base leading-relaxed text-fg-secondary">{t.notConfigured}</p>
          )}
        </div>
      </Section>
    </Shell>
    </>
  );
}
