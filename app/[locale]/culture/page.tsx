import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { notFound } from "next/navigation";
import { pageCourseData } from "@/lib/course/request";
import { courseOffers } from "@/lib/course/offers";
import { CULTURE_SCENES, CULTURE_WORDS } from "@/lib/config/culture";
import { cultureRecord } from "@/lib/culture/records";
import { scenePhotos } from "@/lib/config/photos";
import { CELLS, DIALECTS } from "@/lib/dialects/register";
import { essaysFor } from "@/lib/essays/registry";
import { SOURCES, shortCitation, type SourceId } from "@/lib/research/sources";
import { CONVENTION_IDS, CONVENTIONS } from "@/lib/situations/conventions";
import { SCENES, sceneById } from "@/lib/situations/display";
import { DISPLAY } from "@/lib/variety/display";
import { Section, Shell } from "../_components/shell/page-shell";
import { RowLink, RowList } from "../_components/shared/rows";
import { Scene, SCENE_ACTION, leadParts } from "../_components/shared/scene";
import { Meaning } from "../_components/shared/meaning";
import { SourceList } from "../_components/shared/source-list";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "culture", { title: dict.culture.title, description: dict.culture.lead });
}

/**
 * What is usual here: what a line means beyond its words, how to put
 * something, and which words give a place away.
 *
 * WHAT THIS PAGE IS FOR. A reader of German understands most Zurich lines
 * word for word and is still caught out by the habit behind them. That
 * material existed, scattered: a convention on a line, scenes about the
 * polite no and the house rules, lexical rows in the dialect comparison, an
 * essay. This page is the one door to all of it, and from every part of it
 * the next step is practice: a scene to run, two dialects to compare.
 *
 * IT STATES NOTHING OF ITS OWN. Every sentence about how people behave is a
 * convention from `lib/situations/conventions.ts` (held to its sources) or a
 * scene's own words from the dictionaries; every regional form is a cell of
 * the dialect register (read from the atlas). The dictionaries' `culture`
 * section holds headings and leads only, and its own comment says so. A page
 * about customs is where invented ones would feel most at home, which is why
 * it has no room for any.
 *
 * AND IT SAYS IT IS SMALL. Two conventions today. The last section is the
 * door for the people who can make it larger: speakers of the variety, who
 * check the lines and say them.
 */
