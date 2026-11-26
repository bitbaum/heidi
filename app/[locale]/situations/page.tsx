import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { DOMAINS } from "@/lib/situations/display";
import { Shell } from "../_components/shell/page-shell";
import { Scene, SCENE_ACTION } from "../_components/shared/scene";
import { RowLink, RowList } from "../_components/shared/rows";
import { SectionHeading } from "../_components/shared/section-heading";
import { PACK_ITEMS } from "@/lib/domain/practice/published";
import { askableLines } from "@/lib/domain/practice/situation-strength";
import { SituationBoard } from "../_components/situations/situation-board";
import { pageMetadata } from "@/lib/config/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "situations", { title: dict.situations.title, description: dict.situations.lead });
}

/**
 * Where you need it — the index.
 *
 * THE ARGUMENT THIS PAGE MAKES, and it is an argument rather than a list.
 *
 * `/vocabulary` sorts words by what kind of word they are, and that sort is
 * right for its own claim: function words and the handful of constant verbs
 * are what no sound correspondence rescues, so they are the words that buy the
 * most comprehension. What that organisation cannot do is answer the question
 * somebody with a shift tomorrow actually has, which is not "what are the
 * commonest particles" but "what will be said to me at the handover".
 *
 * So this page is the same language, cut along the other axis. A scene, and
 * the lines that occur in it, in the order the moment unfolds.
 *
 * EVERY CARD SAYS HOW MUCH OF IT IS LISTENING, which looks like a detail and
 * is the product's own thesis rendered as a number. §1 puts comprehension
 * first; a domain pack is the easiest place in this codebase to drift into a
 * phrasebook, and a count a reader can see is harder to drift past than a
 * principle in a document.
 *
 * AND THE UNREVIEWED NOTICE IS NOT IN A FOOTER. A learner buying this variety
 * cannot audit it — that is §2, and it is the whole reason the deterministic
 * gate exists. The gate is what we can prove; a native speaker's eye is what
 * we have not had yet. Burying the second under the first would be exactly the
 * shape of dishonesty the gate was built to prevent.
 */
export default async function SituationsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.situations;

  /**
   * Every scene, with the lines this build can ask about it.
   *
   * Computed here and handed down, so the board — which has to run in the
   * browser, because the evidence is in the browser — does not pull the whole
   * item set into the client bundle to count it.
   */
  const scenes = DOMAINS.flatMap((domain) =>
    domain.scenes.map((scene) => ({
      id: scene.id,
      title: t.scenes[scene.id as keyof typeof t.scenes]?.title ?? scene.id,
    })),
  );
  const askableByScene = Object.fromEntries(
    [...askableLines(PACK_ITEMS)].map(([scene, lines]) => [scene, [...lines].sort((a, b) => a - b)]),
  );

  return (
    <>
      {/* The city it is spoken in, the page's name, one line, and the way
          into the list. See `shared/scene.tsx`. */}
      <Scene
        light="limmatDay"
        dark="limmatNight"
        photos={dict.photos}
        creditHref={`${href(locale, "impressum")}#photos`}
        kicker={dict.nav.situations}
        title={t.title}
        lead={t.lead}
        position="95% 50%"
      >
        <a href={`#${DOMAINS[0].id}`} className={SCENE_ACTION}>
          {dict.shell.courseOpen}
          <span aria-hidden="true">↓</span>
        </a>
      </Scene>
    <Shell>
      <p className="mb-0 max-w-measure pt-12 text-lead leading-relaxed text-fg-secondary sm:pt-16">{t.note}</p>

      <div className="mt-8 empty:hidden">
        <SituationBoard s={dict.shell} scenes={scenes} askable={askableByScene} t={t} locale={locale} />
      </div>

      <div className="mt-14 flex flex-col gap-16 pb-8 sm:mt-20 sm:gap-24">
        {DOMAINS.map((domain) => {
          const words = t.domains[domain.id as keyof typeof t.domains];
          if (!words) return null;

          return (
            <section key={domain.id} id={domain.id} aria-labelledby={`${domain.id}-heading`} className="reveal scroll-mt-anchor">
              <SectionHeading id={`${domain.id}-heading`} title={words.title} lead={words.lead} />

              {!domain.nativeReviewed && <p className="mb-0 mt-4 max-w-measure text-sm leading-relaxed text-fg-muted">{t.verified}</p>}

              {/* Rows, not a grid of cards: each situation is a line that
                  opens, and the list reads top to bottom like the day does. */}
              <RowList className="mt-8">
                {domain.scenes.map((scene) => {
                  const sceneWords = t.scenes[scene.id as keyof typeof t.scenes];
                  if (!sceneWords) return null;

                  return (
                    <RowLink
                      key={scene.id}
                      href={`${href(locale, "situations")}/${scene.id}`}
                      title={sceneWords.title}
                      body={sceneWords.scene}
                      meta={
                        <>
                          {scene.phrases.length} {t.linesLabel}
                          <span aria-hidden="true"> · </span>
                          {scene.heard} {t.heardLabel}
                        </>
                      }
                    />
                  );
                })}
              </RowList>
            </section>
          );
        })}
      </div>
    </Shell>
    </>
  );
}