export default async function CulturePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  // Everything below is the default course's customs. A course with no
  // culture records of its own has no customs page, and no link to one
  // (`course/offers.ts`), rather than Zurich's under its name.
  const course = await pageCourseData();
  if (!courseOffers(course).culture) notFound();
  const dict = getDictionary(locale);
  const t = dict.culture;
  const [leadFirst, leadRest] = leadParts(t.lead);
  const situations = href(locale, "situations");
  const opener = CULTURE_SCENES[0];
  // The request's course's own place. The records below are still the
  // default course's (`default-constants.test.ts`); the picture need not be.
  const photo = scenePhotos(opener, sceneById(opener)?.domain ?? "everyday", course.course.id);
  const sceneWords = (id: string) => (dict.situations.scenes as Record<string, { title: string; scene: string } | undefined>)[id];
  const conventionText = dict.situationRun.follow.conventions as Record<string, string | undefined>;

  // Each convention with the lines that carry it, in the order of the scenes.
  const conventions = CONVENTION_IDS.map((id) => ({
    id,
    text: conventionText[id],
    sources: (CONVENTIONS[id].sources as readonly string[]).filter((source): source is SourceId => source in SOURCES),
    lines: SCENES.flatMap((scene) => scene.phrases.filter((phrase) => phrase.convention === id).map((phrase) => ({ scene: scene.id, phrase }))),
  })).filter((entry) => entry.text);

  const nameOf = (id: string) => DISPLAY.areas.find((area) => area.id === id)?.endonym ?? id;
  const itemName = (id: string) => (dict.dialects.items as Record<string, string | undefined>)[id] ?? id;
  const essays = essaysFor(locale);
  const cited = [...new Set(conventions.flatMap((entry) => entry.sources))];

  return (
    <>
      <Scene
        light={photo.light}
        dark={photo.dark}
        photos={dict.photos}
        creditHref={`${href(locale, "impressum")}#photos`}
        kicker={t.eyebrow}
        title={t.title}
        lead={leadFirst}
        size="band"
        position={photo.position}
      >
        <Link href={`${situations}/${opener}`} className={SCENE_ACTION}>
          {sceneWords(opener)?.title ?? t.scenes.start}
        </Link>
      </Scene>

      <Shell>
        {leadRest && <p className="mt-10 max-w-measure text-lg leading-relaxed text-fg-secondary">{leadRest}</p>}

        <Section id="conventions" title={t.conventions.title} lead={t.conventions.lead}>
          <ul className="flex list-none flex-col gap-10 p-0">
            {conventions.map((entry) => (
              <li key={entry.id} className="min-w-0" data-convention={entry.id}>
                <p className="max-w-measure font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">{entry.text}</p>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                  {t.conventions.sources}{" "}
                  {entry.sources.map((source, index) => (
                    <span key={source}>
                      {index > 0 && ", "}
                      <a href={SOURCES[source].url} rel="noreferrer" className="text-link underline underline-offset-4 hover:text-accent">
                        {shortCitation(source)}
                      </a>
                    </span>
                  ))}
                </p>
                {/* The culture lesson built on this convention (S07): its labels, «when does it fit?», and its record. */}
                {cultureRecord(entry.id) && (
                  <p className="mt-2">
                    <Link href={`${href(locale, "culture")}/${entry.id}`} className="inline-flex min-h-11 items-center text-sm font-medium text-link underline underline-offset-4 hover:text-accent">
                      {dict.cultureLesson.open} →
                    </Link>
                  </p>
                )}
                <RowList className="mt-4">
                  {entry.lines.map(({ scene, phrase }) => (
                    <RowLink
                      key={`${scene}:${phrase.target}`}
                      href={`${situations}/${scene}`}
                      lang={DISPLAY.tag}
                      title={<span lang={DISPLAY.tag} className="text-dialect">{phrase.target}</span>}
                      body={<Meaning text={phrase.bridge} />}
                      meta={fill(t.conventions.inScene, { scene: sceneWords(scene)?.title ?? scene })}
                    />
                  ))}
                </RowList>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="scenes" title={t.scenes.title} lead={t.scenes.lead}>
          <RowList>
            {CULTURE_SCENES.map((id) => {
              const words = sceneWords(id);
              if (!words) return null;
              return <RowLink key={id} href={`${situations}/${id}`} title={words.title} body={words.scene} />;
            })}
          </RowList>
        </Section>

        <Section id="words" title={t.words.title} lead={t.words.lead}>
          <div className="flex flex-col gap-8">
            {CULTURE_WORDS.map((item) => (
              <div key={item} className="min-w-0" data-culture-word={item}>
                <h3 className="kicker mb-0">{itemName(item)}</h3>
                {/* Wraps instead of scrolling: seven places do not fit a phone in one line. */}
                <dl className="mt-3 grid grid-cols-safe gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                  {DIALECTS.map((dialect) => {
                    const found = CELLS.find((cell) => cell.item === item && cell.dialect === dialect);
                    return (
                      <div key={dialect} className="min-w-0 border-t border-border-subtle pt-2">
                        <dt className="text-sm text-fg-muted">{nameOf(dialect)}</dt>
                        <dd
                          lang={found?.form ? DISPLAY.tag : undefined}
                          className={`m-0 wrap-anywhere font-heading text-lg font-semibold leading-snug ${found?.form ? "text-dialect" : "text-fg-muted"}`}
                        >
                          {found?.form ?? dict.dialects.notAttested}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
            ))}
          </div>
          <p className="mt-8">
            <Link
              href={href(locale, "dialect")}
              className="inline-flex min-h-11 items-center rounded-control border border-border-strong px-5 text-sm font-semibold text-fg-primary hover:bg-surface-raised"
            >
              {t.words.link}
            </Link>
          </p>
        </Section>

        {essays.length > 0 && (
          <Section id="more" title={t.more.title}>
            <RowList>
              {essays.map(({ essay, text }) => (
                <RowLink key={essay.slug} href={`${href(locale, "essays")}/${essay.slug}`} title={text.title} body={text.lead} />
              ))}
            </RowList>
          </Section>
        )}

        <SourceList locale={locale} title={dict.dialect.sourcesTitle} ids={cited} className="mt-4 border-t border-border-subtle pb-16 pt-8" />
      </Shell>
    </>
  );
}
